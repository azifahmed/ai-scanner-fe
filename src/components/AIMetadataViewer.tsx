import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface AIMetadata {
  id: number;
  name: string;
  modelType: string;
  architecture: string;
  numParameters: number;
  hiddenSize: number;
  numLayers: number;
  baseModel: string;
  trainingDataSources: string;
  license: string;
  registryType: string;
  hfOrganization: string;
  hfModelName: string;
  hfModelVersion: string;
  pythonVersion: string;
  cudaVersion: string;
  dockerBaseImage: string;
  modelCardFound: boolean;
  modelCardPath: string;
  requirementsFound: boolean;
  dockerfileFound: boolean;
  pythonDependencies: string;
  poisoningRiskScore: number;
  biasRiskScore: number;
  provenanceConfidence: number;
  scanType: string;
  scanPath: string;
  rawMetadata: string;
  scanTool: string;
  scanDate: string;
  modelId: string;
  modelName: string;
}

interface AIMetadataViewerProps {
  modelId: number;
  onClose: () => void;
}

const AIMetadataViewer: React.FC<AIMetadataViewerProps> = ({ modelId, onClose }) => {
  const [aiMetadata, setAiMetadata] = useState<AIMetadata | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAIMetadata();
  }, [modelId]);

  const fetchAIMetadata = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:8081/ai-scanner/api/v1/ai-metadata/model/${modelId}/latest`);
      setAiMetadata(response.data);
    } catch (err) {
      setError('Failed to load AI metadata');
      console.error('Error fetching AI metadata:', err);
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (score: number) => {
    if (score >= 0.8) return '#dc3545'; // High risk - red
    if (score >= 0.5) return '#fd7e14'; // Medium risk - orange
    if (score >= 0.2) return '#ffc107'; // Low risk - yellow
    return '#28a745'; // Very low risk - green
  };

  const getRiskLabel = (score: number) => {
    if (score >= 0.8) return 'High Risk';
    if (score >= 0.5) return 'Medium Risk';
    if (score >= 0.2) return 'Low Risk';
    return 'Very Low Risk';
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 0.8) return '#28a745'; // High confidence - green
    if (score >= 0.5) return '#ffc107'; // Medium confidence - yellow
    if (score >= 0.2) return '#fd7e14'; // Low confidence - orange
    return '#dc3545'; // Very low confidence - red
  };

  const getConfidenceLabel = (score: number) => {
    if (score >= 0.8) return 'High Confidence';
    if (score >= 0.5) return 'Medium Confidence';
    if (score >= 0.2) return 'Low Confidence';
    return 'Very Low Confidence';
  };

  if (loading) {
    return (
      <div className="modal-overlay">
        <div className="modal-content" style={{ maxWidth: '800px' }}>
          <div className="modal-header">
            <h2>AI Metadata</h2>
            <button className="modal-close" onClick={onClose}>×</button>
          </div>
          <div className="modal-body">
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <div className="spinner"></div>
              <p>Loading AI metadata...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="modal-overlay">
        <div className="modal-content" style={{ maxWidth: '600px' }}>
          <div className="modal-header">
            <h2>AI Metadata</h2>
            <button className="modal-close" onClick={onClose}>×</button>
          </div>
          <div className="modal-body">
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <p style={{ color: '#dc3545' }}>{error}</p>
              <button className="btn" onClick={fetchAIMetadata}>Retry</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!aiMetadata) {
    return (
      <div className="modal-overlay">
        <div className="modal-content" style={{ maxWidth: '600px' }}>
          <div className="modal-header">
            <h2>AI Metadata</h2>
            <button className="modal-close" onClick={onClose}>×</button>
          </div>
          <div className="modal-body">
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <p>No AI metadata available for this model.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '1000px' }}>
        <div className="modal-header">
          <h2>AI Metadata</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          {/* Risk Assessment */}
          <div className="card" style={{ marginBottom: '1rem' }}>
            <h3>Risk Assessment</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ 
                  fontSize: '2rem', 
                  color: getRiskColor(aiMetadata.poisoningRiskScore || 0),
                  marginBottom: '0.5rem'
                }}>
                  🎯
                </div>
                <div style={{ fontWeight: 'bold', color: getRiskColor(aiMetadata.poisoningRiskScore || 0) }}>
                  {(aiMetadata.poisoningRiskScore || 0).toFixed(2)}
                </div>
                <div style={{ fontSize: '0.9rem', color: '#666' }}>
                  Data Poisoning Risk
                </div>
                <div style={{ fontSize: '0.8rem', color: getRiskColor(aiMetadata.poisoningRiskScore || 0) }}>
                  {getRiskLabel(aiMetadata.poisoningRiskScore || 0)}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ 
                  fontSize: '2rem', 
                  color: getRiskColor(aiMetadata.biasRiskScore || 0),
                  marginBottom: '0.5rem'
                }}>
                  ⚖️
                </div>
                <div style={{ fontWeight: 'bold', color: getRiskColor(aiMetadata.biasRiskScore || 0) }}>
                  {(aiMetadata.biasRiskScore || 0).toFixed(2)}
                </div>
                <div style={{ fontSize: '0.9rem', color: '#666' }}>
                  Bias Risk
                </div>
                <div style={{ fontSize: '0.8rem', color: getRiskColor(aiMetadata.biasRiskScore || 0) }}>
                  {getRiskLabel(aiMetadata.biasRiskScore || 0)}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ 
                  fontSize: '2rem', 
                  color: getConfidenceColor(aiMetadata.provenanceConfidence || 0),
                  marginBottom: '0.5rem'
                }}>
                  🔍
                </div>
                <div style={{ fontWeight: 'bold', color: getConfidenceColor(aiMetadata.provenanceConfidence || 0) }}>
                  {(aiMetadata.provenanceConfidence || 0).toFixed(2)}
                </div>
                <div style={{ fontSize: '0.9rem', color: '#666' }}>
                  Provenance Confidence
                </div>
                <div style={{ fontSize: '0.8rem', color: getConfidenceColor(aiMetadata.provenanceConfidence || 0) }}>
                  {getConfidenceLabel(aiMetadata.provenanceConfidence || 0)}
                </div>
              </div>
            </div>
          </div>

          {/* Model Information */}
          <div className="card" style={{ marginBottom: '1rem' }}>
            <h3>Model Information</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <div>
                {aiMetadata.modelType && (
                  <p><strong>Model Type:</strong> {aiMetadata.modelType}</p>
                )}
                {aiMetadata.architecture && (
                  <p><strong>Architecture:</strong> {aiMetadata.architecture}</p>
                )}
                {aiMetadata.baseModel && (
                  <p><strong>Base Model:</strong> {aiMetadata.baseModel}</p>
                )}
                {aiMetadata.numParameters && (
                  <p><strong>Parameters:</strong> {aiMetadata.numParameters.toLocaleString()}</p>
                )}
                {aiMetadata.hiddenSize && (
                  <p><strong>Hidden Size:</strong> {aiMetadata.hiddenSize}</p>
                )}
                {aiMetadata.numLayers && (
                  <p><strong>Layers:</strong> {aiMetadata.numLayers}</p>
                )}
              </div>
              <div>
                {aiMetadata.license && (
                  <p><strong>License:</strong> {aiMetadata.license}</p>
                )}
                {aiMetadata.registryType && (
                  <p><strong>Registry Type:</strong> {aiMetadata.registryType}</p>
                )}
                {aiMetadata.hfOrganization && (
                  <p><strong>HF Organization:</strong> {aiMetadata.hfOrganization}</p>
                )}
                {aiMetadata.hfModelName && (
                  <p><strong>HF Model Name:</strong> {aiMetadata.hfModelName}</p>
                )}
                {aiMetadata.hfModelVersion && (
                  <p><strong>HF Model Version:</strong> {aiMetadata.hfModelVersion}</p>
                )}
              </div>
            </div>
          </div>

          {/* Training Data */}
          {aiMetadata.trainingDataSources && (
            <div className="card" style={{ marginBottom: '1rem' }}>
              <h3>Training Data Sources</h3>
              <p>{aiMetadata.trainingDataSources}</p>
            </div>
          )}

          {/* Environment Information */}
          <div className="card" style={{ marginBottom: '1rem' }}>
            <h3>Environment Information</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <div>
                {aiMetadata.pythonVersion && (
                  <p><strong>Python Version:</strong> {aiMetadata.pythonVersion}</p>
                )}
                {aiMetadata.cudaVersion && (
                  <p><strong>CUDA Version:</strong> {aiMetadata.cudaVersion}</p>
                )}
                {aiMetadata.dockerBaseImage && (
                  <p><strong>Docker Base Image:</strong> {aiMetadata.dockerBaseImage}</p>
                )}
              </div>
              <div>
                {aiMetadata.scanType && (
                  <p><strong>Scan Type:</strong> {aiMetadata.scanType}</p>
                )}
                {aiMetadata.scanPath && (
                  <p><strong>Scan Path:</strong> {aiMetadata.scanPath}</p>
                )}
                {aiMetadata.scanTool && (
                  <p><strong>Scan Tool:</strong> {aiMetadata.scanTool}</p>
                )}
                {aiMetadata.scanDate && (
                  <p><strong>Scan Date:</strong> {new Date(aiMetadata.scanDate).toLocaleString()}</p>
                )}
              </div>
            </div>
          </div>

          {/* Documentation Status */}
          <div className="card" style={{ marginBottom: '1rem' }}>
            <h3>Documentation Status</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ 
                  fontSize: '2rem', 
                  color: aiMetadata.modelCardFound ? '#28a745' : '#dc3545',
                  marginBottom: '0.5rem'
                }}>
                  {aiMetadata.modelCardFound ? '✅' : '❌'}
                </div>
                <div style={{ fontWeight: 'bold' }}>
                  Model Card
                </div>
                <div style={{ fontSize: '0.9rem', color: '#666' }}>
                  {aiMetadata.modelCardFound ? 'Found' : 'Not Found'}
                </div>
                {aiMetadata.modelCardPath && (
                  <div style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.5rem' }}>
                    {aiMetadata.modelCardPath}
                  </div>
                )}
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ 
                  fontSize: '2rem', 
                  color: aiMetadata.requirementsFound ? '#28a745' : '#dc3545',
                  marginBottom: '0.5rem'
                }}>
                  {aiMetadata.requirementsFound ? '✅' : '❌'}
                </div>
                <div style={{ fontWeight: 'bold' }}>
                  Requirements
                </div>
                <div style={{ fontSize: '0.9rem', color: '#666' }}>
                  {aiMetadata.requirementsFound ? 'Found' : 'Not Found'}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ 
                  fontSize: '2rem', 
                  color: aiMetadata.dockerfileFound ? '#28a745' : '#dc3545',
                  marginBottom: '0.5rem'
                }}>
                  {aiMetadata.dockerfileFound ? '✅' : '❌'}
                </div>
                <div style={{ fontWeight: 'bold' }}>
                  Dockerfile
                </div>
                <div style={{ fontSize: '0.9rem', color: '#666' }}>
                  {aiMetadata.dockerfileFound ? 'Found' : 'Not Found'}
                </div>
              </div>
            </div>
          </div>

          {/* Python Dependencies */}
          {aiMetadata.pythonDependencies && (
            <div className="card" style={{ marginBottom: '1rem' }}>
              <h3>Python Dependencies</h3>
              <div style={{ backgroundColor: '#f8f9fa', padding: '1rem', borderRadius: '3px' }}>
                <pre style={{ margin: 0, fontSize: '0.9rem' }}>
                  {aiMetadata.pythonDependencies}
                </pre>
              </div>
            </div>
          )}

          {/* Raw Metadata */}
          {aiMetadata.rawMetadata && (
            <div className="card">
              <h3>Raw Metadata</h3>
              <details>
                <summary style={{ cursor: 'pointer', marginBottom: '1rem' }}>
                  Click to view raw metadata JSON
                </summary>
                <div style={{ backgroundColor: '#f8f9fa', padding: '1rem', borderRadius: '3px' }}>
                  <pre style={{ margin: 0, fontSize: '0.8rem', overflow: 'auto' }}>
                    {JSON.stringify(JSON.parse(aiMetadata.rawMetadata), null, 2)}
                  </pre>
                </div>
              </details>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIMetadataViewer;
