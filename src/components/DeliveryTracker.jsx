import React, { useState, useEffect, useRef } from 'react';
import { Bike, Navigation, MapPin, Clock, MessageSquare, Phone, X, Send, User, Star, ArrowLeft, Check, ShieldCheck } from 'lucide-react';

export default function DeliveryTracker({ order, onClose }) {
  const [etaSeconds, setEtaSeconds] = useState(480); // 8 minutes countdown
  const [distance, setDistance] = useState(1.4); // 1.4 km
  const [speed, setSpeed] = useState(25); // km/h
  const [activeStep, setActiveStep] = useState(0); // 0: Placed, 1: Prep, 2: Dispatched, 3: Arrived
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { sender: 'rider', text: 'Hi! I am Suman, your FoodFlow delivery partner. I am heading to the canteen to pick up your hot order! 🏍️', time: 'Just now' }
  ]);
  
  // Animation path progress (0 to 100)
  const [pathProgress, setPathProgress] = useState(0);

  // Sound notification effect
  const playAlertSound = (freq) => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + 0.3);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.3);
    } catch (e) {
      console.log('Chime failed', e);
    }
  };

  // Simulated GPS Movement & Timers
  useEffect(() => {
    const timer = setInterval(() => {
      // 1. Countdown ETA
      setEtaSeconds(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setActiveStep(3);
          setDistance(0.0);
          setSpeed(0);
          setPathProgress(100);
          playAlertSound(1200);
          return 0;
        }
        return prev - 1;
      });

      // 2. Fluctuating Speed
      setSpeed(prev => {
        const change = Math.floor(Math.random() * 5) - 2; // -2 to +2
        const next = prev + change;
        return next > 35 ? 35 : next < 15 ? 15 : next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Update dynamic distance and map progress based on remaining ETA
  useEffect(() => {
    const totalTime = 480; // 8 minutes total
    const progress = ((totalTime - etaSeconds) / totalTime) * 100;
    setPathProgress(progress);

    // Calculate dynamic distance based on progress
    const remainingDistance = (1.4 * (100 - progress)) / 100;
    setDistance(parseFloat(remainingDistance.toFixed(2)));

    // Handle step states
    if (progress < 25) {
      setActiveStep(0); // Placed
    } else if (progress >= 25 && progress < 50) {
      setActiveStep(1); // Preparing
    } else if (progress >= 50 && progress < 95) {
      setActiveStep(2); // Dispatched / En Route
    } else if (progress >= 95) {
      setActiveStep(3); // Arrived
    }
  }, [etaSeconds]);

  // Automated responses from Suman
  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput.trim();
    setChatMessages(prev => [...prev, { sender: 'user', text: userMsg, time: 'Just now' }]);
    setChatInput('');

    // Simulated rider replies
    setTimeout(() => {
      let replyText = "Understood! I'll make sure to get it to you hot and fresh.";
      if (userMsg.toLowerCase().includes('where') || userMsg.toLowerCase().includes('location') || userMsg.toLowerCase().includes('status')) {
        if (activeStep < 2) {
          replyText = "I am currently waiting at the canteen kitchen. They are packing your hot meal right now! 🍳";
        } else {
          replyText = `I'm riding along Central Avenue near the library building. Distance is around ${distance} km. See you in a few minutes! 🏍️`;
        }
      } else if (userMsg.toLowerCase().includes('gate') || userMsg.toLowerCase().includes('address') || userMsg.toLowerCase().includes('bell')) {
        replyText = "Got it! I will leave it by the security gate/reception as requested, or call you upon arriving.";
      } else if (userMsg.toLowerCase().includes('thank') || userMsg.toLowerCase().includes('thanks')) {
        replyText = "You're welcome! Enjoy your meal! Please rate me 5 stars if you liked the speed. 👍";
      }

      setChatMessages(prev => [...prev, { sender: 'rider', text: replyText, time: 'Just now' }]);
      playAlertSound(750);
    }, 1500);
  };

  // Convert seconds to MM:SS string
  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainder.toString().padStart(2, '0')}`;
  };

  // Coordinates mapping along route for animated SVG bike icon
  // Route coordinates mapping (from (60, 240) Canteen -> (140, 100) -> (280, 100) -> (360, 220) Destination)
  const getCoordinatesAtProgress = (pct) => {
    const points = [
      { x: 50, y: 220 },   // Origin: Canteen Block
      { x: 120, y: 130 },  // Library Avenue
      { x: 220, y: 100 },  // Academic Circle
      { x: 300, y: 170 },  // Hostel Gate Road
      { x: 370, y: 200 }   // Destination: Doorstep
    ];

    if (pct <= 0) return points[0];
    if (pct >= 100) return points[points.length - 1];

    const segmentCount = points.length - 1;
    const segmentIndex = Math.min(Math.floor((pct / 100) * segmentCount), segmentCount - 1);
    
    const segmentStart = points[segmentIndex];
    const segmentEnd = points[segmentIndex + 1];
    
    const segmentProgress = ((pct / 100) * segmentCount) - segmentIndex;
    
    return {
      x: segmentStart.x + (segmentEnd.x - segmentStart.x) * segmentProgress,
      y: segmentStart.y + (segmentEnd.y - segmentStart.y) * segmentProgress
    };
  };

  const riderPos = getCoordinatesAtProgress(pathProgress);

  return (
    <div style={{
      position: 'fixed',
      top: '65px',
      left: 0,
      right: 0,
      bottom: 0,
      background: 'var(--bg-primary)',
      zIndex: 990,
      display: 'flex',
      flexDirection: 'column',
      color: 'white',
      fontFamily: 'sans-serif'
    }}>
      {/* Top Header Navigation */}
      <header style={{
        background: '#0a0a0b',
        borderBottom: '1px solid var(--border-color)',
        padding: '16px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button 
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid var(--border-color)',
              color: 'white',
              borderRadius: '8px',
              padding: '8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            className="hover-glow"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>Delivery Tracking</h2>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Order ID: #{order.id} • Assigned Rider: Suman</p>
          </div>
        </div>
        
        {/* Dynamic status badge */}
        <span style={{
          background: activeStep === 3 ? 'var(--color-success-bg)' : 'rgba(255, 90, 0, 0.1)',
          color: activeStep === 3 ? 'var(--color-success)' : 'var(--color-primary)',
          border: '1px solid',
          borderColor: activeStep === 3 ? 'var(--color-success)' : 'var(--color-primary)',
          padding: '6px 16px',
          borderRadius: '9999px',
          fontSize: '0.8rem',
          fontWeight: 'bold',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}>
          {activeStep === 3 && <Check size={14} />}
          {activeStep === 0 && 'Order Placed'}
          {activeStep === 1 && 'Preparing Hot Meal'}
          {activeStep === 2 && 'Rider En Route'}
          {activeStep === 3 && 'Order Delivered'}
        </span>
      </header>

      {/* Main Track Workspace */}
      <div style={{
        flexGrow: 1,
        display: 'grid',
        gridTemplateColumns: '1fr 380px',
        height: 'calc(100vh - 140px)',
        overflow: 'hidden',
        '@media (max-width: 900px)': {
          gridTemplateColumns: '1fr',
          gridTemplateRows: '1fr auto'
        }
      }} className="tracking-workspace">
        
        {/* Live Vector Map View */}
        <div style={{ position: 'relative', overflow: 'hidden', background: '#0a0a0c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          
          <style>{`
            @keyframes pulse-map {
              0% { transform: scale(0.92); opacity: 0.9; }
              50% { transform: scale(1.22); opacity: 0.3; }
              100% { transform: scale(0.92); opacity: 0.9; }
            }
            @keyframes float-map {
              0% { transform: translateY(0px); }
              50% { transform: translateY(-5px); }
              100% { transform: translateY(0px); }
            }
            @keyframes dash-map {
              to {
                stroke-dashoffset: -40;
              }
            }
            .pulse-ring {
              transform-origin: center;
              animation: pulse-map 2.2s infinite ease-in-out;
            }
            .float-icon {
              animation: float-map 3s infinite ease-in-out;
            }
            .glowing-route {
              stroke-dasharray: 8, 4;
              animation: dash-map 2.5s linear infinite;
            }
          `}</style>

          {/* Custom Stylized Carbon SVG Map */}
          <svg 
            width="100%" 
            height="100%" 
            viewBox="0 0 500 350" 
            preserveAspectRatio="xMidYMid meet"
            style={{ maxWidth: '800px', maxHeight: '550px', background: '#0f0f12', borderRadius: '16px', border: '1px solid var(--border-color)', boxShadow: 'inset 0 0 40px rgba(0,0,0,0.8)' }}
          >
            {/* Grid Map Background Patterns */}
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.015)" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />

            {/* Simulated Campus Layout (Parks & Water) */}
            <path d="M 0 0 Q 120 40 180 0 L 220 0 L 160 80 Q 80 120 0 80 Z" fill="rgba(16, 185, 129, 0.03)" stroke="rgba(16, 185, 129, 0.08)" />
            <path d="M 380 0 Q 420 80 500 60 L 500 0 Z" fill="rgba(16, 185, 129, 0.03)" stroke="rgba(16, 185, 129, 0.08)" />
            
            {/* Water Body (Simulated Lake) */}
            <circle cx="440" cy="280" r="45" fill="rgba(59, 130, 246, 0.04)" stroke="rgba(59, 130, 246, 0.08)" />
            <text x="440" y="285" fill="rgba(255,255,255,0.07)" fontSize="10" textAnchor="middle" fontWeight="bold">Lakeview Park</text>

            {/* Stylized Street Layout Vectors */}
            <g stroke="rgba(255,255,255,0.035)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
              <path d="M 20 50 L 480 50" />
              <path d="M 50 20 L 50 330" />
              <path d="M 450 20 L 450 330" />
              <path d="M 20 300 L 480 300" />
              
              {/* Diagonals and Intersections */}
              <path d="M 50 220 L 120 130 L 220 100 L 300 170 L 370 200 L 450 200" />
              <path d="M 120 50 L 120 300" />
              <path d="M 300 50 L 300 300" />
            </g>

            {/* Active Campus Buildings and Blocks */}
            <g fill="#18181f" stroke="rgba(255,255,255,0.05)" strokeWidth="1">
              {/* Central Canteen */}
              <rect x="25" y="195" width="50" height="40" rx="6" />
              {/* Academic Block A */}
              <rect x="180" y="45" width="70" height="30" rx="4" />
              {/* Library Center */}
              <rect x="95" y="145" width="45" height="35" rx="5" />
              {/* Hostel Complex 3 */}
              <rect x="360" y="215" width="60" height="40" rx="6" />
            </g>
            
            {/* Building Text Labels */}
            <g fill="rgba(255,255,255,0.3)" fontSize="8" fontWeight="bold" textAnchor="middle">
              <text x="50" y="218">CANTEEN</text>
              <text x="215" y="63">ACADEMIC A</text>
              <text x="117" y="166">LIBRARY</text>
              <text x="390" y="238">HOSTEL 3</text>
            </g>

            {/* Glowing delivery route path (Background glow) */}
            <path 
              d="M 50 220 L 120 130 L 220 100 L 300 170 L 370 200" 
              fill="none" 
              stroke="rgba(255, 90, 0, 0.08)" 
              strokeWidth="6" 
              strokeLinecap="round"
            />
            
            {/* Real route path line (Orange dashed animated) */}
            <path 
              d="M 50 220 L 120 130 L 220 100 L 300 170 L 370 200" 
              fill="none" 
              stroke="var(--color-primary)" 
              strokeWidth="2.5" 
              strokeLinecap="round"
              className="glowing-route"
            />

            {/* Origin Marker (Canteen) */}
            <g transform="translate(50, 220)" className="float-icon">
              <circle r="12" fill="rgba(255, 90, 0, 0.15)" stroke="var(--color-primary)" strokeWidth="1.5" />
              <circle r="4" fill="var(--color-primary)" />
            </g>

            {/* Destination Doorstep Marker (Customer Address) */}
            <g transform="translate(370, 200)">
              {/* Pulsing indicator rings */}
              <circle r="22" fill="none" stroke="rgba(16, 185, 129, 0.4)" strokeWidth="1.5" className="pulse-ring" />
              <circle r="12" fill="rgba(16, 185, 129, 0.15)" stroke="var(--color-success)" strokeWidth="1.5" />
              <circle r="4" fill="var(--color-success)" />
            </g>

            {/* Animated Moving Rider Scooter Icon */}
            {activeStep > 0 && activeStep < 3 && (
              <g transform={`translate(${riderPos.x}, ${riderPos.y})`}>
                {/* Rider ambient glow halo */}
                <circle r="18" fill="rgba(255, 90, 0, 0.2)" stroke="rgba(255, 90, 0, 0.4)" strokeWidth="1" className="pulse-ring" />
                
                {/* Motorbike wrapper */}
                <g transform="translate(-12, -12)" fill="var(--color-primary)">
                  <circle cx="12" cy="12" r="11" fill="#121215" stroke="var(--color-primary)" strokeWidth="1.5" />
                  {/* Miniature motorcycle graphic icon */}
                  <path 
                    d="M 5 14 Q 7 9 12 9 C 14 9 16 11 18 11 Q 19 14 17 15" 
                    fill="none" 
                    stroke="white" 
                    strokeWidth="1.5" 
                  />
                  <circle cx="6" cy="14" r="2.5" fill="var(--color-primary)" />
                  <circle cx="16" cy="14" r="2.5" fill="var(--color-primary)" />
                </g>
              </g>
            )}

          </svg>

          {/* HUD Floating telemetry widgets on map */}
          <div style={{
            position: 'absolute',
            bottom: '20px',
            left: '20px',
            background: 'rgba(10, 10, 12, 0.85)',
            border: '1px solid var(--border-color)',
            padding: '12px 18px',
            borderRadius: '12px',
            display: 'flex',
            gap: '16px',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.6)'
          }}>
            <div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>EST. DELIVERY</div>
              <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--color-primary)', fontFamily: 'monospace' }}>
                {activeStep === 3 ? 'DELIVERED' : formatTime(etaSeconds)}
              </div>
            </div>
            <div style={{ width: '1px', background: 'var(--border-color)' }}></div>
            <div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>DISTANCE</div>
              <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'white', fontFamily: 'monospace' }}>{distance} km</div>
            </div>
            <div style={{ width: '1px', background: 'var(--border-color)' }}></div>
            <div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>SPEED</div>
              <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'white', fontFamily: 'monospace' }}>{speed} km/h</div>
            </div>
          </div>

          {/* Canteen info overlay */}
          <div style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            background: 'rgba(10, 10, 12, 0.85)',
            border: '1px solid var(--border-color)',
            padding: '8px 14px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.75rem',
            backdropFilter: 'blur(8px)'
          }}>
            <span style={{ width: '6px', height: '6px', background: 'var(--color-primary)', borderRadius: '50%' }}></span>
            Origin: **Central Canteen**
          </div>

          <div style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: 'rgba(10, 10, 12, 0.85)',
            border: '1px solid var(--border-color)',
            padding: '8px 14px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.75rem',
            backdropFilter: 'blur(8px)'
          }}>
            <span style={{ width: '6px', height: '6px', background: 'var(--color-success)', borderRadius: '50%' }}></span>
            Deliver to: **{order.deliveryAddress || 'Campus Doorstep'}**
          </div>

        </div>

        {/* Tracking Details & Rider Chat Sidebar */}
        <div style={{
          background: '#121215',
          borderLeft: '1px solid var(--border-color)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}>
          
          {/* Order Details & Route Progression Checklist */}
          <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '0.9rem', color: 'white', fontWeight: 'bold', marginBottom: '16px' }}>Progression Timeline</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', position: 'relative' }}>
              
              {/* Vertical line connector */}
              <div style={{
                position: 'absolute',
                left: '9px',
                top: '10px',
                bottom: '10px',
                width: '2px',
                background: 'rgba(255,255,255,0.05)',
                zIndex: 0
              }}></div>

              {[
                { label: 'Order Confirmed', time: order.timestamp, desc: 'Kitchen accepted order' },
                { label: 'Canteen Cooking', time: 'In Progress', desc: 'Prepping hot ingredients' },
                { label: 'Out for Delivery', time: 'Pending', desc: 'Rider Suman picked up packet' },
                { label: 'Arrived at Doorstep', time: 'Pending', desc: 'Collect fresh meals' }
              ].map((step, idx) => {
                const isPast = idx < activeStep;
                const isCurrent = idx === activeStep;
                
                return (
                  <div key={idx} style={{ display: 'flex', gap: '12px', zIndex: 1 }}>
                    <div style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      background: isPast ? 'var(--color-success-bg)' : isCurrent ? 'var(--color-primary-glow)' : '#18181f',
                      border: '2px solid',
                      borderColor: isPast ? 'var(--color-success)' : isCurrent ? 'var(--color-primary)' : 'rgba(255,255,255,0.05)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: isPast ? 'var(--color-success)' : 'var(--color-primary)',
                      fontSize: '10px',
                      fontWeight: 'bold',
                      transition: 'var(--transition-smooth)'
                    }}>
                      {isPast ? '✓' : idx + 1}
                    </div>
                    <div>
                      <div style={{ fontSize: '0.8rem', fontWeight: 'bold', color: isPast || isCurrent ? 'white' : 'var(--text-muted)' }}>
                        {step.label}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>{step.desc}</div>
                    </div>
                  </div>
                );
              })}

            </div>
          </div>

          {/* Rider Profile Card */}
          <div style={{ padding: '16px 20px', background: 'rgba(0,0,0,0.15)', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                background: 'var(--color-primary-glow)',
                border: '1px solid var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.2rem',
                color: 'white',
                fontWeight: 'bold'
              }}>
                S
              </div>
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'white', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  Suman Ghosh
                  <span style={{ fontSize: '0.7rem', color: '#fbbf24', background: 'rgba(251,191,36,0.1)', padding: '1px 6px', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '2px' }}>
                    <Star size={10} fill="#fbbf24" /> 4.9
                  </span>
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Honda Activa • WB-24-A-4832</div>
              </div>
            </div>

            {/* Quick action triggers */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                onClick={() => setChatOpen(true)}
                style={{
                  background: chatOpen ? 'var(--color-primary-glow)' : 'rgba(255,255,255,0.03)',
                  border: '1px solid',
                  borderColor: chatOpen ? 'var(--color-primary)' : 'var(--border-color)',
                  color: chatOpen ? 'var(--color-primary)' : 'white',
                  borderRadius: '50%',
                  width: '34px',
                  height: '34px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
                title="Message rider"
              >
                <MessageSquare size={16} />
              </button>
              <button 
                onClick={() => {
                  playAlertSound(600);
                  alert("Calling delivery partner Suman Ghosh at (+91 98765-43210)... Please check your phone handset.");
                }}
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--border-color)',
                  color: 'white',
                  borderRadius: '50%',
                  width: '34px',
                  height: '34px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
                title="Call rider"
              >
                <Phone size={16} />
              </button>
            </div>
          </div>

          {/* Rider Live Messaging Box */}
          <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
            <div style={{
              flexGrow: 1,
              overflowY: 'auto',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }} className="no-scrollbar">
              
              {chatMessages.map((msg, i) => (
                <div key={i} style={{
                  alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '80%',
                  background: msg.sender === 'user' ? 'var(--color-primary-glow)' : 'rgba(255,255,255,0.02)',
                  border: '1px solid',
                  borderColor: msg.sender === 'user' ? 'var(--color-primary)' : 'var(--border-color)',
                  color: 'white',
                  padding: '8px 12px',
                  borderRadius: msg.sender === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                  fontSize: '0.75rem',
                  lineHeight: '1.4'
                }}>
                  {msg.text}
                </div>
              ))}

            </div>

            {/* Quick Text presets */}
            <div style={{
              display: 'flex',
              gap: '4px',
              padding: '8px 16px',
              overflowX: 'auto',
              borderTop: '1px solid var(--border-color)',
              background: 'rgba(0,0,0,0.1)'
            }} className="no-scrollbar">
              {[
                { label: 'Where are you?', query: 'Where are you right now?' },
                { label: 'Leave at security', query: 'Please leave the food package at the security desk.' },
                { label: 'Thank you!', query: 'Thanks for the quick dispatch!' }
              ].map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setChatInput(p.query)}
                  style={{
                    padding: '4px 10px',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '9999px',
                    color: 'var(--text-secondary)',
                    fontSize: '0.65rem',
                    whiteSpace: 'nowrap',
                    cursor: 'pointer'
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Input message form */}
            <form onSubmit={handleSendChat} style={{
              padding: '12px 16px',
              borderTop: '1px solid var(--border-color)',
              background: '#0a0a0c',
              display: 'flex',
              gap: '8px',
              alignItems: 'center'
            }}>
              <input
                type="text"
                placeholder="Type text for Suman..."
                className="form-input"
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                style={{ width: '100%', height: '36px', fontSize: '0.75rem', borderRadius: '18px' }}
              />
              <button
                type="submit"
                style={{
                  background: 'transparent',
                  color: 'var(--color-primary)',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                <Send size={16} />
              </button>
            </form>
          </div>

        </div>

      </div>

      {/* Footer safe notice */}
      <footer style={{
        background: '#0a0a0b',
        borderTop: '1px solid var(--border-color)',
        padding: '12px 24px',
        textAlign: 'center',
        fontSize: '0.75rem',
        color: 'var(--text-muted)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '6px'
      }}>
        <ShieldCheck size={14} style={{ color: 'var(--color-success)' }} />
        Secure GPS telemetry synchronization active. Canteen partner is fully vaccinated.
      </footer>
    </div>
  );
}
