import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, addThreatIntel } from '../../db';
import { Database, Plus, Search, Trash2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function ThreatVault() {
  const { t } = useLanguage();
  const threats = useLiveQuery(() => db.threatVault.toArray(), []);

  const [type, setType] = useState('IP');
  const [value, setValue] = useState('');
  const [confidence, setConfidence] = useState('80');
  const [source, setSource] = useState('Manual Entry');

  const handleAdd = async (e) => {
    e.preventDefault();
    if (value.trim() === '') return;
    await addThreatIntel(type, value, parseInt(confidence), source);
    setValue('');
  };

  const handleDelete = async (id) => {
    await db.threatVault.delete(id);
  };

  return (
    <div>
      <div className="panel-header">
        <div>
          <h2 style={{ marginBottom: '5px' }}>{t('threatVaultTitle')}</h2>
          <p className="text-muted" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>{t('threatVaultSubtitle')}</p>
        </div>
        <Database size={32} className="text-neon-green" />
      </div>

      <div className="grid-3">
        <div className="panel" style={{ gridColumn: 'span 1' }}>
          <div className="panel-header">
            <h3 className="panel-title"><Plus size={16} style={{ display: 'inline', marginInlineEnd: '8px', verticalAlign: 'text-bottom' }} /> {t('injectIoc')}</h3>
          </div>
          <form onSubmit={handleAdd}>
            <div className="input-group">
              <label className="input-label">{t('iocType')}</label>
              <select className="input-field" value={type} onChange={e => setType(e.target.value)}>
                <option value="IP">IP Address</option>
                <option value="Domain">Domain</option>
                <option value="URL">URL</option>
                <option value="Hash">File Hash (SHA256)</option>
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">{t('value')}</label>
              <input type="text" className="input-field" value={value} onChange={e => setValue(e.target.value)} required />
            </div>
            <div className="input-group">
              <label className="input-label">{t('confidenceScore')}</label>
              <input type="number" className="input-field" min="0" max="100" value={confidence} onChange={e => setConfidence(e.target.value)} />
            </div>
            <div className="input-group">
              <label className="input-label">{t('source')}</label>
              <input type="text" className="input-field" value={source} onChange={e => setSource(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>{t('saveToVault')}</button>
          </form>
        </div>

        <div className="panel" style={{ gridColumn: 'span 2' }}>
          <div className="panel-header">
            <h3 className="panel-title"><Search size={16} style={{ display: 'inline', marginInlineEnd: '8px', verticalAlign: 'text-bottom' }} /> {t('localDatabaseRecords')}</h3>
          </div>

          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('type')}</th>
                  <th>{t('value')}</th>
                  <th>{t('confidence')}</th>
                  <th>{t('source')}</th>
                  <th>{t('action')}</th>
                </tr>
              </thead>
              <tbody>
                {threats?.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                      {t('noIocsFound')}
                    </td>
                  </tr>
                ) : (
                  threats?.map(t => (
                    <tr key={t.id}>
                      <td><span className="badge badge-medium">{t.type}</span></td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>{t.value}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span style={{ color: t.confidence > 80 ? 'var(--neon-red)' : 'var(--neon-orange)' }}>{t.confidence}</span>
                          <div style={{ height: '4px', width: '50px', backgroundColor: 'var(--border-highlight)' }}>
                            <div style={{ height: '100%', width: `${t.confidence}%`, backgroundColor: t.confidence > 80 ? 'var(--neon-red)' : 'var(--neon-orange)' }}></div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontSize: '0.75rem' }}>{t.source}</td>
                      <td>
                        <button className="btn btn-danger" onClick={() => handleDelete(t.id)} style={{ padding: '4px 8px' }}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
