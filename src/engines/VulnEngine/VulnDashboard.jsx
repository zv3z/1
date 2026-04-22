import React, { useState } from 'react';
import { Activity, ShieldAlert, Crosshair, Terminal, Zap } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function VulnDashboard() {
  const { t } = useLanguage();
  const [targetUrl, setTargetUrl] = useState('');
  const [results, setResults] = useState(null);
  const [isScanning, setIsScanning] = useState(false);

  const handleScan = () => {
    if (!targetUrl.trim()) return;
    setIsScanning(true);
    setResults(null);

    // Simulate network delay
    setTimeout(() => {
      // Heuristic Scanner Logic
      let xssFound = false;
      let sqliFound = false;
      const lowerUrl = targetUrl.toLowerCase();
      
      if (lowerUrl.includes('<script>') || lowerUrl.includes('onload=') || lowerUrl.includes('alert(')) {
        xssFound = true;
      }
      if (lowerUrl.includes('1=1') || lowerUrl.includes('union select') || lowerUrl.includes('drop table')) {
        sqliFound = true;
      }

      // Simulated Port Scan Results based on domain string hash or random seed
      const mockPorts = [
        { port: 80, state: 'open', service: 'http', risk: 'Low' },
        { port: 443, state: 'open', service: 'https', risk: 'Low' },
        { port: 21, state: lowerUrl.length % 2 === 0 ? 'open' : 'closed', service: 'ftp', risk: 'High' },
        { port: 3389, state: lowerUrl.includes('admin') ? 'open' : 'closed', service: 'rdp', risk: 'Critical' },
      ];

      setResults({
        xss: xssFound,
        sqli: sqliFound,
        ports: mockPorts.filter(p => p.state === 'open')
      });
      setIsScanning(false);
    }, 1500);
  };

  const loadDemo = () => {
    setTargetUrl('http://testsite.com/login.php?user=admin\' OR 1=1--&redirect=<script>alert("XSS")</script>');
  };

  return (
    <div>
      <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2 style={{ marginBottom: '5px' }}>{t('vulnTitle') || "Engine D: Vulnerability & Port Scanner"}</h2>
          <p className="text-muted" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>{t('vulnSubtitle') || "Heuristic XSS/SQLi Analysis • Simulated Port Mapper"}</p>
        </div>
        <Crosshair size={32} className="text-neon-red" />
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 className="panel-title"><Terminal size={16} style={{display: 'inline', marginInlineEnd: '8px', verticalAlign: 'text-bottom'}}/> {t('scannerInput') || "Active Scanner Setup"}</h3>
            <button className="btn" onClick={loadDemo} style={{ fontSize: '0.7rem', padding: '4px 8px', borderColor: 'var(--neon-orange)', color: 'var(--neon-orange)' }}>
              <Zap size={12} style={{ display: 'inline', marginInlineEnd: '5px' }} /> {t('loadDemoSample') || "Load Demo"}
            </button>
          </div>
          
          <div className="input-group">
            <label className="input-label">{t('targetEndpoint') || "Target Endpoint / Parameter String"}</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="http://example.com/page?id=1" 
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={handleScan} disabled={isScanning} style={{ width: '100%' }}>
            {isScanning ? (t('scanning') || "Scanning...") : (t('initiateScan') || "Initiate Vulnerability Scan")}
          </button>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title"><Activity size={16} style={{display: 'inline', marginInlineEnd: '8px', verticalAlign: 'text-bottom'}}/> {t('scanResults') || "Scan Results"}</h3>
          </div>
          
          {!results && !isScanning && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '200px', color: 'var(--text-muted)' }}>
              <p style={{ fontFamily: 'var(--font-mono)' }}>{t('awaitingScan') || "Awaiting target input..."}</p>
            </div>
          )}

          {isScanning && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '200px', color: 'var(--neon-blue)' }}>
              <p style={{ fontFamily: 'var(--font-mono)' }}>{t('processingScan') || "Running heuristic and port analysis..."}</p>
            </div>
          )}

          {results && (
            <div>
              <h4 style={{ marginBottom: '10px', color: 'var(--neon-blue)' }}>{t('payloadHeuristics') || "Payload Heuristics"}</h4>
              <table className="data-table" style={{ marginBottom: '20px' }}>
                <tbody>
                  <tr>
                    <td>XSS (Cross-Site Scripting)</td>
                    <td>{results.xss ? <span className="badge badge-high">Detected</span> : <span className="badge badge-low">Clean</span>}</td>
                  </tr>
                  <tr>
                    <td>SQLi (SQL Injection)</td>
                    <td>{results.sqli ? <span className="badge badge-high">Detected</span> : <span className="badge badge-low">Clean</span>}</td>
                  </tr>
                </tbody>
              </table>

              <h4 style={{ marginBottom: '10px', color: 'var(--neon-blue)' }}>{t('openPorts') || "Open Ports (Simulated)"}</h4>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Port</th>
                    <th>Service</th>
                    <th>Risk Profile</th>
                  </tr>
                </thead>
                <tbody>
                  {results.ports.length === 0 ? (
                    <tr><td colSpan="3" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No open ports detected.</td></tr>
                  ) : (
                    results.ports.map(p => (
                      <tr key={p.port}>
                        <td style={{ fontFamily: 'var(--font-mono)' }}>{p.port}</td>
                        <td>{p.service.toUpperCase()}</td>
                        <td><span className={`badge badge-${p.risk.toLowerCase()}`}>{p.risk}</span></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
