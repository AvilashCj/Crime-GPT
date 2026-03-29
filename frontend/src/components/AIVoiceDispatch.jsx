import React, { useState, useEffect, useRef } from 'react';
import { Radio, Volume2, RotateCcw, ShieldAlert, Mic, PhoneIncoming, X, Send, PhoneOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';

/**
 * AI Voice Dispatch System
 * Automatically generates and speaks police instructions when high risk is detected.
 * Acts as a personal assistant for field units.
 */
export default function AIVoiceDispatch({ analysisData = [], latestIncident = null, onAction = () => {} }) {
  const { t, i18n } = useTranslation();
  const [currentInstruction, setCurrentInstruction] = useState(null);
  const [status, setStatus] = useState('Idle'); // 'Idle', 'Generating', 'Calling', 'Speaking'
  const [lastSpokenId, setLastSpokenId] = useState(null);
  const [showOverlay, setShowOverlay] = useState(false);
  const [manualText, setManualText] = useState('');
  const synthRef = useRef(window.speechSynthesis);
  
  // Track triggers
  useEffect(() => {
    // TRIGGER 1: New high-risk hotspot detected
    const highRiskHotspots = analysisData.filter(a => a.riskLevel === 'High Risk');
    
    if (highRiskHotspots.length > 0) {
      const topHotspot = highRiskHotspots[0];
      const triggerId = `hotspot-${topHotspot.area}-${topHotspot.riskScore}`;
      
      if (triggerId !== lastSpokenId) {
        generateAndSpeak('hotspot', topHotspot);
        setLastSpokenId(triggerId);
      }
    }
  }, [analysisData]);

  useEffect(() => {
    // TRIGGER 2: New critical incident reported
    if (latestIncident && (latestIncident.severity >= 5 || latestIncident.type.toLowerCase().includes('emergency'))) {
      const triggerId = `incident-${latestIncident.id}`;
      
      if (triggerId !== lastSpokenId) {
        generateAndSpeak('incident', latestIncident);
        setLastSpokenId(triggerId);
      }
    }
  }, [latestIncident]);

  const generateAndSpeak = (type, data) => {
    setStatus('Generating');
    
    let message = "";
    const unitId = Math.floor(Math.random() * 90) + 10; // Mock unit ID 10-99
    const location = data.area || data.location || "Target Sector";

    // Multi-language message generation
    const lang = i18n.language || 'en';
    
    if (lang === 'hi' || lang === 'hi-IN') {
      message = `ध्यान दें यूनिट ${unitId}, ${location} पर उच्च जोखिम वाली गतिविधि का पता चला है। तुरंत कार्रवाई करें और क्षेत्र को सुरक्षित करें।`;
    } else if (lang === 'te' || lang === 'te-IN') {
      message = `శ్రద్ధ వహించండి యూనిట్ ${unitId}, ${location} లో అధిక ప్రమాదం గుర్తించబడింది. వెంటనే అక్కడికి వెళ్లి ప్రాంతాన్ని సురక్షితం చేయండి.`;
    } else {
      message = `Attention Unit ${unitId}, high-risk activity detected at ${location}. Proceed immediately and secure the area. Tactical priority code alpha.`;
    }

    const instruction = {
      id: Date.now(),
      message,
      location,
      unit: unitId,
      time: new Date().toLocaleTimeString(),
    };

    setCurrentInstruction(instruction);
    
    // Trigger the "Call" UI
    setShowOverlay(true);
    setStatus('Calling');
    
    // Slight delay for "AI processing" effect
    setTimeout(() => {
      speakMessage(message);
    }, 2500); // Longer delay to simulate "Incoming Call"
  };

  const playCallTone = () => {
    return new Promise((resolve) => {
      try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const playTone = (freq, start, duration) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, audioCtx.currentTime + start);
          gain.gain.setValueAtTime(0.1, audioCtx.currentTime + start);
          gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + start + duration);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(audioCtx.currentTime + start);
          osc.stop(audioCtx.currentTime + start + duration);
        };
        
        // Tactical Ringing Sequence
        playTone(440, 0, 0.4);
        playTone(440, 0.5, 0.4);
        playTone(440, 1.0, 0.4);
        
        setTimeout(resolve, 1500);
      } catch (err) { resolve(); }
    });
  };

  const playRadioBeep = () => {
    return new Promise((resolve) => {
      try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
        oscillator.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.1); // A4
        
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.15);
        
        setTimeout(resolve, 300); // Wait for beep to finish
      } catch (err) {
        console.warn("Audio Context blocked by browser policy. User interaction required.");
        resolve();
      }
    });
  };

  const speakMessage = async (text) => {
    if (synthRef.current.speaking) {
      synthRef.current.cancel();
    }

    if (status === 'Calling' || !showOverlay) {
      await playCallTone();
    }
    await playRadioBeep();
    
    setStatus('Speaking');
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Apply tactical voice settings
    const lang = i18n.language || 'en';
    if (lang.startsWith('hi')) utterance.lang = 'hi-IN';
    else if (lang.startsWith('te')) utterance.lang = 'te-IN';
    else utterance.lang = 'en-US';

    utterance.rate = 0.85;
    utterance.pitch = 0.75;
    utterance.volume = 1.0;

    utterance.onend = () => {
      setStatus('Idle');
    };

    utterance.onerror = () => {
      setStatus('Idle');
    };

    synthRef.current.speak(utterance);
  };

  const handleManualSend = (e) => {
    e.preventDefault();
    if (!manualText.trim()) return;
    
    const text = manualText.toLowerCase();
    let reply = "";
    
    // PERSONAL ASSISTANT LOGIC
    if (text.includes('map') || text.includes('navigate')) {
      reply = "Acknowledged. Opening tactical map and plotting coordinates now.";
      onAction({ type: 'NAVIGATE_TO_MAP' });
    } else if (text.includes('status') || text.includes('officer')) {
      reply = "Scanning unit frequencies. All units currently responding as per tactical protocols.";
    } else if (text.includes('hello') || text.includes('hi') || text.includes('hey')) {
      reply = "PatrolAI Assistant online. Awaiting your tactical command, Commissioner.";
    } else {
      reply = `Message received. Processing request: "${manualText}". AI Analysis in progress.`;
    }

    const instruction = {
      id: Date.now(),
      message: manualText,
      reply: reply,
      location: "HQ Internal",
      unit: "HQ",
      time: new Date().toLocaleTimeString(),
    };
    setCurrentInstruction(instruction);
    
    // Speak the AI's reply
    setTimeout(() => {
        speakMessage(reply);
    }, 500);
    
    setManualText('');
  };

  const startVoiceCall = () => {
    const greeting = "PatrolAI Personal Assistant online. Systems checked. How can I assist your mission today, Commissioner?";
    const instruction = {
        id: Date.now(),
        message: "COMMUNICATION LINK ESTABLISHED",
        reply: greeting,
        location: "SECURE CHANNEL 01",
        unit: "AI-DISPATCH",
        time: new Date().toLocaleTimeString(),
    };
    setCurrentInstruction(instruction);
    setShowOverlay(true);
    setStatus('Calling');
    setTimeout(() => {
        speakMessage(greeting);
    }, 1500);
  };

  const closeOverlay = () => {
    setShowOverlay(false);
    if (synthRef.current.speaking) {
      synthRef.current.cancel();
    }
    setStatus('Idle');
  };

  const handleReplay = () => {
    if (currentInstruction) {
      speakMessage(currentInstruction.message);
    }
  };

  return (
    <div className="card ai-dispatch-panel" style={{ 
      borderLeft: status === 'Speaking' ? '4px solid var(--accent-orange)' : '1px solid var(--border-subtle)',
      transition: 'all 0.3s ease',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Call Overlay */}
      {showOverlay && (
        <div className="dispatch-call-overlay">
          <div className="call-overlay-content">
            <div className="call-header">
              <div className="calling-indicator">
                <div className="pulse-ring"></div>
                <PhoneIncoming size={32} />
              </div>
              <h3>Incoming Tactical Command</h3>
              <p>AI Dispatch Unit 01</p>
            </div>
            
            <div className="call-info">
              <div className="info-badge">PRIORITY ALPHA</div>
              <p className="call-text">{currentInstruction?.message}</p>
            </div>

            <div className="call-actions">
              <button className="btn-call-end" onClick={closeOverlay}>
                <PhoneOff size={20} />
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="card-header">
        <div className="card-title">
          <Radio size={18} className={status === 'Speaking' ? 'pulse-icon' : ''} />
          AI Personal Assistant
          <span className={`badge ${status === 'Speaking' || status === 'Calling' ? 'badge-critical' : 'badge-low'}`} style={{ marginLeft: '10px' }}>
            {status}
          </span>
        </div>
        <button className="btn-icon" onClick={startVoiceCall} title="Start Voice Call" style={{ color: 'var(--accent-orange)', borderColor: 'var(--accent-orange)' }}>
            <PhoneIncoming size={16} />
        </button>
      </div>

      <div className="dispatch-container" style={{ padding: '0 16px', flex: 1 }}>
        {currentInstruction ? (
          <div className="instruction-content" style={{ background: 'rgba(0,0,0,0.02)', padding: '12px', borderRadius: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <ShieldAlert size={14} style={{ color: 'var(--accent-orange)' }} />
              <span style={{ fontSize: '0.7rem', fontWeight: 800 }}>{currentInstruction.time}</span>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Dispatcher: {currentInstruction.message}</p>
            {currentInstruction.reply && (
                <p style={{ fontSize: '0.85rem', color: 'var(--accent-orange)', fontWeight: 600, marginTop: '4px' }}>
                    AI: {currentInstruction.reply}
                </p>
            )}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '10px', color: 'var(--text-muted)' }}>
            <Mic size={20} style={{ opacity: 0.3 }} />
            <p style={{ fontSize: '0.75rem' }}>Awaiting triggers...</p>
          </div>
        )}
      </div>

      {/* Manual Input Text Box */}
      <form onSubmit={handleManualSend} style={{ 
        padding: '12px 16px', 
        borderTop: '1px solid var(--border-subtle)',
        display: 'flex',
        gap: '8px'
      }}>
        <input 
          type="text" 
          placeholder="Manual Dispatch Text..."
          className="form-input"
          style={{ fontSize: '0.8rem', padding: '6px 12px' }}
          value={manualText}
          onChange={(e) => setManualText(e.target.value)}
        />
        <button type="submit" className="btn btn-sm btn-primary" style={{ padding: '0 10px' }}>
          <Send size={14} />
        </button>
      </form>

      <style dangerouslySetInnerHTML={{ __html: `
        .dispatch-call-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.85);
          backdrop-filter: blur(8px);
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: fadeIn 0.3s ease;
        }
        .call-overlay-content {
          background: #fff;
          width: 90%;
          max-width: 400px;
          border-radius: 24px;
          padding: 32px;
          text-align: center;
          box-shadow: 0 20px 50px rgba(0,0,0,0.5);
          color: #000;
        }
        .calling-indicator {
          position: relative;
          width: 80px;
          height: 80px;
          background: #f97316;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 24px;
          color: #fff;
        }
        .pulse-ring {
          position: absolute;
          border: 4px solid #f97316;
          border-radius: 50%;
          top: 0; left: 0; right: 0; bottom: 0;
          animation: call-pulse 1.5s infinite;
        }
        @keyframes call-pulse {
          0% { transform: scale(1); opacity: 0.8; }
          100% { transform: scale(1.8); opacity: 0; }
        }
        .call-text {
          font-size: 1.1rem;
          margin: 20px 0;
          line-height: 1.4;
          color: #333;
          font-style: italic;
        }
        .btn-call-end {
          background: #ef4444;
          color: #fff;
          border: none;
          padding: 12px 24px;
          border-radius: 30px;
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 0 auto;
          font-weight: 700;
          cursor: pointer;
          transition: transform 0.2s;
        }
        .btn-call-end:hover { transform: scale(1.05); }
        .info-badge {
          display: inline-block;
          background: #000;
          color: #fff;
          padding: 4px 12px;
          border-radius: 4px;
          font-size: 0.7rem;
          font-weight: 900;
          letter-spacing: 1px;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes wave {
          from { height: 4px; }
          to { height: 16px; }
        }
        .pulse-icon {
          animation: pulse-red 1s infinite;
        }
        @keyframes pulse-red {
          0% { transform: scale(1); color: var(--accent-orange); }
          50% { transform: scale(1.2); color: var(--accent-red); }
          100% { transform: scale(1); color: var(--accent-orange); }
        }
      `}} />
    </div>
  );
}
