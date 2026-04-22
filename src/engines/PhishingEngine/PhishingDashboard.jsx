import React, { useState } from 'react';
import { ShieldAlert, Mail, Terminal, FileText, CheckCircle, AlertTriangle } from 'lucide-react';
import { analyzeHeaders } from './EmailHeaderAnalyzer';
import { analyzeArabicText } from './ArabicNLPAnalyzer';
import { useLanguage } from '../../context/LanguageContext';

export default function PhishingDashboard() {
  const { t } = useLanguage();
  const [headerData, setHeaderData] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);

  const handleAnalyze = () => {
    if (!headerData.trim()) return;

    const headerAnalysis = analyzeHeaders(headerData);
    const textAnalysis = analyzeArabicText(headerData); // Pass the whole payload for NLP
    
    // Simple mock Risk Score logic for this specific engine
    let engineRisk = 10;
    if (headerAnalysis.spf !== 'PASS') engineRisk += 25;
    if (headerAnalysis.dkim !== 'PASS') engineRisk += 25;
    if (textAnalysis.nlpMatch > 50) engineRisk += 40;

    setAnalysisResult({
      spf: headerAnalysis.spf || 'FAIL',
      dkim: headerAnalysis.dkim || 'FAIL',
      dmarc: headerAnalysis.dmarc || 'NONE',
      readability: `${textAnalysis.readabilityScore}/100`,
      nlpMatch: `${textAnalysis.nlpMatch}% (${textAnalysis.scamProbability} Scam Probability)`,
      riskScore: Math.min(100, engineRisk)
    });
  };

  const loadDemo = () => {
    setHeaderData(`Return-Path: <bounces+12345@scammer-domain.net>
Received: from unknown (192.168.1.10)
DKIM-Signature: v=1; a=rsa-sha256; c=relaxed/relaxed; d=forged.com; s=s1;
Subject: URGENT: Account Suspension Notice
From: "Security Team" <security@paypal-update-alert.com>

عزيزي العميل،
لقد لاحظنا نشاطًا مشبوهًا على حسابك البنكي.
الرجاء تحديث بياناتك فوراً عبر الرابط التالي لتجنب الإغلاق النهائي.
هذا الإجراء مطلوب أمنياً بشكل عاجل جداً.
`);
  };

  return (
    <div>
      <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2 style={{ marginBottom: '5px' }}>{t('phishingTitle')}</h2>
          <p className="text-muted" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>{t('phishingSubtitle')}</p>
        </div>
        <ShieldAlert size={32} className="text-neon-red" />
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 className="panel-title"><Mail size={16} style={{display: 'inline', marginInlineEnd: '8px', verticalAlign: 'text-bottom'}}/> {t('rawInput')}</h3>
            <button className="btn" onClick={loadDemo} style={{ fontSize: '0.7rem', padding: '4px 8px', borderColor: 'var(--neon-orange)', color: 'var(--neon-orange)' }}>
              {t('loadDemoSample') || "Load Demo"}
            </button>
          </div>
          <div className="input-group">
            <label className="input-label">{t('pasteHeaders')}</label>
            <textarea 
              className="input-field" 
              style={{ minHeight: '300px', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', resize: 'vertical' }}
              placeholder="Return-Path: <scammer@fake.com>&#10;Received: from...&#10;DKIM-Signature: v=1; ..."
              value={headerData}
              onChange={(e) => setHeaderData(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={handleAnalyze} style={{ width: '100%' }}>
            {t('initiateAnalysis')}
          </button>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title"><Terminal size={16} style={{display: 'inline', marginInlineEnd: '8px', verticalAlign: 'text-bottom'}}/> {t('analysisResults')}</h3>
          </div>
          
          {!analysisResult ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '300px', color: 'var(--text-muted)' }}>
              <p style={{ fontFamily: 'var(--font-mono)' }}>{t('awaitingPayload')}</p>
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', padding: '15px', backgroundColor: 'rgba(255,0,60,0.1)', border: '1px solid rgba(255,0,60,0.3)', borderRadius: '4px' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem', color: 'var(--neon-red)', textTransform: 'uppercase' }}>{t('calculatedRiskScore')}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', color: 'var(--neon-red)', fontWeight: 'bold' }}>{analysisResult.riskScore}</span>
              </div>

              <table className="data-table">
                <tbody>
                  <tr>
                    <td style={{ width: '40%' }}>{t('spfRecord')}</td>
                    <td><span className="badge badge-low">{analysisResult.spf}</span></td>
                  </tr>
                  <tr>
                    <td>{t('dkimSignature')}</td>
                    <td><span className="badge badge-high">{analysisResult.dkim}</span></td>
                  </tr>
                  <tr>
                    <td>{t('dmarcPolicy')}</td>
                    <td><span className="badge badge-medium">{analysisResult.dmarc}</span></td>
                  </tr>
                  <tr>
                    <td>{t('readabilityScore')}</td>
                    <td><span style={{ color: 'var(--text-main)' }}>{analysisResult.readability}</span></td>
                  </tr>
                  <tr>
                    <td>{t('arabertMatch')}</td>
                    <td><span className="text-neon-red">{analysisResult.nlpMatch}</span></td>
                  </tr>
                </tbody>
              </table>

              <div style={{ marginTop: '20px' }}>
                <button className="btn" style={{ marginInlineEnd: '10px' }}><FileText size={14} style={{display: 'inline', marginInlineEnd: '5px'}}/> {t('addToCase')}</button>
                <button className="btn"><AlertTriangle size={14} style={{display: 'inline', marginInlineEnd: '5px'}}/> {t('markAsIoc')}</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
