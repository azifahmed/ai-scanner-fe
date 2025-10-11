import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ModelScanModal from './ModelScanModal';
import ModelDetailsModal from './ModelDetailsModal';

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

interface ModelRegistrationRequest {
  modelId: string;
  name: string;
  architecture: string;
  type: string;
  source: string;
}

const Models: React.FC = () => {
  const [models, setModels] = useState<ModelInventory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);
  const [registrationForm, setRegistrationForm] = useState<ModelRegistrationRequest>({
    modelId: '',
    name: '',
    architecture: '',
    type: '',
    source: ''
  });
  const [registering, setRegistering] = useState(false);
  const [selectedModel, setSelectedModel] = useState<ModelInventory | null>(null);
  const [showScanModal, setShowScanModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const API_BASE_URL = 'http://localhost:8081/ai-scanner/api/v1';

  useEffect(() => {
    fetchModels();
  }, []);

  const fetchModels = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/models`);
      setModels(response.data);
    } catch (err) {
      setError('Failed to load models. Please ensure the backend is running.');
      console.error('Models error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterModel = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setRegistering(true);
      await axios.post(`${API_BASE_URL}/models/register`, registrationForm);
      setShowRegistrationForm(false);
      setRegistrationForm({
        modelId: '',
        name: '',
        architecture: '',
        type: '',
        source: ''
      });
      fetchModels(); // Refresh the list
    } catch (err) {
      setError('Failed to register model. Please try again.');
      console.error('Registration error:', err);
    } finally {
      setRegistering(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setRegistrationForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleModelClick = (model: ModelInventory) => {
    setSelectedModel(model);
    setShowDetailsModal(true);
  };

  const handleScanModel = (model: ModelInventory) => {
    setSelectedModel(model);
    setShowScanModal(true);
  };

  const handleScanComplete = () => {
    fetchModels(); // Refresh the models list
    setShowScanModal(false);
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

  if (loading) {
    return (
      <div className="loading">
        <h2>Loading Models...</h2>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Model Inventory</h1>
        <button 
          className="btn" 
          onClick={() => setShowRegistrationForm(!showRegistrationForm)}
        >
          {showRegistrationForm ? 'Cancel' : 'Register New Model'}
        </button>
      </div>

      {error && (
        <div className="error">
          <h3>Error</h3>
          <p>{error}</p>
        </div>
      )}

      {showRegistrationForm && (
        <div className="card">
          <h2>Register New Model</h2>
          <form onSubmit={handleRegisterModel}>
            <div className="form-group">
              <label htmlFor="modelId">Model ID:</label>
              <input
                type="text"
                id="modelId"
                name="modelId"
                value={registrationForm.modelId}
                onChange={handleInputChange}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="name">Model Name:</label>
              <input
                type="text"
                id="name"
                name="name"
                value={registrationForm.name}
                onChange={handleInputChange}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="architecture">Architecture:</label>
              <select
                id="architecture"
                name="architecture"
                value={registrationForm.architecture}
                onChange={handleInputChange}
                required
              >
                <option value="">Select Architecture</option>
                <option value="BERT">BERT</option>
                <option value="GPT">GPT</option>
                <option value="T5">T5</option>
                <option value="ResNet">ResNet</option>
                <option value="VGG">VGG</option>
                <option value="Transformer">Transformer</option>
                <option value="Other">Other</option>
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="type">Model Type:</label>
              <select
                id="type"
                name="type"
                value={registrationForm.type}
                onChange={handleInputChange}
                required
              >
                <option value="">Select Type</option>
                <option value="TRANSFORMER">Transformer</option>
                <option value="CNN">CNN</option>
                <option value="RNN">RNN</option>
                <option value="GAN">GAN</option>
                <option value="DIFFUSION">Diffusion</option>
                <option value="CUSTOM">Custom</option>
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="source">Source:</label>
              <input
                type="text"
                id="source"
                name="source"
                value={registrationForm.source}
                onChange={handleInputChange}
                placeholder="e.g., Hugging Face, GitHub, Local"
                required
              />
            </div>
            
            <button type="submit" className="btn" disabled={registering}>
              {registering ? 'Registering...' : 'Register Model'}
            </button>
          </form>
        </div>
      )}

      <div className="card">
        <h2>Registered Models ({models.length})</h2>
        {models.length === 0 ? (
          <p>No models registered yet. Register your first model above.</p>
        ) : (
          <div className="grid grid-2">
            {models.map((model) => (
              <div key={model.id} className="card" style={{ marginBottom: '1rem', cursor: 'pointer' }}>
                <div onClick={() => handleModelClick(model)}>
                  <h3>{model.name}</h3>
                  <p><strong>ID:</strong> {model.modelId}</p>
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
                  <p><strong>Created:</strong> {new Date(model.createdAt).toLocaleDateString()}</p>
                </div>
                
                <div style={{ 
                  marginTop: '1rem', 
                  paddingTop: '1rem', 
                  borderTop: '1px solid #dee2e6',
                  display: 'flex',
                  gap: '0.5rem'
                }}>
                  <button 
                    className="btn" 
                    style={{ fontSize: '0.8rem', padding: '0.25rem 0.5rem' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleModelClick(model);
                    }}
                  >
                    View Details
                  </button>
                  <button 
                    className="btn" 
                    style={{ 
                      fontSize: '0.8rem', 
                      padding: '0.25rem 0.5rem',
                      backgroundColor: model.status === 'SCANNED' ? '#6c757d' : '#007bff'
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleScanModel(model);
                    }}
                    disabled={model.status === 'SCANNING'}
                  >
                    {model.status === 'SCANNING' ? 'Scanning...' : 
                     model.status === 'SCANNED' ? 'Rescan' : 'Scan'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      {selectedModel && showScanModal && (
        <ModelScanModal
          model={selectedModel}
          onClose={() => setShowScanModal(false)}
          onScanComplete={handleScanComplete}
        />
      )}

      {selectedModel && showDetailsModal && (
        <ModelDetailsModal
          model={selectedModel}
          onClose={() => setShowDetailsModal(false)}
        />
      )}
    </div>
  );
};

export default Models;
