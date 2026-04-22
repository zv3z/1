import React, { useState } from 'react';
import { Image as ImageIcon, UploadCloud, Camera, MapPin, Search } from 'lucide-react';
import { performELA } from './AdvancedForensics';
import { useLanguage } from '../../context/LanguageContext';

export default function ImageDashboard() {
  const { t } = useLanguage();
  const [file, setFile] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState(null);

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      setFile(droppedFile.name);
      runAnalysis(droppedFile);
    }
  };

  const runAnalysis = async (fileObj) => {
    setIsAnalyzing(true);
    
    try {
      const elaResult = await performELA(fileObj);
      
      setResults({
        exif: {
          camera: 'Unknown (Mock Extraction)',
          date: new Date().toISOString(),
          software: 'Unknown',
          gps: 'No GPS data found'
        },
        hash: 'Pending client-side sha256...',
        ela: elaResult.elaImageUrl,
        elaText: `Variance: ${elaResult.variance} (Clone Prob: ${elaResult.cloneProbability})`,
        dct: elaResult.dctInfo
      });
    } catch (err) {
      alert("Error processing image ELA.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div>
      <div className="panel-header">
        <div>
          <h2 style={{ marginBottom: '5px' }}>{t('imageTitle')}</h2>
          <p className="text-muted" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>{t('imageSubtitle')}</p>
        </div>
        <ImageIcon size={32} className="text-neon-orange" />
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title"><UploadCloud size={16} style={{display: 'inline', marginInlineEnd: '8px', verticalAlign: 'text-bottom'}}/> {t('secureFileInput')}</h3>
          </div>
          
          <div 
            style={{ 
              border: '2px dashed var(--border-highlight)', 
              borderRadius: '8px', 
              padding: '40px 20px', 
              textAlign: 'center',
              backgroundColor: 'rgba(255,255,255,0.02)',
              cursor: 'pointer',
              marginBottom: '20px'
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => { setFile("sample_evidence_01.jpg"); runAnalysis(); }}
          >
            <UploadCloud size={48} className="text-muted" style={{ marginBottom: '15px' }} />
            <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-main)' }}>{t('dragDropImage')}</p>
            <p className="text-muted" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', marginTop: '5px' }}>{t('strictLocalProcessing')}</p>
            {file && <div style={{ marginTop: '15px', color: 'var(--neon-green)', fontFamily: 'var(--font-mono)' }}>Selected: {file}</div>}
          </div>

          {isAnalyzing && (
            <div style={{ textAlign: 'center', padding: '20px', color: 'var(--neon-orange)', fontFamily: 'var(--font-mono)' }}>
              {t('processingDct')}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title"><Search size={16} style={{display: 'inline', marginInlineEnd: '8px', verticalAlign: 'text-bottom'}}/> {t('forensicOutput')}</h3>
          </div>
          
          {!results && !isAnalyzing && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '200px', color: 'var(--text-muted)' }}>
              <p style={{ fontFamily: 'var(--font-mono)' }}>{t('awaitingImage')}</p>
            </div>
          )}

          {results && (
            <div>
              <div style={{ marginBottom: '15px', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', padding: '10px', backgroundColor: 'var(--bg-deep-black)', border: '1px solid var(--border-color)', borderRadius: '4px', wordBreak: 'break-all' }}>
                <span className="text-muted">SHA-256: </span><span className="text-neon-blue">{results.hash}</span>
              </div>

              <table className="data-table">
                <tbody>
                  <tr>
                    <td><Camera size={14} style={{display: 'inline', marginInlineEnd: '5px'}}/> {t('exifCamera')}</td>
                    <td>{results.exif.camera}</td>
                  </tr>
                  <tr>
                    <td>{t('softwareTag')}</td>
                    <td><span className="text-neon-red">{results.exif.software}</span></td>
                  </tr>
                  <tr>
                    <td><MapPin size={14} style={{display: 'inline', marginInlineEnd: '5px'}}/> {t('gpsData')}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--neon-green)' }}>{results.exif.gps}</td>
                  </tr>
                  <tr>
                    <td>{t('ela')}</td>
                    <td>
                      <div><span className={`badge ${results.elaText.includes('High') ? 'badge-high' : 'badge-low'}`}>{results.elaText}</span></div>
                      <img src={results.ela} alt="ELA Map" style={{ marginTop: '10px', maxWidth: '100%', maxHeight: '200px', border: '1px solid var(--border-color)', borderRadius: '4px' }} />
                    </td>
                  </tr>
                  <tr>
                    <td>{t('dctQuantization')}</td>
                    <td className="text-neon-orange">{results.dct}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
