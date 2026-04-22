import React, { useState, useRef } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, addCase } from '../../db';
import { FolderOpen, Plus, FileDown, Clock, ShieldCheck } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { useLanguage } from '../../context/LanguageContext';

export default function CaseDashboard() {
  const { t } = useLanguage();
  const cases = useLiveQuery(() => db.cases.toArray(), []);
  const [title, setTitle] = useState('');
  const [severity, setSeverity] = useState('Medium');
  
  const reportRef = useRef(null);

  const handleAddCase = async (e) => {
    e.preventDefault();
    if (title.trim() === '') return;
    await addCase(title, severity);
    setTitle('');
  };

  const handleExportPDF = async () => {
    const element = reportRef.current;
    if (!element) return;
    
    try {
      const canvas = await html2canvas(element, { scale: 2, backgroundColor: '#050505' });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`DFAS_Forensic_Report_${new Date().getTime()}.pdf`);
    } catch (err) {
      console.error("PDF Generation failed", err);
    }
  };

  return (
    <div>
      <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ marginBottom: '5px' }}>{t('caseManagementTitle')}</h2>
          <p className="text-muted" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>{t('caseManagementSubtitle')}</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn btn-primary" onClick={handleExportPDF}>
            <FileDown size={16} style={{display: 'inline', marginInlineEnd: '5px', verticalAlign: 'text-bottom'}}/> {t('exportIsoPdf')}
          </button>
        </div>
      </div>

      <div className="grid-3">
        <div className="panel" style={{ gridColumn: 'span 1' }}>
          <div className="panel-header">
            <h3 className="panel-title"><Plus size={16} style={{display: 'inline', marginInlineEnd: '8px', verticalAlign: 'text-bottom'}}/> {t('newInvestigation')}</h3>
          </div>
          <form onSubmit={handleAddCase}>
            <div className="input-group">
              <label className="input-label">{t('caseTitleIdentifier')}</label>
              <input type="text" className="input-field" value={title} onChange={e => setTitle(e.target.value)} required placeholder="e.g., INC-2024-001" />
            </div>
            <div className="input-group">
              <label className="input-label">{t('initialSeverity')}</label>
              <select className="input-field" value={severity} onChange={e => setSeverity(e.target.value)}>
                <option value="Low">{t('low')}</option>
                <option value="Medium">{t('medium')}</option>
                <option value="High">{t('high')}</option>
                <option value="Critical">{t('critical')}</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>{t('initializeCase')}</button>
          </form>

          <div style={{ marginTop: '30px' }}>
            <div className="panel-header">
              <h3 className="panel-title"><FolderOpen size={16} style={{display: 'inline', marginInlineEnd: '8px', verticalAlign: 'text-bottom'}}/> {t('openCases')}</h3>
            </div>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {cases?.map(c => (
                <li key={c.id} style={{ padding: '10px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>{c.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(c.createdAt).toLocaleDateString()}</div>
                  </div>
                  <span className={`badge badge-${c.severity.toLowerCase()}`}>{t(c.severity.toLowerCase())}</span>
                </li>
              ))}
              {cases?.length === 0 && <li className="text-muted" style={{ fontSize: '0.85rem' }}>{t('noActiveCases')}</li>}
            </ul>
          </div>
        </div>

        <div className="panel" style={{ gridColumn: 'span 2' }} ref={reportRef}>
          <div className="panel-header">
            <h3 className="panel-title"><ShieldCheck size={16} style={{display: 'inline', marginInlineEnd: '8px', verticalAlign: 'text-bottom'}}/> {t('forensicReportPreview')}</h3>
          </div>
          
          <div style={{ padding: '20px', border: '1px solid var(--border-highlight)', backgroundColor: '#0a0a0c', minHeight: '500px' }}>
            <div style={{ textAlign: 'center', marginBottom: '30px', borderBottom: '2px solid var(--neon-blue)', paddingBottom: '20px' }}>
              <h1 style={{ color: 'var(--text-main)', letterSpacing: '2px' }}>{t('digitalForensicsReport')}</h1>
              <p className="text-muted" style={{ fontFamily: 'var(--font-mono)' }}>{t('confidentialTlpRed')}</p>
              <p className="text-muted" style={{ fontFamily: 'var(--font-mono)', marginTop: '10px' }}>{t('generated')}: {new Date().toLocaleString()}</p>
            </div>

            <div style={{ marginBottom: '30px' }}>
              <h4 style={{ color: 'var(--neon-blue)', borderBottom: '1px solid var(--border-color)', paddingBottom: '5px', marginBottom: '10px' }}>{t('executiveSummary')}</h4>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', lineHeight: '1.6' }}>
                {t('executiveSummaryText')}
              </p>
            </div>

            <div style={{ marginBottom: '30px' }}>
              <h4 style={{ color: 'var(--neon-blue)', borderBottom: '1px solid var(--border-color)', paddingBottom: '5px', marginBottom: '10px' }}>{t('linkedArtifacts')}</h4>
              
              <div style={{ position: 'relative', paddingInlineStart: '20px', borderInlineStart: '2px solid var(--border-highlight)', marginInlineStart: '10px' }}>
                
                <div style={{ position: 'relative', marginBottom: '20px' }}>
                  <div style={{ position: 'absolute', insetInlineStart: '-26px', top: '0', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--neon-red)' }}></div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-muted)' }}><Clock size={12} style={{display:'inline'}}/> T-0: Phishing Email Received</div>
                  <div style={{ backgroundColor: 'rgba(255,0,60,0.05)', padding: '10px', border: '1px solid var(--border-color)', marginTop: '5px', borderRadius: '4px' }}>
                    <strong>Engine A Analysis:</strong> DMARC Failure. AraBERT detected 89% Scam Semantics.
                  </div>
                </div>

                <div style={{ position: 'relative', marginBottom: '20px' }}>
                  <div style={{ position: 'absolute', insetInlineStart: '-26px', top: '0', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--neon-orange)' }}></div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-muted)' }}><Clock size={12} style={{display:'inline'}}/> T+5m: URL Clicked</div>
                  <div style={{ backgroundColor: 'rgba(255,153,0,0.05)', padding: '10px', border: '1px solid var(--border-color)', marginTop: '5px', borderRadius: '4px' }}>
                    <strong>Engine B Analysis:</strong> Domain <span style={{color:'var(--neon-orange)'}}>scam-update-secure.com</span> identified in Local PhishTank DB. DGA Entropy Score: 4.8.
                  </div>
                </div>

                <div style={{ position: 'relative', marginBottom: '20px' }}>
                  <div style={{ position: 'absolute', insetInlineStart: '-26px', top: '0', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--neon-blue)' }}></div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-muted)' }}><Clock size={12} style={{display:'inline'}}/> T+10m: Payload Dropped</div>
                  <div style={{ backgroundColor: 'rgba(0,240,255,0.05)', padding: '10px', border: '1px solid var(--border-color)', marginTop: '5px', borderRadius: '4px' }}>
                    <strong>Engine C Analysis:</strong> Image attachment metadata stripped. ELA indicated clone forgery. SHA256: <code>e3b0c44298fc1c149afbf...</code>
                  </div>
                </div>

                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', insetInlineStart: '-26px', top: '0', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--neon-green)' }}></div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-muted)' }}><Clock size={12} style={{display:'inline'}}/> T+15m: Infrastructure Scanned</div>
                  <div style={{ backgroundColor: 'rgba(0,255,136,0.05)', padding: '10px', border: '1px solid var(--border-color)', marginTop: '5px', borderRadius: '4px' }}>
                    <strong>Engine D Analysis:</strong> Target endpoint vulnerability check positive. XSS payload identified. RDP Port 3389 exposed (Critical).
                  </div>
                </div>

              </div>
            </div>

            <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: '1px dashed var(--border-color)', textAlign: 'center' }}>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                <strong>Digital Signature (SHA-256):</strong> <span style={{ color: 'var(--neon-green)' }}>8a7b9c6f5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a</span><br/><br/>
                {t('chainOfCustody')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
