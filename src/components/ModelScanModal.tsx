import React, { useState } from 'react';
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

interface ModelScanModalProps {
  model: ModelInventory;
  onClose: () => void;
  onScanComplete: () => void;
}

interface ScanResult {
  success: boolean;
  message: string;
  model?: any;
}

const ModelScanModal: React.FC<ModelScanModalProps> = ({ model, onClose, onScanComplete }) => {
  const [scanType, setScanType] = useState<'docker' | 'local'>('docker');
  const [scanMode, setScanMode] = useState<'all' | 'individual'>('all');
  const [selectedScans, setSelectedScans] = useState<{
    sbom: boolean;
    security: boolean;
    aiMetadata: boolean;
    bomber: boolean;
  }>({
    sbom: true,
    security: true,
    aiMetadata: true,
    bomber: true
  });
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [dockerForm, setDockerForm] = useState({
    imageName: '',
    tag: 'latest'
  });
  const [localForm, setLocalForm] = useState({
    modelPath: ''
  });

  const API_BASE_URL = 'http://localhost:8081/ai-scanner/api/v1';

  const handleDockerScan = async () => {
    if (!dockerForm.imageName.trim()) {
      alert('Please enter a Docker image name');
      return;
    }

    try {
      setScanning(true);
      setScanResult(null);

      const response = await axios.post(
        `${API_BASE_URL}/models/${model.modelId}/scan/docker`,
        {
          imageName: dockerForm.imageName,
          tag: dockerForm.tag
        }
      );

      setScanResult({
        success: response.data.success,
        message: response.data.message,
        model: response.data.model
      });

      if (response.data.success) {
        onScanComplete();
      }
    } catch (error: any) {
      setScanResult({
        success: false,
        message: error.response?.data?.message || 'Failed to scan Docker image'
      });
    } finally {
      setScanning(false);
    }
  };

  const handleLocalScan = async () => {
    if (!localForm.modelPath.trim()) {
      alert('Please enter a model path');
      return;
    }

    try {
      setScanning(true);
      setScanResult(null);

      const response = await axios.post(
        `${API_BASE_URL}/models/${model.modelId}/scan/local`,
        {
          modelPath: localForm.modelPath
        }
      );

      setScanResult({
        success: response.data.success,
        message: response.data.message,
        model: response.data.model
      });

      if (response.data.success) {
        onScanComplete();
      }
    } catch (error: any) {
      setScanResult({
        success: false,
        message: error.response?.data?.message || 'Failed to scan local model'
      });
    } finally {
      setScanning(false);
    }
  };

  // Individual scan functions - NOTE: The original individual scan function was
  // redundant/incorrectly implemented by calling the 'all' scan endpoint.
  // Keeping the original set of specific scan handlers.
  // Individual scan functions - Each scan type has its own specific handler

  const handleSBOMScan = async () => {
    try {
      setScanning(true);
      setScanResult(null);

      let endpoint = '';
      let payload = {};

      if (scanType === 'docker') {
        if (!dockerForm.imageName.trim()) {
          alert('Please enter a Docker image name');
          return;
        }
        endpoint = `${API_BASE_URL}/models/${model.modelId}/scan/sbom/docker`;
        payload = {
          imageName: dockerForm.imageName,
          tag: dockerForm.tag
        };
      } else {
        if (!localForm.modelPath.trim()) {
          alert('Please enter a model path');
          return;
        }
        endpoint = `${API_BASE_URL}/models/${model.modelId}/scan/sbom/local`;
        payload = {
          modelPath: localForm.modelPath
        };
      }

      const response = await axios.post(endpoint, payload);

      setScanResult({
        success: response.data.success,
        message: response.data.message,
        model: response.data.model
      });

      if (response.data.success) {
        onScanComplete();
      }
    } catch (error: any) {
      setScanResult({
        success: false,
        message: error.response?.data?.message || 'Failed to generate SBOM'
      });
    } finally {
      setScanning(false);
    }
  };

  const handleSecurityScan = async () => {
    try {
      setScanning(true);
      setScanResult(null);

      if (scanType === 'docker') {
        if (!dockerForm.imageName.trim()) {
          alert('Please enter a Docker image name');
          return;
        }
        const endpoint = `${API_BASE_URL}/models/${model.modelId}/scan/security/docker`;
        const payload = {
          imageName: dockerForm.imageName,
          tag: dockerForm.tag
        };

        const response = await axios.post(endpoint, payload);

        setScanResult({
          success: response.data.success,
          message: response.data.message,
          model: response.data.model
        });

        if (response.data.success) {
          onScanComplete();
        }
      } else {
        setScanResult({
          success: false,
          message: 'Security scanning is only available for Docker images'
        });
      }
    } catch (error: any) {
      setScanResult({
        success: false,
        message: error.response?.data?.message || 'Failed to run security scan'
      });
    } finally {
      setScanning(false);
    }
  };

  const handleAIMetadataScan = async () => {
    try {
      setScanning(true);
      setScanResult(null);

      let endpoint = '';
      let payload = {};

      if (scanType === 'docker') {
        if (!dockerForm.imageName.trim()) {
          alert('Please enter a Docker image name');
          return;
        }
        endpoint = `${API_BASE_URL}/models/${model.modelId}/scan/ai-metadata/docker`;
        payload = {
          imageName: dockerForm.imageName,
          tag: dockerForm.tag
        };
      } else {
        if (!localForm.modelPath.trim()) {
          alert('Please enter a model path');
          return;
        }
        endpoint = `${API_BASE_URL}/models/${model.modelId}/scan/ai-metadata/local`;
        payload = {
          modelPath: localForm.modelPath
        };
      }

      const response = await axios.post(endpoint, payload);

      setScanResult({
        success: response.data.success,
        message: response.data.message,
        model: response.data.model
      });

      if (response.data.success) {
        onScanComplete();
      }
    } catch (error: any) {
      setScanResult({
        success: false,
        message: error.response?.data?.message || 'Failed to extract AI metadata'
      });
    } finally {
      setScanning(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (scanType === 'docker') {
      setDockerForm(prev => ({ ...prev, [name]: value }));
    } else {
      setLocalForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'scanned': return '#28a745';
      case 'scanning': return '#ffc107';
      case 'failed': return '#dc3545';
      case 'registered': return '#6c757d';
      default: return '#6c757d';
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '600px' }}>
        <div className="modal-header">
          <h2>Scan Model: {model.name}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          {/* Model Info */}
          <div className="card" style={{ marginBottom: '1rem' }}>
            <h3>Model Information</h3>
            <div className="grid grid-2">
              <div>
                <p><strong>ID:</strong> {model.modelId}</p>
                <p><strong>Architecture:</strong> {model.architecture}</p>
                <p><strong>Type:</strong> {model.type}</p>
              </div>
              <div>
                <p><strong>Source:</strong> {model.source}</p>
                <p><strong>Status:</strong> 
                  <span style={{ 
                    color: getStatusColor(model.status),
                    fontWeight: 'bold',
                    marginLeft: '0.5rem'
                  }}>
                    {model.status}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Scan Type Selection */}
          <div className="card" style={{ marginBottom: '1rem' }}>
            <h3>Scan Type</h3>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  type="radio"
                  name="scanType"
                  value="docker"
                  checked={scanType === 'docker'}
                  onChange={(e) => setScanType(e.target.value as 'docker' | 'local')}
                />
                Docker Image
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  type="radio"
                  name="scanType"
                  value="local"
                  checked={scanType === 'local'}
                  onChange={(e) => setScanType(e.target.value as 'docker' | 'local')}
                />
                Local Directory
              </label>
            </div>

            {/* Scan Mode Selection */}
            <div style={{ marginTop: '1rem' }}>
              <h4>Scan Mode:</h4>
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="radio"
                    name="scanMode"
                    value="all"
                    checked={scanMode === 'all'}
                    onChange={(e) => setScanMode(e.target.value as 'all' | 'individual')}
                  />
                  Run All Scans Together
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="radio"
                    name="scanMode"
                    value="individual"
                    checked={scanMode === 'individual'}
                    onChange={(e) => setScanMode(e.target.value as 'all' | 'individual')}
                  />
                  Choose Individual Scans
                </label>
              </div>
              
              {scanMode === 'individual' && (
                <div>
                  <h5>Select Scans to Run:</h5>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        type="checkbox"
                        checked={selectedScans.sbom}
                        onChange={(e) => setSelectedScans(prev => ({ ...prev, sbom: e.target.checked }))}
                      />
                      🔧 SBOM Generation (Syft)
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        type="checkbox"
                        checked={selectedScans.security}
                        onChange={(e) => setSelectedScans(prev => ({ ...prev, security: e.target.checked }))}
                      />
                      🛡️ Security Scan (Trivy)
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        type="checkbox"
                        checked={selectedScans.aiMetadata}
                        onChange={(e) => setSelectedScans(prev => ({ ...prev, aiMetadata: e.target.checked }))}
                      />
                      🤖 AI Metadata Extraction
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        type="checkbox"
                        checked={selectedScans.bomber}
                        onChange={(e) => setSelectedScans(prev => ({ ...prev, bomber: e.target.checked }))}
                      />
                      💣 SBOM Vulnerability Scan (Bomber)
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Docker Scan Form */}
          {scanType === 'docker' && (
              <div className="card" style={{ marginBottom: '1rem' }}>
                <h3>Docker Image Details</h3>
                <div className="form-group">
                  <label htmlFor="imageName">Docker Image Name:</label>
                  <input
                    type="text"
                    id="imageName"
                    name="imageName"
                    value={dockerForm.imageName}
                    onChange={handleInputChange}
                    placeholder="e.g., tensorflow/serving, pytorch/pytorch"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="tag">Tag:</label>
                  <input
                    type="text"
                    id="tag"
                    name="tag"
                    value={dockerForm.tag}
                    onChange={handleInputChange}
                    placeholder="e.g., latest, 2.0.0"
                  />
                </div>
                {scanMode === 'all' ? (
                  <button 
                    className="btn" 
                    onClick={handleDockerScan}
                    disabled={scanning}
                  >
                    {scanning ? 'Scanning...' : 'Run All Scans'}
                  </button>
                ) : (
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                    {selectedScans.sbom && (
                      <button 
                        className="btn" 
                        onClick={handleSBOMScan}
                        disabled={scanning}
                        style={{ backgroundColor: '#17a2b8' }}
                      >
                        {scanning ? 'Generating...' : '🔧 Generate SBOM'}
                      </button>
                    )}
                    {selectedScans.security && (
                      <button 
                        className="btn" 
                        onClick={handleSecurityScan}
                        disabled={scanning}
                        style={{ backgroundColor: '#dc3545' }}
                      >
                        {scanning ? 'Scanning...' : '🛡️ Security Scan'}
                      </button>
                    )}
                    {selectedScans.aiMetadata && (
                      <button 
                        className="btn" 
                        onClick={handleAIMetadataScan}
                        disabled={scanning}
                        style={{ backgroundColor: '#28a745' }}
                      >
                        {scanning ? 'Extracting...' : '🤖 AI Metadata'}
                      </button>
                    )}
                     {/* The Bomber scan handler is not defined, so it's best not to render the button yet */}
                  </div>
                )}
              </div>
            )}

          {/* Local Scan Form */}
          {scanType === 'local' && (
            <div className="card" style={{ marginBottom: '1rem' }}>
              <h3>Local Directory Details</h3>
              <div className="form-group">
                  <label htmlFor="modelPath">Model Path:</label>
                  <input
                    type="text"
                    id="modelPath"
                    name="modelPath"
                    value={localForm.modelPath}
                    onChange={handleInputChange}
                    placeholder="e.g., /path/to/your/model"
                    required
                  />
                </div>
                {scanMode === 'all' ? (
                  <button 
                    className="btn" 
                    onClick={handleLocalScan}
                    disabled={scanning}
                  >
                    {scanning ? 'Scanning...' : 'Run All Scans'}
                  </button>
                ) : (
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                    {selectedScans.sbom && (
                      <button 
                        className="btn" 
                        onClick={handleSBOMScan}
                        disabled={scanning}
                        style={{ backgroundColor: '#17a2b8' }}
                      >
                        {scanning ? 'Generating...' : '🔧 Generate SBOM'}
                      </button>
                    )}
                    {selectedScans.aiMetadata && (
                      <button 
                        className="btn" 
                        onClick={handleAIMetadataScan}
                        disabled={scanning}
                        style={{ backgroundColor: '#28a745' }}
                      >
                        {scanning ? 'Extracting...' : '🤖 AI Metadata'}
                      </button>
                    )}
                    {selectedScans.security && (
                      <div style={{ 
                        padding: '0.5rem', 
                        backgroundColor: '#f8f9fa', 
                        border: '1px solid #dee2e6', 
                        borderRadius: '4px',
                        color: '#6c757d',
                        marginTop: '0.5rem' // Added margin for spacing
                      }}>
                        ⚠️ Security scanning is only available for Docker images
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          
          {/* Scan Result */}
          {scanResult && (
            <div className="card" style={{ marginBottom: '1rem' }}>
              <h3>Scan Result</h3>
              <div style={{
                padding: '1rem',
                borderRadius: '4px',
                backgroundColor: scanResult.success ? '#d4edda' : '#f8d7da',
                border: `1px solid ${scanResult.success ? '#c3e6cb' : '#f5c6cb'}`,
                color: scanResult.success ? '#155724' : '#721c24'
              }}>
                <p style={{ margin: 0, fontWeight: 'bold' }}>
                  {scanResult.success ? '✅ Success' : '❌ Failed'}
                </p>
                <p style={{ margin: '0.5rem 0 0 0' }}>{scanResult.message}</p>
              </div>
            </div>
          )}

          {/* Scan Information */}
          <div className="card">
            <h3>Available Scan Types</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <div>
                <h4>🔧 SBOM Generation (Syft)</h4>
                <ul style={{ fontSize: '0.9rem', margin: 0 }}>
                  <li>Creates Software Bill of Materials</li>
                  <li>Identifies all software components</li>
                  <li>Available for Docker & Local</li>
                </ul>
              </div>
              <div>
                <h4>🛡️ Security Scan (Trivy)</h4>
                <ul style={{ fontSize: '0.9rem', margin: 0 }}>
                  <li>Scans for vulnerabilities</li>
                  <li>Generates CVE reports</li>
                  <li>Docker images only</li>
                </ul>
              </div>
              <div>
                <h4>🤖 AI Metadata Extraction</h4>
                <ul style={{ fontSize: '0.9rem', margin: 0 }}>
                  <li>Extracts model information</li>
                  <li>Analyzes configuration files</li>
                  <li>Available for Docker & Local</li>
                </ul>
              </div>
              <div>
                <h4>💣 SBOM Vulnerability Scan (Bomber)</h4>
                <ul style={{ fontSize: '0.9rem', margin: 0 }}>
                  <li>Scans SBOM for vulnerabilities</li>
                  <li>Requires existing SBOM</li>
                  <li>Works with any SBOM format</li>
                </ul>
              </div>
            </div>
          </div>
        </div> {/* This was the extra closing div */}
      </div>
    </div>
  );
}; // Added missing closing brace for the component function

export default ModelScanModal;