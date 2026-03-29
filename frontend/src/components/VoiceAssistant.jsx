import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Loader2, Volume2, Globe } from 'lucide-react';
import { BACKEND_URL } from '../utils/api';

export default function VoiceAssistant() {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentLang, setCurrentLang] = useState('en-US');
  const [voices, setVoices] = useState([]);
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Load available voices
    const loadVoices = () => setVoices(window.speechSynthesis.getVoices());
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    // Initialize Web Speech API
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.lang = 'en-US';
      recognitionRef.current.interimResults = false;
      recognitionRef.current.maxAlternatives = 1;

      recognitionRef.current.onresult = (event) => {
        const userText = event.results[0][0].transcript;
        handleAI(userText);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    } else {
      console.error('Speech Recognition API not supported in this browser.');
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      try {
        if (recognitionRef.current) {
          recognitionRef.current.lang = currentLang;
        }
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (err) {
        console.error("Failed to start listening", err);
      }
    }
  };

  const speak = (text, lang) => {
    if (!window.speechSynthesis) return;
    
    // Stop any current speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 1.0;
    
    // Pick best available voice for language
    const selectedVoice = voices.find(v => v.lang === lang || v.lang.startsWith(lang.split('-')[0]));
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    
    speechSynthesis.speak(utterance);
  };

  const [lastUserText, setLastUserText] = useState("");
  const [aiReplyText, setAiReplyText] = useState("");

  const handleAI = async (text) => {
    setIsProcessing(true);
    setLastUserText(text);
    setAiReplyText("");
    try {
      // Send message to the new backend pattern-matching engine
      const response = await fetch(`${BACKEND_URL}/api/ai`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: text,
          language: currentLang
        })
      });

      if (!response.ok) throw new Error("Backend connection failed");

      const data = await response.json();
      setAiReplyText(data.reply);
      speak(data.reply, currentLang);
      
    } catch (error) {
      console.error('AI Processing Error:', error);
      
      // Local fallback if the backend fetch fails
      const fallbackMsg = "I'm sorry, I am currently unable to connect to the backend logic engine.";
      setAiReplyText(fallbackMsg);
      speak(fallbackMsg, 'en-US');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!recognitionRef.current) return null;

  return (
    <div className="sidebar-voice-module" style={{
      padding: '8px 16px',
      marginTop: '8px',
      display: 'flex',
      flexDirection: 'column',
      gap: '10px'
    }}>
      {/* Mic Trigger Item */}
      <div 
        className={`nav-item ${isListening ? 'active' : ''}`}
        onClick={toggleListening}
        style={{ 
          cursor: 'pointer',
          background: isListening ? 'rgba(239, 68, 68, 0.05)' : 'transparent',
          border: isListening ? '1px dashed rgba(239, 68, 68, 0.3)' : '1px solid transparent'
        }}
      >
        <div style={{ position: 'relative' }}>
          {isListening ? (
            <Mic className="nav-icon" size={20} style={{ color: 'var(--accent-red)' }} />
          ) : (
            <MicOff className="nav-icon" size={20} style={{ color: 'var(--text-muted)' }} />
          )}
          {isListening && (
            <div style={{ 
              position: 'absolute', top: '-2px', right: '-2px', 
              width: '8px', height: '8px', background: 'var(--accent-red)', 
              borderRadius: '50%', animation: 'ping 1.5s infinite' 
            }}></div>
          )}
        </div>
        <span style={{ 
          fontSize: '0.85rem', 
          fontWeight: 800, 
          color: isListening ? 'var(--accent-red)' : 'var(--text-primary)',
          letterSpacing: '0.15em'
        }}>
          {isListening ? "LISTENING..." : "COMMAND"}
        </span>
      </div>

      {/* Inline Status & Language */}
      <div style={{
        paddingLeft: '32px',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px'
      }}>
        {(isProcessing || isSpeaking) && (
          <div style={{
            fontSize: '0.65rem',
            fontWeight: 800,
            color: 'var(--accent-orange)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            textTransform: 'uppercase'
          }}>
            {isProcessing ? (
              <><Loader2 className="animate-spin" size={12} /> Analyzing...</>
            ) : (
              <><Volume2 size={12} /> Responding...</>
            )}
          </div>
        )}

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          opacity: 0.7
        }}>
          <Globe size={12} className="text-muted" />
          <select 
            onChange={(e) => setCurrentLang(e.target.value)}
            value={currentLang}
            style={{ 
              background: 'transparent', 
              border: 'none', 
              outline: 'none', 
              color: 'var(--text-primary)',
              fontSize: '0.6rem',
              fontWeight: 800,
              cursor: 'pointer',
              textTransform: 'uppercase'
            }}
          >
            <option value="en-US">ENGLISH</option>
            <option value="hi-IN">HINDI</option>
            <option value="te-IN">TELUGU</option>
          </select>
        </div>

        {/* Tactical UI Transcript Replay */}
        {(lastUserText || aiReplyText) && (
          <div style={{
            marginTop: '8px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '6px',
            padding: '10px',
            fontSize: '0.7rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
            animation: 'fade-in 0.3s ease-out'
          }}>
            {lastUserText && (
              <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.6rem', paddingRight: '4px' }}>Q:</span>
                "{lastUserText}"
              </div>
            )}
            
            {(aiReplyText || isProcessing) && (
              <div style={{ color: 'var(--accent-orange)', fontWeight: 800, paddingTop: '4px', borderTop: '1px dashed var(--border-subtle)' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.6rem', paddingRight: '4px' }}>AI:</span>
                {aiReplyText ? aiReplyText : <span className="animate-pulse">...</span>}
              </div>
            )}
          </div>
        )}

      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes ping {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(3); opacity: 0; }
        }
        @keyframes fade-in {
          0% { opacity: 0; transform: translateY(-5px); }
          100% { opacity: 1; transform: translateY(0); }
        }
      `}} />
    </div>
  );
}
