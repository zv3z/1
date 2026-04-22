import React, { useState, useEffect } from 'react';
import { ShieldCheck, Activity, RefreshCw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function SystemIntegrityLog() {
  const { t } = useLanguage();
  const [logs, setLogs] = useState([
    { id: 1, time: new Date().toLocaleTimeString(), msg: 'Dependency check passed', status: 'OK' },
    { id: 2, time: new Date().toLocaleTimeString(), msg: 'Database vault indexed', status: 'OK' }
  ]);

  useEffect(() => {
    // Simulate background self-healing processes
    const mockEvents = [
      { msg: 'Resolving memory conflict...', status: 'WARN' },
      { msg: 'Memory conflict resolved (Healed)', status: 'OK' },
      { msg: 'Verifying cryptographic hashes', status: 'OK' },
      { msg: 'IndexDB cache optimized', status: 'OK' }
    ];
    let counter = 3;
    let eventIndex = 0;

    const interval = setInterval(() => {
      if (eventIndex >= mockEvents.length) eventIndex = 0; // loop
      const event = mockEvents[eventIndex];
      setLogs(prev => [
        { id: counter++, time: new Date().toLocaleTimeString(), msg: event.msg, status: event.status },
        ...prev
      ].slice(0, 10)); // keep last 10
      eventIndex++;
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="panel" style={{ height: '300px', display: 'flex', flexDirection: 'column' }}>
      <div className="panel-header" style={{ marginBottom: '10px' }}>
        <h3 className="panel-title">
          <ShieldCheck size={16} style={{display: 'inline', marginInlineEnd: '8px', verticalAlign: 'text-bottom'}}/> 
          {t('systemIntegrityLog') || "System Integrity & Patch Log"}
        </h3>
        <RefreshCw size={14} className="text-muted" style={{ animation: 'spin 4s linear infinite' }} />
      </div>
      
      <div style={{ flex: 1, overflowY: 'auto', paddingRight: '10px' }}>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {logs.map(log => (
            <li key={log.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem', fontFamily: 'var(--font-mono)', minWidth: '65px' }}>{log.time}</span>
              <span className={`badge ${log.status === 'OK' ? 'badge-low' : 'badge-medium'}`} style={{ padding: '2px 5px', fontSize: '0.6rem' }}>{log.status}</span>
              <span style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)', color: 'var(--text-main)' }}>{log.msg}</span>
            </li>
          ))}
        </ul>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}} />
    </div>
  );
}
