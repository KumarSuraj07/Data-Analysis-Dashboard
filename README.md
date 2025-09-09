# Data Analysis Dashboard

A full-stack web application for uploading CSV datasets and performing basic data analysis with interactive visualizations.

## Features

- 📁 CSV file upload with drag & drop support
- 📊 Statistical analysis (mean, median, std dev, min/max)
- 🔗 Correlation analysis between numeric columns
- 📈 Interactive charts using Chart.js
- 👀 Data preview table
- 🎨 Modern, responsive UI

## Tech Stack

- **Backend**: Flask + NumPy + Pandas
- **Frontend**: HTML/CSS/JavaScript + Chart.js
- **API**: REST API with CORS support

## Quick Start

### 1. Install Backend Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Start Backend Server

```bash
cd backend
python app.py
```

The API will be available at `http://localhost:5000`

### 3. Open Frontend

Open `frontend/index.html` in your web browser or serve it with a local server:

```bash
cd frontend
python -m http.server 8000
```

Then visit `http://localhost:8000`

## API Endpoints

- `POST /api/upload` - Upload CSV file for analysis
- `GET /api/health` - Health check endpoint

## Sample CSV Data

Create a sample CSV file to test the application:

```csv
product,sales,expenses,profit,month
Product A,1200,800,400,1
Product B,1500,900,600,1
Product C,800,600,200,1
Product A,1300,850,450,2
Product B,1600,950,650,2
Product C,900,650,250,2
```

## File Structure

```
├── backend/
│   ├── app.py              # Flask application
│   ├── requirements.txt    # Python dependencies
│   └── uploads/           # Temporary file storage
└── frontend/
    ├── index.html         # Main HTML page
    ├── style.css          # Styling
    └── script.js          # JavaScript functionality
```

## Usage

1. Start the backend server
2. Open the frontend in your browser
3. Upload a CSV file using the upload area
4. Click "Analyze Data" to see results
5. View summary statistics, correlations, and data preview