
import React, { useState } from 'react';

function App() {
  const [target, setTarget] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleScan = async () => {
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      // Backend ile bağlantı örneği
      const response = await fetch(`http://localhost:8000/scan?target=${encodeURIComponent(target)}`);
      const data = await response.json();
      setResult(data);
    } catch (error) {
      setError("Bağlantı hatası");
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#181a20',
      color: '#f1f1f1',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'Segoe UI, Arial, sans-serif'
    }}>
      <h1 style={{marginBottom: 10}}>FusTool - Güvenlik Aracı</h1>
      <div style={{
        background: '#23272f',
        padding: 32,
        borderRadius: 12,
        boxShadow: '0 2px 16px #0006',
        minWidth: 320,
        maxWidth: 400
      }}>
        <label htmlFor="target" style={{display: 'block', marginBottom: 8, fontWeight: 500}}>Site veya IP adresi:</label>
        <input
          id="target"
          type="text"
          value={target}
          onChange={e => setTarget(e.target.value)}
          placeholder="örn. example.com veya 192.168.1.1"
          style={{
            width: '100%',
            padding: '10px',
            borderRadius: 6,
            border: '1px solid #444',
            background: '#181a20',
            color: '#f1f1f1',
            marginBottom: 16,
            fontSize: 16
          }}
        />
        <button
          onClick={handleScan}
          disabled={!target || loading}
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: 6,
            border: 'none',
            background: loading ? '#444' : '#0078d4',
            color: '#fff',
            fontWeight: 600,
            fontSize: 16,
            cursor: loading ? 'not-allowed' : 'pointer',
            marginBottom: 8
          }}
        >
          {loading ? 'Taranıyor...' : 'Taramayı Başlat'}
        </button>
        {error && (
          <div style={{marginTop: 16, background: '#4b1a1a', padding: 12, borderRadius: 6}}>
            <strong>Hata:</strong> {error}
          </div>
        )}
        {result && (
          <div style={{marginTop: 16, background: '#181a20', padding: 12, borderRadius: 6}}>
            <div style={{marginBottom: 8}}>
              <strong>Durum:</strong> {result.status}<br />
              <strong>Hedef:</strong> {result.target}<br />
              <strong>Zaman:</strong> {result.timestamp}
            </div>
            {result.waf && (
              <div style={{marginBottom: 8}}>
                <strong>WAF:</strong> {result.waf.detected ? `Tespit edildi (${result.waf.vendor || 'bilinmiyor'})` : 'Tespit edilmedi'}
              </div>
            )}
            {result.summary && (
              <div style={{marginBottom: 8}}>
                <strong>Özet:</strong>
                <ul>
                  <li>Toplam Port: {result.summary.total_ports}</li>
                  <li>Açık Port: {result.summary.open_ports}</li>
                  <li>Kapalı Port: {result.summary.closed_ports}</li>
                  <li>Zafiyet Sayısı: {result.summary.vulnerabilities}</li>
                  <li>Critical: {result.summary.critical_vulns}, High: {result.summary.high_vulns}, Medium: {result.summary.medium_vulns}, Low: {result.summary.low_vulns}</li>
                </ul>
              </div>
            )}
            {result.open_ports && result.open_ports.length > 0 && (
              <div style={{marginBottom: 8}}>
                <strong>Açık Portlar:</strong>
                <ul>
                  {result.open_ports.map((p, i) => (
                    <li key={i}>#{p.port} - {p.service} - {p.version || 'Unknown'}</li>
                  ))}
                </ul>
              </div>
            )}
            {result.vulnerabilities && result.vulnerabilities.length > 0 && (
              <div>
                <strong>Zafiyetler:</strong>
                <ul>
                  {result.vulnerabilities.map((v, i) => (
                    <li key={i}>
                      {v.id} [{(v.severity || '').toUpperCase()}] {v.cvss ? `(CVSS: ${v.cvss})` : ''} - {v.title}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
