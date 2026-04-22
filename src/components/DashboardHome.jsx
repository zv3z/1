import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { Activity, ShieldAlert, Database, FolderOpen } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useLanguage } from '../context/LanguageContext';
import SystemIntegrityLog from './SystemIntegrityLog';

const dummyActivityData = [
  { name: '08:00', events: 12 },
  { name: '10:00', events: 45 },
  { name: '12:00', events: 20 },
  { name: '14:00', events: 80 },
  { name: '16:00', events: 35 },
  { name: '18:00', events: 50 },
  { name: '20:00', events: 15 },
];

export default function DashboardHome() {
  const { t } = useLanguage();
  const casesCount = useLiveQuery(() => db.cases.count(), []);
  const threatCount = useLiveQuery(() => db.threatVault.count(), []);
  const logsCount = useLiveQuery(() => db.analysisLogs.count(), []);

  return (
    <div>
      <h2 style={{ marginBottom: '5px' }}>{t('globalOverview')}</h2>
      <p className="text-muted" style={{ marginBottom: '30px', fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>
        {t('systemStatus')}: <span className="text-neon-green">{t('operational')}</span> | {t('localMode')}: <span className="text-neon-green">{t('enabled')}</span>
      </p>

      <div className="grid-4" style={{ marginBottom: '30px' }}>
        <div className="panel" style={{ borderTop: '3px solid var(--neon-blue)' }}>
          <div className="text-muted" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', textTransform: 'uppercase' }}>{t('activeCases')}</div>
          <div style={{ fontSize: '2.5rem', fontFamily: 'var(--font-mono)', color: 'var(--text-main)', marginTop: '10px' }}>
            {casesCount ?? 0}
          </div>
        </div>
        
        <div className="panel" style={{ borderTop: '3px solid var(--neon-red)' }}>
          <div className="text-muted" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', textTransform: 'uppercase' }}>{t('threatIntelDb')}</div>
          <div style={{ fontSize: '2.5rem', fontFamily: 'var(--font-mono)', color: 'var(--text-main)', marginTop: '10px' }}>
            {threatCount ?? 0}
          </div>
        </div>

        <div className="panel" style={{ borderTop: '3px solid var(--neon-orange)' }}>
          <div className="text-muted" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', textTransform: 'uppercase' }}>{t('analysisLogs')}</div>
          <div style={{ fontSize: '2.5rem', fontFamily: 'var(--font-mono)', color: 'var(--text-main)', marginTop: '10px' }}>
            {logsCount ?? 0}
          </div>
        </div>

        <div className="panel" style={{ borderTop: '3px solid var(--neon-green)' }}>
          <div className="text-muted" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', textTransform: 'uppercase' }}>{t('systemIntegrity')}</div>
          <div style={{ fontSize: '2.5rem', fontFamily: 'var(--font-mono)', color: 'var(--neon-green)', marginTop: '10px' }}>
            100%
          </div>
        </div>
      </div>

      <div className="grid-3" style={{ gridTemplateColumns: '1.5fr 1fr 1fr' }}>
        <div className="panel" style={{ height: '300px' }}>
          <div className="panel-header">
            <h3 className="panel-title">{t('systemActivityLocal')}</h3>
            <Activity size={18} className="text-muted" />
          </div>
          <div style={{ height: '220px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dummyActivityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-panel)', border: '1px solid var(--border-highlight)', borderRadius: '4px' }}
                  itemStyle={{ color: 'var(--neon-blue)', fontFamily: 'var(--font-mono)' }}
                  labelStyle={{ color: 'var(--text-main)', fontFamily: 'var(--font-mono)' }}
                />
                <Line type="monotone" dataKey="events" stroke="var(--neon-blue)" strokeWidth={2} dot={{ r: 4, fill: 'var(--bg-panel)' }} activeDot={{ r: 6, fill: 'var(--neon-blue)' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel" style={{ height: '300px' }}>
          <div className="panel-header">
            <h3 className="panel-title">{t('recentCases')}</h3>
            <FolderOpen size={18} className="text-muted" />
          </div>
          {casesCount === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '180px', color: 'var(--text-muted)' }}>
              <Database size={48} style={{ marginBottom: '15px', opacity: 0.5 }} />
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem', textAlign: 'center' }}>{t('noCasesCreated')}</p>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', marginTop: '5px', textAlign: 'center' }}>{t('headToCaseManagement')}</p>
            </div>
          ) : (
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
              <p className="text-muted">{t('tableDataAppear')}</p>
            </div>
          )}
        </div>

        <SystemIntegrityLog />
      </div>
    </div>
  );
}
