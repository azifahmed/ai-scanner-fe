import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface DependencyBOM {
  id: number;
  name: string;
  bomFormat: string;
  bomContent: string;
  componentCount: number;
  vulnerableComponents: number;
  scanTool: string;
  scanDate: string;
  vulnerabilitySummary: string;
  createdAt: string;
}

interface SBOMViewerProps {
  modelId: string;
  modelName: string;
  onClose: () => void;
}

const SBOMViewer: React.FC<SBOMViewerProps> = ({ modelId, modelName, onClose }) => {
  const [sbomData, setSbomData] = useState<DependencyBOM | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'summary' | 'components' | 'raw'>('summary');
  const [parsedComponents, setParsedComponents] = useState<any[]>([]);

  const API_BASE_URL = 'http://localhost:8081/ai-scanner/api/v1';

  useEffect(() => {
    fetchSBOMData();
  }, [modelId]);

  const fetchSBOMData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Get the latest SBOM for this model
      const response = await axios.get(`${API_BASE_URL}/scan-results/dependencies/model/${modelId}/latest`);
      
      if (response.data) {
        setSbomData(response.data);
        
        // Parse the SBOM content to extract components
        try {
          const bomContent = JSON.parse(response.data.bomContent);
          if (bomContent.components) {
            setParsedComponents(bomContent.components);
          }
        } catch (parseError) {
          console.warn('Could not parse SBOM content:', parseError);
        }
      } else {
        setError('No SBOM data found for this model');
      }
    } catch (err) {
      setError('Failed to load SBOM data');
      console.error('SBOM fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getSeverityColor = (severity: string) => {
    switch (severity?.toLowerCase()) {
      case 'critical': return '#dc3545';
      case 'high': return '#fd7e14';
      case 'medium': return '#ffc107';
      case 'low': return '#28a745';
      default: return '#6c757d';
    }
  };

  if (loading) {
    return (
      <div className="modal-overlay">
        <div className="modal-content" style={{ maxWidth: '90vw', maxHeight: '90vh' }}>
          <div className="modal-header">
            <h2>Loading SBOM Data...</h2>
            <button className="modal-close" onClick={onClose}>×</button>
          </div>
          <div className="modal-body">
            <p>Fetching Software Bill of Materials for {modelName}...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="modal-overlay">
        <div className="modal-content">
          <div className="modal-header">
            <h2>SBOM Error</h2>
            <button className="modal-close" onClick={onClose}>×</button>
          </div>
          <div className="modal-body">
            <div className="error">
              <p>{error}</p>
              <button className="btn" onClick={fetchSBOMData}>Retry</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '95vw', maxHeight: '95vh' }}>
        <div className="modal-header">
          <h2>SBOM - {modelName}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          {sbomData && (
            <>
              {/* Tab Navigation */}
              <div className="tab-navigation">
                <button 
                  className={`tab-button ${activeTab === 'summary' ? 'active' : ''}`}
                  onClick={() => setActiveTab('summary')}
                >
                  Summary
                </button>
                <button 
                  className={`tab-button ${activeTab === 'components' ? 'active' : ''}`}
                  onClick={() => setActiveTab('components')}
                >
                  Components ({parsedComponents.length})
                </button>
                <button 
                  className={`tab-button ${activeTab === 'raw' ? 'active' : ''}`}
                  onClick={() => setActiveTab('raw')}
                >
                  Raw SBOM
                </button>
              </div>

              {/* Tab Content */}
              <div className="tab-content">
                {activeTab === 'summary' && (
                  <div>
                    <div className="grid grid-2" style={{ marginBottom: '2rem' }}>
                      <div className="card">
                        <h3>SBOM Information</h3>
                        <p><strong>Name:</strong> {sbomData.name}</p>
                        <p><strong>Format:</strong> {sbomData.bomFormat}</p>
                        <p><strong>Scan Tool:</strong> {sbomData.scanTool}</p>
                        <p><strong>Scan Date:</strong> {formatDate(sbomData.scanDate)}</p>
                        <p><strong>Created:</strong> {formatDate(sbomData.createdAt)}</p>
                      </div>
                      
                      <div className="card">
                        <h3>Component Statistics</h3>
                        <p><strong>Total Components:</strong> {sbomData.componentCount}</p>
                        <p><strong>Vulnerable Components:</strong> 
                          <span style={{ 
                            color: sbomData.vulnerableComponents > 0 ? '#dc3545' : '#28a745',
                            fontWeight: 'bold',
                            marginLeft: '0.5rem'
                          }}>
                            {sbomData.vulnerableComponents}
                          </span>
                        </p>
                        <p><strong>Vulnerability Rate:</strong> 
                          {sbomData.componentCount > 0 ? 
                            ((sbomData.vulnerableComponents / sbomData.componentCount) * 100).toFixed(2) : 0}%
                        </p>
                      </div>
                    </div>

                    {sbomData.vulnerabilitySummary && (
                      <div className="card">
                        <h3>Vulnerability Summary</h3>
                        <p>{sbomData.vulnerabilitySummary}</p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'components' && (
                  <div>
                    <div className="card">
                      <h3>Components ({parsedComponents.length})</h3>
                      {parsedComponents.length > 0 ? (
                        <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                          <table className="data-table">
                            <thead>
                              <tr>
                                <th>Name</th>
                                <th>Version</th>
                                <th>Type</th>
                                <th>License</th>
                                <th>PURL</th>
                              </tr>
                            </thead>
                            <tbody>
                              {parsedComponents.map((component, index) => (
                                <tr key={index}>
                                  <td>{component.name || 'N/A'}</td>
                                  <td>{component.version || 'N/A'}</td>
                                  <td>{component.type || 'N/A'}</td>
                                  <td>
                                    {component.licenses && component.licenses.length > 0 ? 
                                      component.licenses.map((license: any) => license.id || license.name).join(', ') : 
                                      'N/A'
                                    }
                                  </td>
                                  <td>
                                    <code style={{ fontSize: '0.8rem' }}>
                                      {component.purl || 'N/A'}
                                    </code>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <p>No component data available in the SBOM.</p>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'raw' && (
                  <div>
                    <div className="card">
                      <h3>Raw SBOM Data</h3>
                      <div style={{ 
                        maxHeight: '60vh', 
                        overflowY: 'auto', 
                        backgroundColor: '#f8f9fa', 
                        padding: '1rem', 
                        borderRadius: '4px',
                        border: '1px solid #dee2e6'
                      }}>
                        <pre style={{ 
                          margin: 0, 
                          fontSize: '0.8rem', 
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-word'
                        }}>
                          {JSON.stringify(JSON.parse(sbomData.bomContent), null, 2)}
                        </pre>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SBOMViewer;
