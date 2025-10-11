import React, { useState, useEffect } from 'react';
import axios from 'axios';
import SBOMViewer from './SBOMViewer';
import VulnerabilityViewer from './VulnerabilityViewer';
import AIMetadataViewer from './AIMetadataViewer';

interface ModelInventory {
  id: string;
  modelId: string;
  name: string;
  architecture: string;
  type: string;
  source: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface SecurityMetadata {
  id: number;
  name: string;
  vulnerabilityCount: number;
  criticalVulnerabilities: number;
  highVulnerabilities: number;
  mediumVulnerabilities: number;
  lowVulnerabilities: number;
  riskScore: number;
  lastScanDate: string;
  scanToolUsed: string;
  modelId: string;
  modelName: string;
}

interface DependencyBOM {
  id: number;
  name: string;
  bomFormat: string;
  componentCount: number;
  vulnerableComponents: number;
  scanTool: string;
  scanDate: string;
  vulnerabilitySummary: string;
  createdAt: string;
}

interface ModelDetailsModalProps {
  model: ModelInventory;
  onClose: () => void;
}

const ModelDetailsModal: React.FC<ModelDetailsModalProps> = ({ model, onClose }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'security' | 'sbom' | 'vulnerabilities' | 'ai-metadata'>('overview');
  const [securityData, setSecurityData] = useState<SecurityMetadata[]>([]);
  const [sbomData, setSbomData] = useState<DependencyBOM | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSBOMViewer, setShowSBOMViewer] = useState(false);
  const [showVulnerabilityViewer, setShowVulnerabilityViewer] = useState(false);
  const [showAIMetadataViewer, setShowAIMetadataViewer] = useState(false);

  const API_BASE_URL = 'http://localhost:8081/ai-scanner/api/v1';

  useEffect(() => {
    fetchModelDetails();
  }, [model.id]);

  const fetchModelDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      const [securityResponse, sbomResponse] = await Promise.all([
        axios.get(`${API_BASE_URL}/scan-results/security/model/${model.id}`),
        axios.get(`${API_BASE_URL}/scan-results/dependencies/model/${model.id}/latest`)
      ]);

      setSecurityData(securityResponse.data || []);
      setSbomData(sbomResponse.data || null);
    } catch (err) {
      setError('Failed to load model details');
      console.error('Model details error:', err);
    } finally {
      setLoading(false);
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

  const getRiskColor = (riskScore: number) => {
    if (riskScore > 50) return '#dc3545';
    if (riskScore > 20) return '#ffc107';
    return '#28a745';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return (
      <div className="modal-overlay">
        <div className="modal-content">
          <div className="modal-header">
            <h2>Loading Model Details...</h2>
            <button className="modal-close" onClick={onClose}>×</button>
          </div>
          <div className="modal-body">
            <p>Fetching details for {model.name}...</p>
          </div>
        </div>
      </div>
    );
  }

  if (showSBOMViewer && sbomData) {
    return (
      <SBOMViewer
        modelId={model.id}
        modelName={model.name}
        onClose={() => setShowSBOMViewer(false)}
      />
    );
  }

  if (showVulnerabilityViewer) {
    return (
      <VulnerabilityViewer
        modelId={parseInt(model.id)}
        onClose={() => setShowVulnerabilityViewer(false)}
      />
    );
  }

  if (showAIMetadataViewer) {
    return (
      <AIMetadataViewer
        modelId={parseInt(model.id)}
        onClose={() => setShowAIMetadataViewer(false)}
      />
    );
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '90vw', maxHeight: '90vh' }}>
        <div className="modal-header">
          <h2>Model Details: {model.name}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          {error && (
            <div className="error" style={{ marginBottom: '1rem' }}>
              <p>{error}</p>
            </div>
          )}

          {/* Tab Navigation */}
          <div className="tab-navigation">
            <button 
              className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </button>
            <button 
              className={`tab-button ${activeTab === 'security' ? 'active' : ''}`}
              onClick={() => setActiveTab('security')}
            >
              Security Scans ({securityData.length})
            </button>
            <button 
              className={`tab-button ${activeTab === 'sbom' ? 'active' : ''}`}
              onClick={() => setActiveTab('sbom')}
            >
              SBOM {sbomData ? '✓' : '✗'}
            </button>
            <button 
              className={`tab-button ${activeTab === 'vulnerabilities' ? 'active' : ''}`}
              onClick={() => setActiveTab('vulnerabilities')}
            >
              Vulnerabilities
            </button>
            <button 
              className={`tab-button ${activeTab === 'ai-metadata' ? 'active' : ''}`}
              onClick={() => setActiveTab('ai-metadata')}
            >
              AI Metadata
            </button>
          </div>

          {/* Tab Content */}
          <div className="tab-content">
            {activeTab === 'overview' && (
              <div>
                <div className="grid grid-2">
                  <div className="card">
                    <h3>Model Information</h3>
                    <p><strong>ID:</strong> {model.modelId}</p>
                    <p><strong>Name:</strong> {model.name}</p>
                    <p><strong>Architecture:</strong> {model.architecture}</p>
                    <p><strong>Type:</strong> {model.type}</p>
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
                  
                  <div className="card">
                    <h3>Timeline</h3>
                    <p><strong>Created:</strong> {formatDate(model.createdAt)}</p>
                    <p><strong>Last Updated:</strong> {formatDate(model.updatedAt)}</p>
                    {securityData.length > 0 && (
                      <p><strong>Last Scanned:</strong> {formatDate(securityData[0].lastScanDate)}</p>
                    )}
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-3">
                  <div className="card">
                    <h3>Security Scans</h3>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0 }}>
                      {securityData.length}
                    </p>
                    <p style={{ margin: 0, color: '#666' }}>Total Scans</p>
                  </div>
                  
                  <div className="card">
                    <h3>Risk Score</h3>
                    <p style={{ 
                      fontSize: '2rem', 
                      fontWeight: 'bold', 
                      margin: 0,
                      color: securityData.length > 0 ? getRiskColor(securityData[0].riskScore) : '#6c757d'
                    }}>
                      {securityData.length > 0 ? securityData[0].riskScore.toFixed(1) : 'N/A'}
                    </p>
                    <p style={{ margin: 0, color: '#666' }}>Current Risk</p>
                  </div>
                  
                  <div className="card">
                    <h3>SBOM Status</h3>
                    <p style={{ 
                      fontSize: '2rem', 
                      fontWeight: 'bold', 
                      margin: 0,
                      color: sbomData ? '#28a745' : '#6c757d'
                    }}>
                      {sbomData ? '✓' : '✗'}
                    </p>
                    <p style={{ margin: 0, color: '#666' }}>
                      {sbomData ? 'Available' : 'Not Available'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div>
                {securityData.length > 0 ? (
                  <div>
                    <h3>Security Scan History</h3>
                    {securityData.map((scan) => (
                      <div key={scan.id} className="card" style={{ marginBottom: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <h4 style={{ margin: '0 0 0.5rem 0' }}>{scan.name}</h4>
                            <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>
                              Scanned: {formatDate(scan.lastScanDate)}
                            </p>
                            <p style={{ margin: '0 0 0.5rem 0' }}>
                              <strong>Risk Score:</strong> 
                              <span style={{ 
                                color: getRiskColor(scan.riskScore),
                                fontWeight: 'bold',
                                marginLeft: '0.5rem'
                              }}>
                                {scan.riskScore.toFixed(1)}/100
                              </span>
                            </p>
                            <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: '#666' }}>
                              Tool: {scan.scanToolUsed}
                            </p>
                          </div>
                        </div>
                        
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                          <div style={{ 
                            padding: '0.5rem', 
                            backgroundColor: scan.criticalVulnerabilities > 0 ? '#f8d7da' : '#e9ecef',
                            borderRadius: '4px',
                            flex: 1,
                            textAlign: 'center'
                          }}>
                            <strong style={{ color: scan.criticalVulnerabilities > 0 ? '#721c24' : '#495057' }}>
                              {scan.criticalVulnerabilities}
                            </strong>
                            <br />
                            <small>Critical</small>
                          </div>
                          <div style={{ 
                            padding: '0.5rem', 
                            backgroundColor: scan.highVulnerabilities > 0 ? '#fff3cd' : '#e9ecef',
                            borderRadius: '4px',
                            flex: 1,
                            textAlign: 'center'
                          }}>
                            <strong style={{ color: scan.highVulnerabilities > 0 ? '#856404' : '#495057' }}>
                              {scan.highVulnerabilities}
                            </strong>
                            <br />
                            <small>High</small>
                          </div>
                          <div style={{ 
                            padding: '0.5rem', 
                            backgroundColor: scan.mediumVulnerabilities > 0 ? '#d1ecf1' : '#e9ecef',
                            borderRadius: '4px',
                            flex: 1,
                            textAlign: 'center'
                          }}>
                            <strong style={{ color: scan.mediumVulnerabilities > 0 ? '#0c5460' : '#495057' }}>
                              {scan.mediumVulnerabilities}
                            </strong>
                            <br />
                            <small>Medium</small>
                          </div>
                          <div style={{ 
                            padding: '0.5rem', 
                            backgroundColor: scan.lowVulnerabilities > 0 ? '#d4edda' : '#e9ecef',
                            borderRadius: '4px',
                            flex: 1,
                            textAlign: 'center'
                          }}>
                            <strong style={{ color: scan.lowVulnerabilities > 0 ? '#155724' : '#495057' }}>
                              {scan.lowVulnerabilities}
                            </strong>
                            <br />
                            <small>Low</small>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="card">
                    <h3>No Security Scans</h3>
                    <p>This model hasn't been scanned yet. Use the scan option to perform a security analysis.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'sbom' && (
              <div>
                {sbomData ? (
                  <div>
                    <div className="card">
                      <h3>SBOM Information</h3>
                      <div className="grid grid-2">
                        <div>
                          <p><strong>Name:</strong> {sbomData.name}</p>
                          <p><strong>Format:</strong> {sbomData.bomFormat}</p>
                          <p><strong>Scan Tool:</strong> {sbomData.scanTool}</p>
                          <p><strong>Scan Date:</strong> {formatDate(sbomData.scanDate)}</p>
                        </div>
                        <div>
                          <p><strong>Components:</strong> {sbomData.componentCount}</p>
                          <p><strong>Vulnerable Components:</strong> 
                            <span style={{ 
                              color: sbomData.vulnerableComponents > 0 ? '#dc3545' : '#28a745',
                              fontWeight: 'bold',
                              marginLeft: '0.5rem'
                            }}>
                              {sbomData.vulnerableComponents}
                            </span>
                          </p>
                          <p><strong>Created:</strong> {formatDate(sbomData.createdAt)}</p>
                        </div>
                      </div>
                      
                      {sbomData.vulnerabilitySummary && (
                        <div style={{ marginTop: '1rem' }}>
                          <h4>Vulnerability Summary</h4>
                          <p>{sbomData.vulnerabilitySummary}</p>
                        </div>
                      )}
                      
                      <div style={{ marginTop: '1rem' }}>
                        <button 
                          className="btn" 
                          onClick={() => setShowSBOMViewer(true)}
                        >
                          View Full SBOM
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="card">
                    <h3>No SBOM Available</h3>
                    <p>This model doesn't have a Software Bill of Materials yet. Perform a scan to generate an SBOM.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'vulnerabilities' && (
              <div>
                <div className="card">
                  <h3>Vulnerability Details</h3>
                  <p>View detailed vulnerability information including CVEs, severity levels, and remediation guidance.</p>
                  <button 
                    className="btn" 
                    onClick={() => setShowVulnerabilityViewer(true)}
                  >
                    View Vulnerabilities
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'ai-metadata' && (
              <div>
                <div className="card">
                  <h3>AI Metadata</h3>
                  <p>View AI model metadata including architecture details, training data sources, risk assessments, and provenance information.</p>
                  <button 
                    className="btn" 
                    onClick={() => setShowAIMetadataViewer(true)}
                  >
                    View AI Metadata
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModelDetailsModal;
