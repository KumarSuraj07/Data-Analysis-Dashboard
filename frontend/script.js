const API_BASE = 'http://localhost:5000/api';

class DataAnalysisDashboard {
    constructor() {
        this.initializeElements();
        this.setupEventListeners();
        this.selectedFile = null;
    }

    initializeElements() {
        this.uploadArea = document.getElementById('uploadArea');
        this.fileInput = document.getElementById('fileInput');
        this.analyzeBtn = document.getElementById('analyzeBtn');
        this.loading = document.getElementById('loading');
        this.results = document.getElementById('results');
    }

    setupEventListeners() {
        this.uploadArea.addEventListener('click', () => this.fileInput.click());
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        this.analyzeBtn.addEventListener('click', () => this.analyzeData());
        
        // Drag and drop
        this.uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        this.uploadArea.addEventListener('drop', (e) => this.handleDrop(e));
    }

    handleDragOver(e) {
        e.preventDefault();
        this.uploadArea.classList.add('dragover');
    }

    handleDragLeave(e) {
        e.preventDefault();
        this.uploadArea.classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        this.uploadArea.classList.remove('dragover');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            this.handleFile(files[0]);
        }
    }

    handleFileSelect(e) {
        const file = e.target.files[0];
        if (file) {
            this.handleFile(file);
        }
    }

    handleFile(file) {
        if (!file.name.toLowerCase().endsWith('.csv')) {
            alert('Please select a CSV file');
            return;
        }
        
        this.selectedFile = file;
        this.analyzeBtn.disabled = false;
        this.uploadArea.querySelector('p').textContent = `Selected: ${file.name}`;
    }

    async analyzeData() {
        if (!this.selectedFile) return;

        this.showLoading();
        
        const formData = new FormData();
        formData.append('file', this.selectedFile);

        try {
            const response = await fetch(`${API_BASE}/upload`, {
                method: 'POST',
                body: formData
            });

            const data = await response.json();
            
            if (response.ok) {
                this.displayResults(data);
            } else {
                throw new Error(data.error || 'Analysis failed');
            }
        } catch (error) {
            alert(`Error: ${error.message}`);
            this.hideLoading();
        }
    }

    showLoading() {
        this.loading.classList.remove('hidden');
        this.results.classList.add('hidden');
    }

    hideLoading() {
        this.loading.classList.add('hidden');
    }

    displayResults(data) {
        this.hideLoading();
        this.results.classList.remove('hidden');
        
        this.displaySummary(data.summary);
        this.displayStatistics(data.statistics);
        this.displayCorrelations(data.correlations);
        this.displayPreview(data.data_preview);
    }

    displaySummary(summary) {
        const summaryStats = document.getElementById('summaryStats');
        summaryStats.innerHTML = `
            <div class="stat-card">
                <div class="stat-value">${summary.total_rows}</div>
                <div class="stat-label">Total Rows</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${summary.total_columns}</div>
                <div class="stat-label">Total Columns</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${summary.numeric_columns}</div>
                <div class="stat-label">Numeric Columns</div>
            </div>
        `;
    }

    displayStatistics(statistics) {
        const statsTable = document.getElementById('statisticsTable');
        
        const columns = Object.keys(statistics);
        if (columns.length === 0) {
            statsTable.innerHTML = '<p>No numeric data found for analysis.</p>';
            return;
        }

        const metrics = ['mean', 'median', 'std', 'min', 'max', 'count'];
        
        let tableHTML = '<table class="stats-table"><thead><tr><th>Metric</th>';
        columns.forEach(col => {
            tableHTML += `<th>${col}</th>`;
        });
        tableHTML += '</tr></thead><tbody>';

        metrics.forEach(metric => {
            tableHTML += `<tr><td><strong>${metric.toUpperCase()}</strong></td>`;
            columns.forEach(col => {
                const value = statistics[col][metric];
                const displayValue = typeof value === 'number' ? value.toFixed(2) : value;
                tableHTML += `<td>${displayValue}</td>`;
            });
            tableHTML += '</tr>';
        });

        tableHTML += '</tbody></table>';
        statsTable.innerHTML = tableHTML;
    }

    displayCorrelations(correlations) {
        const canvas = document.getElementById('correlationChart');
        const ctx = canvas.getContext('2d');
        
        if (Object.keys(correlations).length === 0) {
            canvas.style.display = 'none';
            return;
        }

        const columns = Object.keys(correlations);
        const correlationData = [];
        
        for (let i = 0; i < columns.length; i++) {
            for (let j = i + 1; j < columns.length; j++) {
                const corr = correlations[columns[i]][columns[j]];
                correlationData.push({
                    x: `${columns[i]} vs ${columns[j]}`,
                    y: corr
                });
            }
        }

        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: correlationData.map(d => d.x),
                datasets: [{
                    label: 'Correlation Coefficient',
                    data: correlationData.map(d => d.y),
                    backgroundColor: correlationData.map(d => 
                        d.y > 0.7 ? '#4CAF50' : 
                        d.y < -0.7 ? '#F44336' : 
                        '#2196F3'
                    ),
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        min: -1,
                        max: 1
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }

    displayPreview(preview) {
        const previewDiv = document.getElementById('dataPreview');
        
        if (!preview || preview.length === 0) {
            previewDiv.innerHTML = '<p>No data to preview.</p>';
            return;
        }

        const columns = Object.keys(preview[0]);
        
        let tableHTML = '<table class="preview-table"><thead><tr>';
        columns.forEach(col => {
            tableHTML += `<th>${col}</th>`;
        });
        tableHTML += '</tr></thead><tbody>';

        preview.forEach(row => {
            tableHTML += '<tr>';
            columns.forEach(col => {
                const value = row[col] !== null ? row[col] : 'N/A';
                tableHTML += `<td>${value}</td>`;
            });
            tableHTML += '</tr>';
        });

        tableHTML += '</tbody></table>';
        previewDiv.innerHTML = tableHTML;
    }
}

// Initialize the dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new DataAnalysisDashboard();
});