import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface ModelInventory {
  id: string;
  modelId: string;
  name: string;
  architecture: string;
  type: string;
  source: string;
  status: string;
}

interface ScanRequest {
  modelId: string;
  scanType: 'docker' | 'local';
  imagePath?: string;
  localPath?: string;
}

interface ScanResult {
  success: boolean;
  message: string;
  model: any;
  scanType: string;
  timestamp: string;
}

const Scanning: React.FC = () => {
  const [models, setModels] = useState<ModelInventory[]>([]);
  const [scanResults, setScanResults] = useState<ScanResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanRequest, setScanRequest] = useState<ScanRequest>({
    modelId: '',
    scanType: 'docker',
    imagePath: '',
    localPath: ''
  });

  const API_BASE_URL = 'http://localhost:8081/ai-scanner/api/v1';

  useEffect(() => {
    fetchModels();
    fetchScanResults();
  }, []);

  const fetchModels = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/models`);
      setModels(response.data);
    } catch (err) {
      console.error('Failed to fetch models:', err);
    }
  };

  const fetchScanResults = async () => {
    try {
      // This would be a new endpoint to get scan history
      // For now, we'll simulate with empty array
      setScanResults([]);
    } catch (err) {
      console.error('Failed to fetch scan results:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleScanRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setScanning(true);
      setError(null);

      const endpoint = scanRequest.scanType === 'docker' 
        ? `${API_BASE_URL}/models/${scanRequest.modelId}/scan/docker`
        : `${API_BASE_URL}/models/${scanRequest.modelId}/scan/local`;

      let requestData;
      if (scanRequest.scanType === 'docker') {
        // Parse image name and tag from the input
        const imageParts = (scanRequest.imagePath || '').split(':');
        const imageName = imageParts[0];
        const tag = imageParts[1] || 'latest';
        requestData = { imageName, tag };
      } else {
        requestData = { modelPath: scanRequest.localPath || '' };
      }

      const response = await axios.post(endpoint, requestData);
      
      // Add the result to our list with additional metadata
      const scanResult = {
        ...response.data,
        scanType: scanRequest.scanType,
        timestamp: new Date().toISOString()
      };
      setScanResults(prev => [scanResult, ...prev]);
      
      // Reset form
      setScanRequest({
        modelId: '',
        scanType: 'docker',
        imagePath: '',
        localPath: ''
      });
    } catch (err) {
      setError('Failed to start scan. Please check your inputs and try again.');
      console.error('Scan error:', err);
    } finally {
      setScanning(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setScanRequest(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (loading) {
    return (
      <div className="loading">
        <h2>Loading Scanning Interface...</h2>
      </div>
    );
  }

  return (
    <div>
      <h1>Model Scanning</h1>

      {error && (
        <div className="error">
          <h3>Error</h3>
          <p>{error}</p>
        </div>
      )}

      <div className="card">
        <h2>Start New Scan</h2>
        <form onSubmit={handleScanRequest}>
          <div className="form-group">
            <label htmlFor="modelId">Select Model:</label>
            <select
              id="modelId"
              name="modelId"
              value={scanRequest.modelId}
              onChange={handleInputChange}
              required
            >
              <option value="">Select a model to scan</option>
              {models.map((model) => (
                <option key={model.id} value={model.modelId}>
                  {model.name} ({model.modelId})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="scanType">Scan Type:</label>
            <select
              id="scanType"
              name="scanType"
              value={scanRequest.scanType}
              onChange={handleInputChange}
            >
              <option value="docker">Docker Image Scan</option>
              <option value="local">Local File Scan</option>
            </select>
          </div>

          {scanRequest.scanType === 'docker' ? (
            <div className="form-group">
              <label htmlFor="imagePath">Docker Image Name:Tag:</label>
              <input
                type="text"
                id="imagePath"
                name="imagePath"
                value={scanRequest.imagePath}
                onChange={handleInputChange}
                placeholder="e.g., tensorflow/serving:latest or nginx:1.21"
                required
              />
              <small>Format: image-name:tag (tag defaults to 'latest' if not specified)</small>
            </div>
          ) : (
            <div className="form-group">
              <label htmlFor="localPath">Local File/Directory Path:</label>
              <input
                type="text"
                id="localPath"
                name="localPath"
                value={scanRequest.localPath}
                onChange={handleInputChange}
                placeholder="e.g., /Users/asifahmed/ai-models-for-scanning/model-files/resnet50-v1-7.onnx"
                required
              />
              <small>Full path to the model file or directory</small>
            </div>
          )}

          <button type="submit" className="btn" disabled={scanning}>
            {scanning ? 'Scanning...' : 'Start Scan'}
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Scan Results</h2>
        {scanResults.length === 0 ? (
          <p>No scan results yet. Start a scan above to see results here.</p>
        ) : (
          <div className="grid grid-2">
            {scanResults.map((result, index) => (
              <div key={index} className="card" style={{ marginBottom: '1rem' }}>
                <h3>Scan Result - {result.model?.modelId || 'Unknown Model'}</h3>
                <p><strong>Scan Type:</strong> {result.scanType}</p>
                <p><strong>Status:</strong> {result.success ? '✅ Success' : '❌ Failed'}</p>
                <p><strong>Message:</strong> {result.message}</p>
                <p><strong>Timestamp:</strong> {new Date(result.timestamp).toLocaleString()}</p>
                
                {result.model && (
                  <div>
                    <h4>Model Details:</h4>
                    <p><strong>Name:</strong> {result.model.name}</p>
                    <p><strong>Architecture:</strong> {result.model.architecture}</p>
                    <p><strong>Type:</strong> {result.model.type}</p>
                    <p><strong>Source:</strong> {result.model.source}</p>
                    <p><strong>Model Status:</strong> {result.model.status}</p>
                  </div>
                )}
                
                <div style={{ marginTop: '1rem', padding: '0.5rem', backgroundColor: result.success ? '#d4edda' : '#f8d7da', borderRadius: '4px' }}>
                  <strong>Scan Summary:</strong> {result.message}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Scanning;
