import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { QrCode, Volume2, Award } from 'lucide-react';

export default function TokenDisplay() {
  const { activeToken, tokenQueue, serveOrder, orders } = useContext(AppContext);

  // Play audio announcement when calling a token (Super premium wow-factor!)
  const announceToken = (token) => {
    try {
      const msg = new SpeechSynthesisUtterance();
      msg.text = `Token number ${token} is ready. Please collect your order.`;
      msg.rate = 0.95;
      msg.pitch = 1.0;
      window.speechSynthesis.speak(msg);
    } catch (e) {
      console.log('Text-to-speech synthesis failed', e);
    }
  };

  const handleServeToken = (tokenId) => {
    announceToken(tokenId);
    serveOrder(tokenId);
  };

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '3fr 2fr',
      minHeight: 'calc(100vh - 65px)',
      background: 'var(--bg-primary)',
      padding: '40px 24px',
      gap: '40px',
      alignItems: 'center',
      maxWidth: '1200px',
      margin: '0 auto',
      width: '100%'
    }} className="token-display-layout">
      
      {/* Left: Active serving board */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '2.5rem', color: 'white', letterSpacing: '4px', fontWeight: '800' }}>FOODFLOW</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', letterSpacing: '2px', marginTop: '4px' }}>NOW SERVING</p>
        </div>

        {/* Massive serving token box */}
        <div className="glass-card pulse-glow" style={{
          background: 'rgba(255, 90, 0, 0.04)',
          border: '2px solid var(--color-primary)',
          borderRadius: '24px',
          padding: '48px 24px',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{
            position: 'absolute',
            top: '-50px',
            left: '-50px',
            width: '120px',
            height: '120px',
            background: 'var(--color-primary-glow)',
            borderRadius: '50%',
            filter: 'blur(30px)'
          }}></div>

          <span style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', fontWeight: '600', letterSpacing: '1px' }}>TOKEN</span>
          <h2 style={{
            fontSize: '9rem',
            lineHeight: '1',
            color: 'var(--color-primary)',
            margin: '16px 0',
            fontWeight: '900',
            fontFamily: 'var(--font-display)',
            textShadow: '0 0 40px rgba(255, 90, 0, 0.4)'
          }}>
            {activeToken || '102'}
          </h2>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
            <button 
              onClick={() => announceToken(activeToken)}
              className="btn-secondary" 
              style={{ padding: '8px 16px', borderRadius: '8px', fontSize: '0.8rem', gap: '6px' }}
            >
              <Volume2 size={16} /> Re-announce Token
            </button>
          </div>
        </div>

        {/* Queue below */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '16px', letterSpacing: '1px', textAlign: 'center' }}>
            NEXT IN LINE (CLICK TO SERVE/COMPLETE)
          </h3>
          
          <div style={{
            display: 'flex',
            gap: '12px',
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}>
            {tokenQueue.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No ready orders in queue</div>
            ) : (
              tokenQueue.map(tokenNum => (
                <button
                  key={tokenNum}
                  onClick={() => handleServeToken(tokenNum)}
                  style={{
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid var(--border-color)',
                    color: 'white',
                    padding: '12px 24px',
                    borderRadius: '12px',
                    fontSize: '1.4rem',
                    fontWeight: 'bold',
                    fontFamily: 'var(--font-display)',
                    transition: 'var(--transition-smooth)'
                  }}
                  className="glow-card"
                >
                  {tokenNum}
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Right: Scan QR ordering simulator */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
        <div className="glass-card" style={{
          padding: '32px',
          width: '100%',
          maxWidth: '360px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '24px',
          border: '1px solid var(--border-color-glow)'
        }}>
          <h3 style={{ fontSize: '1.2rem', color: 'white' }}>Scan QR to Order</h3>
          
          {/* Custom Stylized QR Code using CSS/SVG */}
          <div style={{
            background: 'white',
            padding: '16px',
            borderRadius: '16px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
            position: 'relative'
          }}>
            {/* Draw QR code SVG directly for premium high quality render */}
            <svg width="200" height="200" viewBox="0 0 29 29" style={{ fill: '#0a0a0b' }}>
              {/* Corner position locks */}
              <rect x="0" y="0" width="7" height="7" />
              <rect x="1" y="1" width="5" height="5" fill="white" />
              <rect x="2" y="2" width="3" height="3" />
              
              <rect x="22" y="0" width="7" height="7" />
              <rect x="23" y="1" width="5" height="5" fill="white" />
              <rect x="24" y="2" width="3" height="3" />
              
              <rect x="0" y="22" width="7" height="7" />
              <rect x="1" y="23" width="5" height="5" fill="white" />
              <rect x="2" y="24" width="3" height="3" />

              {/* Align markers */}
              <rect x="22" y="22" width="2" height="2" />
              <rect x="14" y="14" width="2" height="2" />

              {/* Random QR code pixels block simulator */}
              <rect x="9" y="1" width="2" height="1" /><rect x="13" y="0" width="1" height="3" /><rect x="17" y="1" width="3" height="2" /><rect x="15" y="4" width="2" height="1" />
              <rect x="9" y="5" width="1" height="3" /><rect x="12" y="7" width="3" height="1" /><rect x="16" y="6" width="1" height="3" /><rect x="19" y="5" width="2" height="2" />
              <rect x="2" y="9" width="3" height="1" /><rect x="6" y="11" width="2" height="2" /><rect x="9" y="10" width="4" height="2" /><rect x="17" y="10" width="2" height="1" />
              <rect x="23" y="9" width="2" height="3" /><rect x="27" y="11" width="1" height="2" /><rect x="21" y="13" width="3" height="1" /><rect x="25" y="15" width="3" height="2" />
              <rect x="0" y="14" width="2" height="2" /><rect x="4" y="15" width="1" height="3" /><rect x="8" y="13" width="3" height="2" /><rect x="13" y="15" width="3" height="1" />
              <rect x="9" y="18" width="2" height="2" /><rect x="14" y="19" width="2" height="2" /><rect x="18" y="18" width="1" height="3" /><rect x="20" y="20" width="2" height="2" />
              <rect x="2" y="19" width="2" height="1" /><rect x="5" y="20" width="2" height="2" /><rect x="24" y="18" width="3" height="1" /><rect x="27" y="23" width="1" height="3" />
              <rect x="9" y="23" width="2" height="2" /><rect x="13" y="22" width="2" height="3" /><rect x="17" y="25" width="3" height="2" /><rect x="21" y="24" width="2" height="1" />

              {/* Little custom logo badge in middle of QR */}
              <rect x="12" y="12" width="5" height="5" fill="#ff5a00" rx="1" />
            </svg>
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              background: '#0a0a0b',
              padding: '4px',
              borderRadius: '6px',
              border: '1px solid var(--color-primary)'
            }}>
              <Award size={20} style={{ color: 'var(--color-primary)' }} />
            </div>
          </div>

          <div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
              Scan this QR code to view our menus and place an order directly from your mobile phone!
            </p>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '16px 24px', width: '100%', maxWidth: '360px', display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div style={{ background: 'var(--color-primary-glow)', padding: '10px', borderRadius: '50%', color: 'var(--color-primary)' }}>
            <Volume2 size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Sound System</div>
            <div style={{ fontSize: '0.85rem', color: 'white', fontWeight: 'bold' }}>Text-to-Speech active</div>
          </div>
        </div>
      </div>

    </div>
  );
}
