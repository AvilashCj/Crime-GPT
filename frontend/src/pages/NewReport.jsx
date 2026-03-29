import React, { useState } from 'react';
import { Shield, MapPin, Clock, AlertTriangle, FileText, Send, CheckCircle2, Image, Camera, Trash2 } from 'lucide-react';

const NewReport = () => {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    type: 'Theft',
    area: '',
    severity: '3',
    description: '',
    timestamp: new Date().toISOString().slice(0, 16),
    image: null
  });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setFormData({ ...formData, image: null });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  if (submitted) {
    return (
      <div className="page-container p-6 flex items-center justify-center" style={{ minHeight: '80vh' }}>
        <div className="card text-center p-12 max-w-md animate-fade-in shadow-soft">
          <div className="flex justify-center mb-6">
            <div className="bg-green-100 p-4 rounded-full">
              <CheckCircle2 size={64} className="text-green-600" />
            </div>
          </div>
          <h2 className="text-2xl font-black mb-2 uppercase tracking-tighter">Report Submitted</h2>
          <p className="text-secondary text-sm mb-6">Tactical incident data has been ingested and synced to the AI forensic cloud.</p>
          <button onClick={() => setSubmitted(false)} className="btn-primary w-full">INITIATE NEXT REPORT</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black uppercase italic tracking-tighter" style={{ color: 'var(--text-primary)' }}>
            New <span style={{ color: 'var(--accent-orange)' }}>Incident Report</span>
          </h1>
          <p className="text-secondary text-sm">Ingest tactical forensic data into the PatrolAI engine.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="card p-8 shadow-soft">
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="sidebar-section-title px-0 mb-2 block">Incident Type</label>
                  <div className="relative">
                    <AlertTriangle className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted" size={18} />
                    <select 
                      className="tactical-input w-full pl-10 h-12 text-left"
                      value={formData.type}
                      onChange={(e) => setFormData({...formData, type: e.target.value})}
                    >
                      <option>Theft</option>
                      <option>Assault</option>
                      <option>Robbery</option>
                      <option>Vandalism</option>
                      <option>Traffic Violation</option>
                      <option>Suspicious Activity</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="sidebar-section-title px-0 mb-2 block">Location / Sector</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted" size={18} />
                    <input 
                      type="text" 
                      placeholder="Enter district or sector..." 
                      className="tactical-input w-full pl-10 h-12 text-left"
                      value={formData.area}
                      onChange={(e) => setFormData({...formData, area: e.target.value})}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="sidebar-section-title px-0 mb-2 block">Severity Level (1-10)</label>
                  <div className="relative">
                    <Shield className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted" size={18} />
                    <input 
                      type="range" min="1" max="10" 
                      className="w-full pl-10"
                      style={{ height: '48px', accentColor: 'var(--accent-orange)' }}
                      value={formData.severity}
                      onChange={(e) => setFormData({...formData, severity: e.target.value})}
                    />
                    <div className="flex justify-between text-[10px] font-bold text-muted mt-1">
                      <span>LOW</span>
                      <span>CRITICAL</span>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="sidebar-section-title px-0 mb-2 block">Detection Timestamp</label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted" size={18} />
                    <input 
                      type="datetime-local" 
                      className="tactical-input w-full pl-10 h-12 text-left"
                      value={formData.timestamp}
                      onChange={(e) => setFormData({...formData, timestamp: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              <div className="mb-8">
                <label className="sidebar-section-title px-0 mb-4 block flex items-center gap-2">
                    <Camera size={14} /> Evidence / Photo Proof
                </label>
                
                {!formData.image ? (
                  <div className="evidence-upload-zone" onClick={() => document.getElementById('photo-upload').click()}>
                    <input 
                      type="file" 
                      id="photo-upload" 
                      hidden 
                      accept="image/*" 
                      onChange={handleImageChange} 
                    />
                    <div className="flex flex-col items-center gap-2">
                        <Image size={32} className="text-muted" />
                        <span className="text-xs font-bold uppercase tracking-widest text-muted">Click to attach photo evidence</span>
                    </div>
                  </div>
                ) : (
                  <div className="evidence-preview-container">
                    <img src={formData.image} alt="Proof" className="evidence-preview-img" />
                    <button type="button" className="btn-remove-evidence" onClick={removeImage}>
                        <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>

              <button type="submit" className="btn-primary w-full py-4 flex items-center justify-center gap-2 group transition-all">
                <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                TRANSMIT TO COMMAND CENTER
              </button>
            </form>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="card p-6 border-l-4 border-orange-500 shadow-soft">
            <h3 className="font-black text-sm uppercase mb-4 tracking-wider flex items-center gap-2">
              <AlertTriangle size={18} className="text-orange-500" /> Tactical Protocol
            </h3>
            <p className="text-xs text-secondary leading-relaxed mb-4">
              All incident reports are processed by the <strong>G-FORCE AI Engine</strong>. 
              The AI Core will automatically recalculate patrol trajectories and reassign the nearest available field units (🚓).
            </p>
            <ul className="text-[10px] font-bold space-y-2 uppercase text-muted">
              <li>• REAL-TIME FLEET SYNC</li>
              <li>• GEOSPATIAL CLUSTERING</li>
              <li>• RISK-SCORE IMPACT ANALYSIS</li>
            </ul>
          </div>

          <div className="card p-6 bg-black-[0.02] border-dashed border-2 border-slate-200">
            <h3 className="font-black text-sm uppercase mb-3 tracking-wider flex items-center gap-2">
              <FileText size={18} /> Bulk Ingestion
            </h3>
            <p className="text-xs text-secondary mb-4">Have multiple incidents? Use the AI data upload engine to ingest forensic CSV/Excel datasets.</p>
            <button className="btn-secondary w-full text-[10px] font-bold">OPEN UPLOAD ENGINE</button>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .tactical-input {
          background: #fdfdfd;
          border: 1px solid var(--border-subtle);
          border-radius: 8px;
          padding: 8px 12px;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 0.8rem;
          font-weight: 700;
          color: var(--text-primary);
          outline: none;
          transition: all 0.2s;
        }
        .tactical-input:focus {
          border-color: var(--accent-orange);
          box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1);
        }
        .animate-fade-in {
          animation: fadeIn 0.4s ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .evidence-upload-zone {
          border: 2px dashed var(--border-subtle);
          border-radius: 12px;
          padding: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          background: rgba(0,0,0,0.01);
        }
        .evidence-upload-zone:hover {
          border-color: var(--accent-orange);
          background: rgba(249, 115, 22, 0.05);
          transform: translateY(-2px);
        }
        .evidence-preview-container {
          position: relative;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 10px 30px rgba(0,0,0,0.1);
          border: 1px solid var(--border-subtle);
        }
        .evidence-preview-img {
          width: 100%;
          max-height: 400px;
          object-fit: contain;
          background: #000;
          display: block;
        }
        .btn-remove-evidence {
          position: absolute;
          top: 12px;
          right: 12px;
          background: var(--accent-red);
          color: white;
          border: none;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
          transition: all 0.2s;
        }
        .btn-remove-evidence:hover {
          transform: scale(1.1) rotate(90deg);
        }
      `}} />
    </div>
  );
};

export default NewReport;
