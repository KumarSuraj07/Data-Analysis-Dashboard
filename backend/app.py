from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import pandas as pd
import numpy as np
import os
from werkzeug.utils import secure_filename

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'csv'}

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/api/upload', methods=['POST'])
def upload_file():
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        if file and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(filepath)
            
            try:
                # Process the CSV file
                df = pd.read_csv(filepath, encoding='utf-8')
                analysis = analyze_data(df)
                
                # Clean up uploaded file
                if os.path.exists(filepath):
                    os.remove(filepath)
                
                response = jsonify(analysis)
                response.headers['Content-Type'] = 'application/json'
                return response
            except Exception as e:
                if os.path.exists(filepath):
                    os.remove(filepath)
                return jsonify({'error': f'Error processing file: {str(e)}'}), 400
        
        return jsonify({'error': 'Invalid file type. Only CSV files allowed.'}), 400
    except Exception as e:
        return jsonify({'error': f'Server error: {str(e)}'}), 500

def analyze_data(df):
    # Get numeric columns only
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    
    if not numeric_cols:
        return {'error': 'No numeric columns found in the dataset'}
    
    # Replace NaN values with None for JSON serialization
    df_clean = df.fillna('N/A')
    
    analysis = {
        'summary': {
            'total_rows': int(len(df)),
            'total_columns': int(len(df.columns)),
            'numeric_columns': int(len(numeric_cols))
        },
        'statistics': {},
        'correlations': {},
        'data_preview': df_clean.head(10).to_dict('records')
    }
    
    # Calculate statistics for each numeric column
    for col in numeric_cols:
        col_data = df[col].dropna()
        if len(col_data) > 0:
            std_val = col_data.std()
            analysis['statistics'][col] = {
                'mean': round(float(col_data.mean()), 2),
                'median': round(float(col_data.median()), 2),
                'std': round(float(std_val if not np.isnan(std_val) else 0), 2),
                'min': round(float(col_data.min()), 2),
                'max': round(float(col_data.max()), 2),
                'count': int(col_data.count())
            }
    
    # Calculate correlations if more than one numeric column
    if len(numeric_cols) > 1:
        corr_matrix = df[numeric_cols].corr().fillna(0)
        analysis['correlations'] = {k: {k2: round(float(v2), 3) for k2, v2 in v.items()} 
                                  for k, v in corr_matrix.to_dict().items()}
    
    return analysis

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy'})

if __name__ == '__main__':
    os.makedirs(UPLOAD_FOLDER, exist_ok=True)
    app.run(debug=True, port=5000)