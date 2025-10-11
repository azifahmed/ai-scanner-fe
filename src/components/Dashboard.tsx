import React, { useState, useEffect } from 'react';
import axios from 'axios';
import VulnerabilityDetails from './VulnerabilityDetails';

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

interface ScanStatistics {
  totalVulnerabilities: number;
  totalCriticalVulnerabilities: number;
  totalComponents: number;
  totalVulnerableComponents: number;
  totalSecurityScans: number;
  totalDependencyScans: number;
  vulnerabilityRate: number;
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

const Dashboard: React.FC = () => {
  const [systemHealth, setSystemHealth] = useState<SystemHealth | null>(null);
  const [tenantStats, setTenantStats] = useState<TenantStats | null>(null);
  const [scanStatistics, setScanStatistics] = useState<ScanStatistics | null>(null);
  const [recentScans, setRecentScans] = useState<SecurityMetadata[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedScanId, setSelectedScanId] = useState<number | null>(null);

  const API_BASE_URL = 'http://localhost:8081/ai-scanner/api/v1';

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [healthResponse, statsResponse, scanStatsResponse, recentScansResponse] = await Promise.all([
          axios.get(`${API_BASE_URL}/system/health`),
          axios.get(`${API_BASE_URL}/tenant/stats`),
          axios.get(`${API_BASE_URL}/scan-results/statistics`),
          axios.get(`${API_BASE_URL}/scan-results/security/recent`)
        ]);
        
        setSystemHealth(healthResponse.data);
        setTenantStats(statsResponse.data);
        setScanStatistics(scanStatsResponse.data);
        setRecentScans(recentScansResponse.data.slice(0, 5)); // Show only latest 5 scans
      } catch (err) {
        setError('Failed to load dashboard data. Please ensure the backend is running.');
        console.error('Dashboard error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="loading">
        <h2>Loading Dashboard...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error">
        <h3>Error</h3>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div>
      <h1>AI Model Scanner Dashboard</h1>
      
      <div className="grid grid-2">
        <div className="card">
          <h2>System Health</h2>
          {systemHealth && (
            <div>
              <p>
                <span className={`status-indicator ${systemHealth.status === 'UP' ? 'status-up' : 'status-down'}`}></span>
                Status: <strong>{systemHealth.status}</strong>
              </p>
              <p>Tenant: <strong>{systemHealth.tenantName}</strong></p>
              <p>Tenant ID: <code>{systemHealth.tenantId}</code></p>
              <p>Last Updated: {new Date(systemHealth.timestamp).toLocaleString()}</p>
            </div>
          )}
        </div>

        <div className="card">
          <h2>Tenant Statistics</h2>
          {tenantStats && (
            <div>
              <p>Total Models: <strong>{tenantStats.totalModels}</strong></p>
              <p>Scanned Models: <strong>{tenantStats.scannedModels}</strong></p>
              <p>Pending Scans: <strong>{tenantStats.pendingScans}</strong></p>
              <p>Vulnerabilities Found: <strong>{tenantStats.vulnerabilitiesFound}</strong></p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-3">
        <div className="card">
          <h2>Security Scan Statistics</h2>
          {scanStatistics && (
            <div>
              <p>Total Vulnerabilities: <strong style={{color: scanStatistics.totalVulnerabilities > 0 ? '#dc3545' : '#28a745'}}>{scanStatistics.totalVulnerabilities}</strong></p>
              <p>Critical Vulnerabilities: <strong style={{color: scanStatistics.totalCriticalVulnerabilities > 0 ? '#dc3545' : '#28a745'}}>{scanStatistics.totalCriticalVulnerabilities}</strong></p>
              <p>Total Components: <strong>{scanStatistics.totalComponents}</strong></p>
              <p>Vulnerable Components: <strong style={{color: scanStatistics.totalVulnerableComponents > 0 ? '#dc3545' : '#28a745'}}>{scanStatistics.totalVulnerableComponents}</strong></p>
              <p>Vulnerability Rate: <strong>{scanStatistics.vulnerabilityRate}%</strong></p>
            </div>
          )}
        </div>

        <div className="card">
          <h2>Scan Activity</h2>
          {scanStatistics && (
            <div>
              <p>Security Scans: <strong>{scanStatistics.totalSecurityScans}</strong></p>
              <p>Dependency Scans: <strong>{scanStatistics.totalDependencyScans}</strong></p>
              <p>Total Scans: <strong>{scanStatistics.totalSecurityScans + scanStatistics.totalDependencyScans}</strong></p>
            </div>
          )}
        </div>

        <div className="card">
          <h2>Risk Assessment</h2>
          {scanStatistics && (
            <div>
              <div style={{ 
                padding: '1rem', 
                borderRadius: '8px', 
                backgroundColor: scanStatistics.totalCriticalVulnerabilities > 0 ? '#f8d7da' : 
                                 scanStatistics.totalVulnerabilities > 0 ? '#fff3cd' : '#d4edda',
                border: `1px solid ${scanStatistics.totalCriticalVulnerabilities > 0 ? '#f5c6cb' : 
                                   scanStatistics.totalVulnerabilities > 0 ? '#ffeaa7' : '#c3e6cb'}`
              }}>
                <p style={{ 
                  margin: 0, 
                  fontWeight: 'bold',
                  color: scanStatistics.totalCriticalVulnerabilities > 0 ? '#721c24' : 
                         scanStatistics.totalVulnerabilities > 0 ? '#856404' : '#155724'
                }}>
                  {scanStatistics.totalCriticalVulnerabilities > 0 ? '🔴 HIGH RISK' : 
                   scanStatistics.totalVulnerabilities > 0 ? '🟡 MEDIUM RISK' : '🟢 LOW RISK'}
                </p>
                <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem' }}>
                  {scanStatistics.totalCriticalVulnerabilities > 0 ? 'Critical vulnerabilities detected' : 
                   scanStatistics.totalVulnerabilities > 0 ? 'Some vulnerabilities found' : 'No vulnerabilities detected'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {recentScans.length > 0 && (
        <div className="card">
          <h2>Recent Scan Results</h2>
          <div className="grid grid-1">
            {recentScans.map((scan) => (
              <div key={scan.id} className="card" style={{ marginBottom: '1rem', padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ margin: '0 0 0.5rem 0' }}>{scan.modelName}</h3>
                    <p style={{ margin: '0 0 0.5rem 0', color: '#666' }}>Model ID: {scan.modelId}</p>
                    <p style={{ margin: '0 0 0.5rem 0' }}>
                      <strong>Risk Score:</strong> 
                      <span style={{ 
                        color: scan.riskScore > 50 ? '#dc3545' : scan.riskScore > 20 ? '#ffc107' : '#28a745',
                        fontWeight: 'bold',
                        marginLeft: '0.5rem'
                      }}>
                        {scan.riskScore.toFixed(1)}/100
                      </span>
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem' }}>
                      {new Date(scan.lastScanDate).toLocaleString()}
                    </p>
                    <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.8rem', color: '#666' }}>
                      Tool: {scan.scanToolUsed}
                    </p>
                    <button 
                      className="btn" 
                      style={{ fontSize: '0.8rem', padding: '0.25rem 0.5rem' }}
                      onClick={() => setSelectedScanId(scan.id)}
                    >
                      View Details
                    </button>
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
        </div>
      )}

      <div className="card">
        <h2>Quick Actions</h2>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <button className="btn" onClick={() => window.location.href = '/models'}>
            View All Models
          </button>
          <button className="btn" onClick={() => window.location.href = '/scanning'}>
            Start New Scan
          </button>
          <button className="btn" onClick={() => window.location.href = '/system'}>
            System Health
          </button>
        </div>
      </div>

      {selectedScanId && (
        <VulnerabilityDetails 
          scanId={selectedScanId} 
          onClose={() => setSelectedScanId(null)} 
        />
      )}
    </div>
  );
};

export default Dashboard;
