
import React, { useState } from 'react';

function App() {
  const [target, setTarget] = useState("");
  const [scanType, setScanType] = useState("full");
  const [portRange, setPortRange] = useState("1-1000");
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanResults, setScanResults] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [scanHistory, setScanHistory] = useState([]);
  const [selectedHistoryScan, setSelectedHistoryScan] = useState(null);

  // Geçmişi backend'den yükle
  React.useEffect(() => {
    loadScanHistory();
  }, []);

  const loadScanHistory = async () => {
    try {
      const response = await fetch('http://localhost:8000/scan/history');
      const data = await response.json();
      if (data.status === 'success' && data.history) {
        const formattedHistory = data.history.map(scan => ({
          id: scan.id,
          target: scan.target,
          timestamp: scan.timestamp,
          vulnerabilities: scan.summary.vulnerabilities
        }));
        setScanHistory(formattedHistory);
      }
    } catch (error) {
      console.error('Geçmiş yüklenemedi:', error);
    }
  };

  const loadHistoryScan = async (scanId) => {
    try {
      const response = await fetch(`http://localhost:8000/scan/history/${scanId}`);
      const data = await response.json();
      if (data.status === 'success' && data.scan) {
        const scan = data.scan;
        const results = {
          target: scan.target,
          scanType: scan.scan_type,
          timestamp: scan.timestamp,
          summary: {
            totalPorts: scan.summary.total_ports,
            openPorts: scan.summary.open_ports,
            closedPorts: scan.summary.closed_ports,
            vulnerabilities: scan.summary.vulnerabilities,
            criticalVulns: scan.summary.critical_vulns,
            highVulns: scan.summary.high_vulns,
            mediumVulns: scan.summary.medium_vulns,
            lowVulns: scan.summary.low_vulns
          },
          openPorts: scan.open_ports,
          vulnerabilities: scan.vulnerabilities
        };
        setScanResults(results);
        setActiveTab('overview');
      }
    } catch (error) {
      console.error('Tarama detayı yüklenemedi:', error);
    }
  };

  const handleScan = async () => {
    if (!target) return;
    
    setScanning(true);
    setScanProgress(0);
    setScanResults(null);
    
    // Simüle edilmiş tarama ilerlemesi
    const progressInterval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 95) {
          clearInterval(progressInterval);
          return 95;
        }
        return prev + Math.random() * 15;
      });
    }, 500);

    try {
      const response = await fetch(`http://localhost:8000/scan?target=${encodeURIComponent(target)}&scan_type=${scanType}&port_range=${portRange}`);
      const data = await response.json();
      
      clearInterval(progressInterval);
      setScanProgress(100);
      
      // Backend'den gelen veriyi kullan
      const results = {
        target: data.target,
        scanType: data.scan_type,
        timestamp: data.timestamp,
        summary: {
          totalPorts: data.summary.total_ports,
          openPorts: data.summary.open_ports,
          closedPorts: data.summary.closed_ports,
          vulnerabilities: data.summary.vulnerabilities,
          criticalVulns: data.summary.critical_vulns,
          highVulns: data.summary.high_vulns,
          mediumVulns: data.summary.medium_vulns,
          lowVulns: data.summary.low_vulns
        },
        openPorts: data.open_ports,
        vulnerabilities: data.vulnerabilities
      };
      
      setScanResults(results);
      
      // Geçmişi yeniden yükle
      loadScanHistory();
      
    } catch (error) {
      clearInterval(progressInterval);
      setScanResults({
        error: true,
        message: 'Tarama sırasında bir hata oluştu. Backend bağlantısını kontrol edin.'
      });
    }
    
    setScanning(false);
  };

  const getSeverityColor = (severity) => {
    switch(severity) {
      case 'critical': return '#dc3545';
      case 'high': return '#fd7e14';
      case 'medium': return '#ffc107';
      case 'low': return '#28a745';
      default: return '#6c757d';
    }
  };

  const getSeverityBadge = (severity) => {
    return (
      <span style={{
        padding: '4px 12px',
        borderRadius: '12px',
        fontSize: '11px',
        fontWeight: '600',
        textTransform: 'uppercase',
        backgroundColor: getSeverityColor(severity) + '33',
        color: getSeverityColor(severity),
        border: `1px solid ${getSeverityColor(severity)}`
      }}>
        {severity}
      </span>
    );
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f1419 0%, #1a1f2e 100%)',
      color: '#e4e6eb',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        background: '#1a1f2e',
        borderBottom: '1px solid #2d3748',
        padding: '16px 32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: '20px'
          }}>
            F
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '700' }}>FusTool</h1>
            <p style={{ margin: 0, fontSize: '12px', color: '#8b92a7' }}>Professional Security Scanner</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <span style={{ fontSize: '14px', color: '#8b92a7' }}>v1.0.0</span>
        </div>
      </div>

      <div style={{ display: 'flex', height: 'calc(100vh - 73px)' }}>
        {/* Sidebar */}
        <div style={{
          width: '280px',
          background: '#1a1f2e',
          borderRight: '1px solid #2d3748',
          padding: '24px 16px',
          overflowY: 'auto'
        }}>
          <h3 style={{ fontSize: '14px', color: '#8b92a7', textTransform: 'uppercase', marginBottom: '16px', fontWeight: '600' }}>
            Tarama Geçmişi
          </h3>
          {scanHistory.length === 0 ? (
            <p style={{ fontSize: '13px', color: '#6c757d', fontStyle: 'italic' }}>Henüz tarama yapılmadı</p>
          ) : (
            scanHistory.map(scan => (
              <div key={scan.id} style={{
                background: '#252b3b',
                padding: '12px',
                borderRadius: '8px',
                marginBottom: '8px',
                cursor: 'pointer',
                border: '1px solid #2d3748',
                transition: 'all 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = '#667eea'}
              onMouseLeave={e => e.currentTarget.style.borderColor = '#2d3748'}
              onClick={() => loadHistoryScan(scan.id)}
              >
                <div style={{ fontSize: '13px', fontWeight: '600', marginBottom: '4px', color: '#e4e6eb' }}>
                  {scan.target}
                </div>
                <div style={{ fontSize: '11px', color: '#8b92a7', marginBottom: '6px' }}>
                  {scan.timestamp}
                </div>
                <div style={{ fontSize: '11px' }}>
                  <span style={{ color: scan.vulnerabilities > 0 ? '#dc3545' : '#28a745' }}>
                    {scan.vulnerabilities} Zafiyet
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Main Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '32px' }}>
          {/* Scan Configuration */}
          <div style={{
            background: '#1a1f2e',
            borderRadius: '12px',
            padding: '24px',
            marginBottom: '24px',
            border: '1px solid #2d3748',
            boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
          }}>
            <h2 style={{ margin: '0 0 20px 0', fontSize: '18px', fontWeight: '600' }}>Yeni Tarama</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '500', color: '#8b92a7' }}>
                  Hedef (IP veya Domain)
                </label>
                <input
                  type="text"
                  value={target}
                  onChange={e => setTarget(e.target.value)}
                  placeholder="örn. 192.168.1.1 veya example.com"
                  disabled={scanning}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    border: '1px solid #2d3748',
                    background: '#252b3b',
                    color: '#e4e6eb',
                    fontSize: '14px',
                    outline: 'none',
                    transition: 'border-color 0.2s'
                  }}
                  onFocus={e => e.target.style.borderColor = '#667eea'}
                  onBlur={e => e.target.style.borderColor = '#2d3748'}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '500', color: '#8b92a7' }}>
                  Tarama Tipi
                </label>
                <select
                  value={scanType}
                  onChange={e => setScanType(e.target.value)}
                  disabled={scanning}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    border: '1px solid #2d3748',
                    background: '#252b3b',
                    color: '#e4e6eb',
                    fontSize: '14px',
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <option value="quick">Hızlı Tarama</option>
                  <option value="full">Tam Tarama</option>
                  <option value="deep">Derin Tarama</option>
                </select>
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '500', color: '#8b92a7' }}>
                  Port Aralığı
                </label>
                <input
                  type="text"
                  value={portRange}
                  onChange={e => setPortRange(e.target.value)}
                  placeholder="1-65535"
                  disabled={scanning}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    border: '1px solid #2d3748',
                    background: '#252b3b',
                    color: '#e4e6eb',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            <button
              onClick={handleScan}
              disabled={!target || scanning}
              style={{
                padding: '14px 32px',
                borderRadius: '8px',
                border: 'none',
                background: scanning ? '#4a5568' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: '#fff',
                fontWeight: '600',
                fontSize: '15px',
                cursor: scanning ? 'not-allowed' : 'pointer',
                transition: 'all 0.3s',
                boxShadow: scanning ? 'none' : '0 4px 12px rgba(102, 126, 234, 0.4)',
                width: '200px'
              }}
              onMouseEnter={e => !scanning && (e.target.style.transform = 'translateY(-2px)')}
              onMouseLeave={e => e.target.style.transform = 'translateY(0)'}
            >
              {scanning ? '⏳ Taranıyor...' : '🚀 Taramayı Başlat'}
            </button>

            {scanning && (
              <div style={{ marginTop: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '13px', color: '#8b92a7' }}>Tarama İlerlemesi</span>
                  <span style={{ fontSize: '13px', fontWeight: '600', color: '#667eea' }}>{Math.round(scanProgress)}%</span>
                </div>
                <div style={{
                  width: '100%',
                  height: '8px',
                  background: '#252b3b',
                  borderRadius: '4px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${scanProgress}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
                    transition: 'width 0.3s ease'
                  }} />
                </div>
              </div>
            )}
          </div>

          {/* Results */}
          {scanResults && !scanResults.error && (
            <>
              {/* Summary Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
                <div style={{
                  background: '#1a1f2e',
                  borderRadius: '12px',
                  padding: '20px',
                  border: '1px solid #2d3748',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                }}>
                  <div style={{ fontSize: '13px', color: '#8b92a7', marginBottom: '8px' }}>Açık Portlar</div>
                  <div style={{ fontSize: '32px', fontWeight: '700', color: '#667eea' }}>{scanResults.summary.openPorts}</div>
                </div>
                
                <div style={{
                  background: '#1a1f2e',
                  borderRadius: '12px',
                  padding: '20px',
                  border: '1px solid #2d3748',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                }}>
                  <div style={{ fontSize: '13px', color: '#8b92a7', marginBottom: '8px' }}>Toplam Zafiyet</div>
                  <div style={{ fontSize: '32px', fontWeight: '700', color: '#dc3545' }}>{scanResults.summary.vulnerabilities}</div>
                </div>
                
                <div style={{
                  background: '#1a1f2e',
                  borderRadius: '12px',
                  padding: '20px',
                  border: '1px solid #2d3748',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                }}>
                  <div style={{ fontSize: '13px', color: '#8b92a7', marginBottom: '8px' }}>Kritik Seviye</div>
                  <div style={{ fontSize: '32px', fontWeight: '700', color: '#dc3545' }}>{scanResults.summary.criticalVulns}</div>
                </div>
                
                <div style={{
                  background: '#1a1f2e',
                  borderRadius: '12px',
                  padding: '20px',
                  border: '1px solid #2d3748',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                }}>
                  <div style={{ fontSize: '13px', color: '#8b92a7', marginBottom: '8px' }}>Yüksek Seviye</div>
                  <div style={{ fontSize: '32px', fontWeight: '700', color: '#fd7e14' }}>{scanResults.summary.highVulns}</div>
                </div>
              </div>

              {/* Tabs */}
              <div style={{
                background: '#1a1f2e',
                borderRadius: '12px',
                border: '1px solid #2d3748',
                boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                overflow: 'hidden'
              }}>
                <div style={{
                  display: 'flex',
                  borderBottom: '1px solid #2d3748',
                  background: '#252b3b'
                }}>
                  {['overview', 'ports', 'vulnerabilities'].map(tab => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      style={{
                        padding: '16px 24px',
                        border: 'none',
                        background: activeTab === tab ? '#1a1f2e' : 'transparent',
                        color: activeTab === tab ? '#667eea' : '#8b92a7',
                        fontWeight: '600',
                        fontSize: '14px',
                        cursor: 'pointer',
                        borderBottom: activeTab === tab ? '2px solid #667eea' : '2px solid transparent',
                        transition: 'all 0.2s'
                      }}
                    >
                      {tab === 'overview' && '📊 Genel Bakış'}
                      {tab === 'ports' && '🔌 Açık Portlar'}
                      {tab === 'vulnerabilities' && '🛡️ Zafiyetler'}
                    </button>
                  ))}
                </div>

                <div style={{ padding: '24px' }}>
                  {activeTab === 'overview' && (
                    <div>
                      <h3 style={{ marginTop: 0, fontSize: '16px', marginBottom: '16px' }}>Tarama Özeti</h3>
                      <div style={{ fontSize: '14px', lineHeight: '1.8', color: '#b8bcc8' }}>
                        <p><strong>Hedef:</strong> {scanResults.target}</p>
                        <p><strong>Tarama Zamanı:</strong> {scanResults.timestamp}</p>
                        <p><strong>Tarama Tipi:</strong> {scanType === 'full' ? 'Tam Tarama' : scanType === 'quick' ? 'Hızlı Tarama' : 'Derin Tarama'}</p>
                        <p><strong>Port Aralığı:</strong> {portRange}</p>
                        <p><strong>Taranan Port Sayısı:</strong> {scanResults.summary.totalPorts}</p>
                        <p><strong>Açık Port Sayısı:</strong> {scanResults.summary.openPorts}</p>
                        <p><strong>Tespit Edilen Zafiyet:</strong> {scanResults.summary.vulnerabilities}</p>
                      </div>
                    </div>
                  )}

                  {activeTab === 'ports' && (
                    <div>
                      <h3 style={{ marginTop: 0, fontSize: '16px', marginBottom: '16px' }}>Açık Portlar ve Servisler</h3>
                      <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                          <thead>
                            <tr style={{ borderBottom: '2px solid #2d3748' }}>
                              <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', color: '#8b92a7', fontWeight: '600' }}>Port</th>
                              <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', color: '#8b92a7', fontWeight: '600' }}>Servis</th>
                              <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', color: '#8b92a7', fontWeight: '600' }}>Versiyon</th>
                              <th style={{ padding: '12px', textAlign: 'left', fontSize: '13px', color: '#8b92a7', fontWeight: '600' }}>Durum</th>
                            </tr>
                          </thead>
                          <tbody>
                            {scanResults.openPorts.map((port, idx) => (
                              <tr key={idx} style={{ borderBottom: '1px solid #2d3748' }}>
                                <td style={{ padding: '12px', fontSize: '14px', color: '#e4e6eb', fontWeight: '600' }}>{port.port}</td>
                                <td style={{ padding: '12px', fontSize: '14px', color: '#b8bcc8' }}>{port.service}</td>
                                <td style={{ padding: '12px', fontSize: '14px', color: '#b8bcc8' }}>{port.version}</td>
                                <td style={{ padding: '12px' }}>
                                  <span style={{
                                    padding: '4px 12px',
                                    borderRadius: '12px',
                                    fontSize: '11px',
                                    fontWeight: '600',
                                    backgroundColor: '#28a74533',
                                    color: '#28a745',
                                    border: '1px solid #28a745'
                                  }}>
                                    {port.state.toUpperCase()}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {activeTab === 'vulnerabilities' && (
                    <div>
                      <h3 style={{ marginTop: 0, fontSize: '16px', marginBottom: '16px' }}>Tespit Edilen Zafiyetler</h3>
                      {scanResults.vulnerabilities.map((vuln, idx) => (
                        <div key={idx} style={{
                          background: '#252b3b',
                          borderRadius: '8px',
                          padding: '20px',
                          marginBottom: '16px',
                          border: `1px solid ${getSeverityColor(vuln.severity)}33`
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                            <div>
                              <h4 style={{ margin: '0 0 8px 0', fontSize: '15px', color: '#e4e6eb' }}>{vuln.title}</h4>
                              <div style={{ fontSize: '12px', color: '#8b92a7' }}>
                                <span style={{ marginRight: '16px' }}>📌 {vuln.id}</span>
                                <span style={{ marginRight: '16px' }}>🔌 Port: {vuln.port}</span>
                                <span>⚙️ {vuln.service}</span>
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                              {getSeverityBadge(vuln.severity)}
                              <span style={{
                                padding: '4px 12px',
                                borderRadius: '12px',
                                fontSize: '11px',
                                fontWeight: '600',
                                backgroundColor: '#667eea33',
                                color: '#667eea',
                                border: '1px solid #667eea'
                              }}>
                                CVSS: {vuln.cvss}
                              </span>
                            </div>
                          </div>
                          <p style={{ margin: '12px 0', fontSize: '13px', lineHeight: '1.6', color: '#b8bcc8' }}>
                            {vuln.description}
                          </p>
                          {vuln.links && (
                            <div style={{ marginTop: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                              <a 
                                href={vuln.links.nvd} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                style={{
                                  padding: '6px 12px',
                                  borderRadius: '6px',
                                  fontSize: '11px',
                                  fontWeight: '600',
                                  backgroundColor: '#667eea22',
                                  color: '#667eea',
                                  border: '1px solid #667eea',
                                  textDecoration: 'none',
                                  transition: 'all 0.2s'
                                }}
                                onMouseEnter={e => {
                                  e.target.style.backgroundColor = '#667eea';
                                  e.target.style.color = '#fff';
                                }}
                                onMouseLeave={e => {
                                  e.target.style.backgroundColor = '#667eea22';
                                  e.target.style.color = '#667eea';
                                }}
                              >
                                🔗 NVD
                              </a>
                              <a 
                                href={vuln.links.exploitdb} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                style={{
                                  padding: '6px 12px',
                                  borderRadius: '6px',
                                  fontSize: '11px',
                                  fontWeight: '600',
                                  backgroundColor: '#dc354522',
                                  color: '#dc3545',
                                  border: '1px solid #dc3545',
                                  textDecoration: 'none',
                                  transition: 'all 0.2s'
                                }}
                                onMouseEnter={e => {
                                  e.target.style.backgroundColor = '#dc3545';
                                  e.target.style.color = '#fff';
                                }}
                                onMouseLeave={e => {
                                  e.target.style.backgroundColor = '#dc354522';
                                  e.target.style.color = '#dc3545';
                                }}
                              >
                                💣 Exploit-DB
                              </a>
                              <a 
                                href={vuln.links.cvedetails} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                style={{
                                  padding: '6px 12px',
                                  borderRadius: '6px',
                                  fontSize: '11px',
                                  fontWeight: '600',
                                  backgroundColor: '#28a74522',
                                  color: '#28a745',
                                  border: '1px solid #28a745',
                                  textDecoration: 'none',
                                  transition: 'all 0.2s'
                                }}
                                onMouseEnter={e => {
                                  e.target.style.backgroundColor = '#28a745';
                                  e.target.style.color = '#fff';
                                }}
                                onMouseLeave={e => {
                                  e.target.style.backgroundColor = '#28a74522';
                                  e.target.style.color = '#28a745';
                                }}
                              >
                                📊 CVE Details
                              </a>
                              {vuln.links.references && vuln.links.references.length > 0 && vuln.links.references.map((ref, refIdx) => (
                                <a 
                                  key={refIdx}
                                  href={ref} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  style={{
                                    padding: '6px 12px',
                                    borderRadius: '6px',
                                    fontSize: '11px',
                                    fontWeight: '600',
                                    backgroundColor: '#8b92a722',
                                    color: '#8b92a7',
                                    border: '1px solid #8b92a7',
                                    textDecoration: 'none',
                                    transition: 'all 0.2s'
                                  }}
                                  onMouseEnter={e => {
                                    e.target.style.backgroundColor = '#8b92a7';
                                    e.target.style.color = '#fff';
                                  }}
                                  onMouseLeave={e => {
                                    e.target.style.backgroundColor = '#8b92a722';
                                    e.target.style.color = '#8b92a7';
                                  }}
                                >
                                  🔗 Ref {refIdx + 1}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {scanResults && scanResults.error && (
            <div style={{
              background: '#1a1f2e',
              borderRadius: '12px',
              padding: '24px',
              border: '1px solid #dc3545',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</div>
              <h3 style={{ color: '#dc3545', marginBottom: '8px' }}>Hata</h3>
              <p style={{ color: '#b8bcc8' }}>{scanResults.message}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
