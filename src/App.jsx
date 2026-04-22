import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { ShieldAlert, Link as LinkIcon, Image as ImageIcon, Database, FolderOpen, Activity, Globe, Crosshair } from 'lucide-react';
import { useLanguage } from './context/LanguageContext';

import DashboardHome from './components/DashboardHome';
import PhishingDashboard from './engines/PhishingEngine/PhishingDashboard';
import URLDashboard from './engines/URLEngine/URLDashboard';
import ImageDashboard from './engines/ImageEngine/ImageDashboard';
import VulnDashboard from './engines/VulnEngine/VulnDashboard';
import ThreatVault from './modules/ThreatVault/ThreatVault';
import CaseDashboard from './modules/CaseManagement/CaseDashboard';
import CyberAwareness from './components/CyberAwareness';

function App() {
  const { t, language, toggleLanguage } = useLanguage();

  return (
    <Router>
      <div className="container">
        {/* Sidebar Navigation */}
        <aside className="sidebar">
          <div className="sidebar-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h1 className="sidebar-title">{t('appTitle')}</h1>
              <span className="badge badge-high" style={{marginTop: '5px'}}>{t('secLevel')}</span>
            </div>
            <button className="btn" onClick={toggleLanguage} style={{ padding: '4px 8px', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.7rem' }}>
              <Globe size={14} style={{ margin: 0 }} /> {language.toUpperCase()}
            </button>
          </div>
          
          <nav>
            <div style={{ padding: '10px 20px', color: 'var(--text-muted)', fontSize: '0.75rem', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '1px' }}>{t('overview')}</div>
            <NavLink to="/" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
              <Activity size={18} /> {t('globalDashboard')}
            </NavLink>
            
            <div style={{ padding: '20px 20px 10px', color: 'var(--text-muted)', fontSize: '0.75rem', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '1px' }}>{t('forensicEngines')}</div>
            <NavLink to="/phishing" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
              <ShieldAlert size={18} /> {t('engineA')}
            </NavLink>
            <NavLink to="/url" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
              <LinkIcon size={18} /> {t('engineB')}
            </NavLink>
            <NavLink to="/image" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
              <ImageIcon size={18} /> {t('engineC')}
            </NavLink>
            <NavLink to="/vuln" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
              <Crosshair size={18} /> {t('engineD') || "Engine D: Vuln Scanner"}
            </NavLink>

            <div style={{ padding: '20px 20px 10px', color: 'var(--text-muted)', fontSize: '0.75rem', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '1px' }}>{t('structuralModules')}</div>
            <NavLink to="/threat-vault" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
              <Database size={18} /> {t('threatVault')}
            </NavLink>
            <NavLink to="/cases" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
              <FolderOpen size={18} /> {t('caseManagement')}
            </NavLink>
          </nav>

          <div style={{ marginTop: 'auto', padding: '20px', fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', textAlign: 'center' }}>
            {t('offlineFirstMode')}<br/>
            <span style={{color: 'var(--neon-green)'}}>● {t('active')}</span>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="main-content">
          <CyberAwareness />
          <Routes>
            <Route path="/" element={<DashboardHome />} />
            <Route path="/phishing" element={<PhishingDashboard />} />
            <Route path="/url" element={<URLDashboard />} />
            <Route path="/image" element={<ImageDashboard />} />
            <Route path="/vuln" element={<VulnDashboard />} />
            <Route path="/threat-vault" element={<ThreatVault />} />
            <Route path="/cases" element={<CaseDashboard />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
