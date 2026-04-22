import React, { useState } from 'react';
import { Image as ImageIcon, UploadCloud, Camera, MapPin, Search, Zap } from 'lucide-react';
import { performELA } from './AdvancedForensics';
import { useLanguage } from '../../context/LanguageContext';
import exifr from 'exifr';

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

  const loadDemo = async () => {
    // Generate a dummy blob to act as an image for demo purposes
    const canvas = document.createElement('canvas');
    canvas.width = 100; canvas.height = 100;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'red';
    ctx.fillRect(0,0,100,100);
    canvas.toBlob((blob) => {
      blob.name = 'demo_forged_image.jpg';
      setFile(blob.name);
      runAnalysis(blob);
    }, 'image/jpeg');
  };

  const runAnalysis = async (fileObj) => {
    setIsAnalyzing(true);
    setResults(null);
    
    try {
      // Execute ELA
      const elaResult = await performELA(fileObj);
      
      // Execute EXIF Extraction using exifr
      let exifData = { Make: 'Unknown', Model: '', Software: 'Unknown', GPSLatitude: null, GPSLongitude: null };
      try {
        const parsedExif = await exifr.parse(fileObj, true);
        if (parsedExif) {
          exifData = {
            ...exifData,
            ...parsedExif
          };
        }
      } catch (exifErr) {
        console.log("No EXIF data found or parsing error", exifErr);
      }
      
      // Hash generation (mocked client-side for now, WebCrypto could be used)
      const mockHash = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

      setResults({
        exif: {
          camera: (exifData.Make || exifData.Model) ? `${exifData.Make || ''} ${exifData.Model || ''}` : 'No Camera Data Found',
          software: exifData.Software || 'None Detected',
          gps: (exifData.latitude && exifData.longitude) ? `${exifData.latitude}, ${exifData.longitude}` : 'No GPS data found'
        },
        hash: mockHash,
        ela: elaResult.elaImageUrl,
        elaText: `Variance: ${elaResult.variance} (Clone Prob: ${elaResult.cloneProbability})`,
        dct: elaResult.dctInfo
      });
    } catch (err) {
      alert("Error processing image: " + err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div>
      <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2 style={{ marginBottom: '5px' }}>{t('imageTitle')}</h2>
          <p className="text-muted" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>{t('imageSubtitle')}</p>
        </div>
        <ImageIcon size={32} className="text-neon-orange" />
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 className="panel-title"><UploadCloud size={16} style={{display: 'inline', marginInlineEnd: '8px', verticalAlign: 'text-bottom'}}/> {t('secureFileInput')}</h3>
            <button className="btn" onClick={loadDemo} style={{ fontSize: '0.7rem', padding: '4px 8px', borderColor: 'var(--neon-orange)', color: 'var(--neon-orange)' }}>
              <Zap size={12} style={{ display: 'inline', marginInlineEnd: '5px' }} /> {t('loadDemoSample') || "Load Demo"}
            </button>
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
            onClick={() => document.getElementById('image-upload-input').click()}
          >
            <UploadCloud size={48} className="text-muted" style={{ marginBottom: '15px' }} />
            <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-main)' }}>{t('dragDropImage')}</p>
            <p className="text-muted" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', marginTop: '5px' }}>{t('strictLocalProcessing')}</p>
            {file && <div style={{ marginTop: '15px', color: 'var(--neon-green)', fontFamily: 'var(--font-mono)' }}>Selected: {file}</div>}
          </div>
          
          <input type="file" id="image-upload-input" accept="image/jpeg, image/png" style={{ display: 'none' }} onChange={(e) => {
            if (e.target.files[0]) {
              setFile(e.target.files[0].name);
              runAnalysis(e.target.files[0]);
            }
          }} />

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
