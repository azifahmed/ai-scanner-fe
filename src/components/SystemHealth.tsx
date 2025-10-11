import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface SystemHealth {
  status: string;
  tenantId: string;
  tenantName: string;
  timestamp: number;
}

interface TenantStats {
  totalModels: number;
  scannedModels: number;
  pendingScans: number;
  vulnerabilitiesFound: number;
}

interface TenantInfo {
  tenantId: string;
  tenantName: string;
  status: string;
}

const SystemHealth: React.FC = () => {
  const [systemHealth, setSystemHealth] = useState<SystemHealth | null>(null);
  const [tenantStats, setTenantStats] = useState<TenantStats | null>(null);
  const [tenantInfo, setTenantInfo] = useState<TenantInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const API_BASE_URL = 'http://localhost:8081/ai-scanner/api/v1';

  useEffect(() => {
    fetchSystemData();
    // Set up auto-refresh every 30 seconds
    const interval = setInterval(fetchSystemData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchSystemData = async () => {
    try {
      setError(null);
      const [healthResponse, statsResponse, infoResponse] = await Promise.all([
        axios.get(`${API_BASE_URL}/system/health`),
        axios.get(`${API_BASE_URL}/tenant/stats`),
        axios.get(`${API_BASE_URL}/tenant/info`)
      ]);
      
      setSystemHealth(healthResponse.data);
      setTenantStats(statsResponse.data);
      setTenantInfo(infoResponse.data);
      setLastRefresh(new Date());
    } catch (err) {
      setError('Failed to load system data. Please ensure the backend is running.');
      console.error('System health error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    setLoading(true);
    fetchSystemData();
  };

  if (loading && !systemHealth) {
    return (
      <div className="loading">
        <h2>Loading System Health...</h2>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>System Health</h1>
        <button className="btn" onClick={handleRefresh} disabled={loading}>
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="error">
          <h3>Error</h3>
          <p>{error}</p>
        </div>
      )}

      <div className="grid grid-3">
        <div className="card">
          <h2>System Status</h2>
          {systemHealth && (
            <div>
              <p>
                <span className={`status-indicator ${systemHealth.status === 'UP' ? 'status-up' : 'status-down'}`}></span>
                <strong>{systemHealth.status}</strong>
              </p>
              <p>Last Updated: {new Date(systemHealth.timestamp).toLocaleString()}</p>
            </div>
          )}
        </div>

        <div className="card">
          <h2>Tenant Information</h2>
          {tenantInfo && (
            <div>
              <p><strong>Name:</strong> {tenantInfo.tenantName}</p>
              <p><strong>ID:</strong> {tenantInfo.tenantId}</p>
              <p>
                <span className={`status-indicator ${tenantInfo.status === 'ACTIVE' ? 'status-up' : 'status-down'}`}></span>
                <strong>Status:</strong> {tenantInfo.status}
              </p>
            </div>
          )}
        </div>

        <div className="card">
          <h2>Statistics</h2>
          {tenantStats && (
            <div>
              <p><strong>Total Models:</strong> {tenantStats.totalModels}</p>
              <p><strong>Scanned Models:</strong> {tenantStats.scannedModels}</p>
              <p><strong>Pending Scans:</strong> {tenantStats.pendingScans}</p>
              <p><strong>Vulnerabilities:</strong> {tenantStats.vulnerabilitiesFound}</p>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <h2>System Details</h2>
        <div className="grid grid-2">
          <div>
            <h3>Backend Services</h3>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              <li>
                <span className="status-indicator status-up"></span>
                API Server (Port 8081)
              </li>
              <li>
                <span className="status-indicator status-up"></span>
                Database Connection
              </li>
              <li>
                <span className="status-indicator status-up"></span>
                Scanner Services
              </li>
            </ul>
          </div>
          
          <div>
            <h3>Scanner Tools</h3>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              <li>
                <span className="status-indicator status-up"></span>
                Syft (SBOM Generation)
              </li>
              <li>
                <span className="status-indicator status-up"></span>
                Trivy (Vulnerability Scanner)
              </li>
              <li>
                <span className="status-indicator status-up"></span>
                Bomber (Security Scanner)
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>API Endpoints</h2>
        <div className="grid grid-2">
          <div>
            <h3>System Endpoints</h3>
            <ul>
              <li><code>GET /api/v1/system/health</code> - System health check</li>
              <li><code>GET /api/v1/system/stats</code> - System statistics</li>
            </ul>
          </div>
          
          <div>
            <h3>Model Endpoints</h3>
            <ul>
              <li><code>GET /api/v1/models</code> - List all models</li>
              <li><code>POST /api/v1/models/register</code> - Register new model</li>
              <li><code>POST /api/v1/models/scan/docker</code> - Scan Docker image</li>
              <li><code>POST /api/v1/models/scan/local</code> - Scan local files</li>
            </ul>
          </div>
        </div>
      </div>

      <div style={{ textAlign: 'center', color: '#666', marginTop: '2rem' }}>
        <p>Last refreshed: {lastRefresh.toLocaleString()}</p>
        <p>Auto-refresh every 30 seconds</p>
      </div>
    </div>
  );
};

export default SystemHealth;
