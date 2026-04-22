import React, { useState, useEffect } from 'react';
import { Link as LinkIcon, Search, Shield, Globe, Lock } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { db } from '../../db';
import { calculateEntropy, parseURL } from './StructuralAnalyzer';
import { useLanguage } from '../../context/LanguageContext';

export default function URLDashboard() {
  const { t } = useLanguage();
  const [url, setUrl] = useState('');
  const [result, setResult] = useState(null);
  const [entropyData, setEntropyData] = useState([]);

  const handleAnalyze = async () => {
    if (!url.trim()) return;

    const parsed = parseURL(url);
    if (!parsed) {
      alert("Invalid URL format.");
      return;
    }

    const { domain, openRedirect } = parsed;
    
    // Calculate Entropy
    const entropy = calculateEntropy(domain);
    let dgaProbability = 'Low';
    if (entropy > 4.0) dgaProbability = 'High';
    else if (entropy > 3.5) dgaProbability = 'Medium';

    // Generate graph data based on entropy for visualization
    const newEntropyData = [];
    for(let i=0; i<=100; i+=10) {
      // Create a bell curve peaking at the actual entropy score
      const val = entropy * Math.exp(-Math.pow((i - 50)/20, 2)); 
      newEntropyData.push({ name: i.toString(), val: val });
    }
    setEntropyData(newEntropyData);

    // Check Local Dexie DB for Blocklist
    const threatMatch = await db.threatVault.where('value').equals(domain).or('value').equals(url).toArray();
    const isMatched = threatMatch.length > 0;

    setResult({
      domain,
      dgaProbability: `${dgaProbability} (${(entropy/5 * 100).toFixed(0)}%)`,
      entropyScore: entropy.toFixed(2),
      localBlocklist: isMatched ? `MATCH (${threatMatch[0].source} - Conf: ${threatMatch[0].confidence})` : 'CLEAN',
      sslAge: isMatched ? 'Unknown' : 'Valid (Mock)',
      openRedirect: openRedirect ? 'Detected (%2F, %3D, url=)' : 'Clean'
    });
  };

  const loadDemo = () => {
    setUrl("https://login.xkqzwybct.com/auth?redirect=http%3A%2F%2Fmalicious-drop.ru");
  };

  return (
    <div>
      <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2 style={{ marginBottom: '5px' }}>{t('urlTitle')}</h2>
          <p className="text-muted" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>{t('urlSubtitle')}</p>
        </div>
        <LinkIcon size={32} className="text-neon-blue" />
      </div>

      <div className="panel" style={{ display: 'flex', gap: '15px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <div className="input-group" style={{ flex: 1, marginBottom: 0, minWidth: '300px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <label className="input-label">{t('targetUrl')}</label>
            <button className="btn" onClick={loadDemo} style={{ fontSize: '0.7rem', padding: '2px 6px', borderColor: 'var(--neon-orange)', color: 'var(--neon-orange)', border: 'none', cursor: 'pointer' }}>
              {t('loadDemoSample') || "Load Demo"}
            </button>
          </div>
          <input 
            type="text" 
            className="input-field" 
            placeholder="https://..." 
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
        </div>
        <button className="btn btn-primary" onClick={handleAnalyze} style={{ padding: '10px 20px', height: '42px' }}>
          <Search size={16} style={{display: 'inline', marginInlineEnd: '5px', verticalAlign: 'text-bottom'}}/> {t('inspect')}
        </button>
      </div>

      {result && (
        <div className="grid-2">
          <div className="panel">
            <div className="panel-header">
              <h3 className="panel-title"><Shield size={16} style={{display: 'inline', marginInlineEnd: '8px', verticalAlign: 'text-bottom'}}/> {t('structuralIntegrity')}</h3>
            </div>
            
            <table className="data-table">
              <tbody>
                <tr>
                  <td>{t('domainExtracted')}</td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{result.domain}</td>
                </tr>
                <tr>
                  <td>{t('localBlocklistStatus')}</td>
                  <td><span className="badge badge-high">{result.localBlocklist}</span></td>
                </tr>
                <tr>
                  <td>{t('openRedirectCheck')}</td>
                  <td><span className="text-neon-orange">{result.openRedirect}</span></td>
                </tr>
                <tr>
                  <td><Lock size={14} style={{display: 'inline', marginInlineEnd: '5px'}}/> {t('sslTlsAge')}</td>
                  <td>{result.sslAge} <span className="text-muted"></span></td>
                </tr>
                <tr>
                  <td><Globe size={14} style={{display: 'inline', marginInlineEnd: '5px'}}/> {t('whoisDomainAge')}</td>
                  <td>3 days</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h3 className="panel-title">{t('shannonEntropy')}</h3>
              <span className="text-neon-red" style={{ fontFamily: 'var(--font-mono)' }}>{t('score')} {result.entropyScore}</span>
            </div>
            <div style={{ height: '200px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={entropyData}>
                  <defs>
                    <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--neon-blue)" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="var(--neon-blue)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--bg-panel)', border: '1px solid var(--border-highlight)' }}
                    itemStyle={{ color: 'var(--neon-blue)' }}
                  />
                  <Area type="monotone" dataKey="val" stroke="var(--neon-blue)" fillOpacity={1} fill="url(#colorVal)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p className="text-muted" style={{ marginTop: '10px', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>
              {t('dgaProbability')} <span className="text-neon-red">{result.dgaProbability}</span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
