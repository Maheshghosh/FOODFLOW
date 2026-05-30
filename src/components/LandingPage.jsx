import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { QrCode, Clock, Award, ShieldCheck, Layers, ChevronRight, TrendingUp } from 'lucide-react';

export default function LandingPage({ setPortalView }) {
  const { totalOrdersToday, totalRevenueToday, orders } = useContext(AppContext);

  const pendingCount = orders.filter(o => o.status === 'New' || o.status === 'Preparing').length;
  const completedCount = orders.filter(o => o.status === 'Completed' || o.status === 'Ready').length;

  return (
    <div style={{ padding: '40px 24px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
      {/* Hero Section */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '40px',
        alignItems: 'center',
        marginBottom: '80px',
        '@media (max-width: 768px)': {
          gridTemplateColumns: '1fr',
          textAlign: 'center'
        }
      }} className="hero-section">
        <div>
          <span style={{
            background: 'var(--color-primary-glow)',
            color: 'var(--color-primary)',
            padding: '6px 16px',
            borderRadius: '9999px',
            fontSize: '0.85rem',
            fontWeight: '600',
            border: '1px solid var(--border-color-glow)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '20px'
          }}>
            <span style={{ width: '6px', height: '6px', background: 'var(--color-primary)', borderRadius: '50%', display: 'inline-block' }}></span>
            Smart Food Ordering Platform
          </span>
          <h1 style={{
            fontSize: '3.5rem',
            lineHeight: '1.1',
            color: '#fff',
            marginBottom: '20px',
            fontWeight: '800'
          }}>
            Skip Queue.<br />
            Order Fast.<br />
            <span style={{ color: 'var(--color-primary)' }}>Eat Smart.</span>
          </h1>
          <p style={{
            color: 'var(--text-secondary)',
            fontSize: '1.1rem',
            marginBottom: '32px',
            lineHeight: '1.6',
            maxWidth: '460px'
          }}>
            QR based ordering system for canteens, restaurants, and food courts. Scan, select your meal, pay instantly, and track your order status live.
          </p>
          <div style={{ display: 'flex', gap: '16px' }}>
            <button 
              className="btn-primary" 
              onClick={() => setPortalView('customer')}
              style={{ padding: '14px 32px', fontSize: '1rem' }}
            >
              Order Now <ChevronRight size={18} />
            </button>
            <button 
              className="btn-secondary"
              onClick={() => setPortalView('token')}
              style={{ padding: '14px 32px', fontSize: '1rem' }}
            >
              Scan QR <QrCode size={18} />
            </button>
          </div>
        </div>

        {/* Hero Image Container */}
        <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
          {/* Decorative glowing background */}
          <div style={{
            position: 'absolute',
            width: '350px',
            height: '350px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255, 90, 0, 0.15) 0%, transparent 70%)',
            filter: 'blur(30px)',
            zIndex: 0
          }}></div>

          <div className="floating" style={{ zIndex: 1, position: 'relative' }}>
            <img 
              src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80" 
              alt="Premium Burger" 
              style={{
                width: '100%',
                maxWidth: '440px',
                borderRadius: '24px',
                boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5), 0 0 30px rgba(255, 90, 0, 0.15)',
                border: '1px solid rgba(255, 255, 255, 0.05)'
              }}
            />
            {/* Overlay badge */}
            <div className="glass-card" style={{
              position: 'absolute',
              bottom: '20px',
              left: '-20px',
              padding: '12px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              borderLeft: '4px solid var(--color-primary)'
            }}>
              <div style={{ background: 'var(--color-primary-glow)', padding: '8px', borderRadius: '50%', color: 'var(--color-primary)' }}>
                <Clock size={20} />
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Delivery Time</div>
                <div style={{ fontSize: '1rem', fontWeight: 'bold', color: 'white' }}>~ 10 Mins</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Why Choose FoodFlow */}
      <div style={{ marginBottom: '80px' }}>
        <h2 style={{ fontSize: '2rem', textAlign: 'center', marginBottom: '40px', color: '#fff' }}>
          Why Choose <span style={{ color: 'var(--color-primary)' }}>FoodFlow?</span>
        </h2>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px'
        }}>
          {[
            { icon: <QrCode size={24} />, title: 'QR Ordering', desc: 'Scan, order and enjoy your food' },
            { icon: <Clock size={24} />, title: 'Live Token System', desc: 'Real-time token update system' },
            { icon: <Award size={24} />, title: 'AI Food Suggestion', desc: 'Get smart food recommendations' },
            { icon: <ShieldCheck size={24} />, title: 'Online Payment', desc: 'Secure & easy online payments' },
            { icon: <Layers size={24} />, title: 'Multi-Canteen', desc: 'Manage multiple canteens easily' }
          ].map((item, index) => (
            <div key={index} className="glass-card glow-card" style={{ padding: '24px', textAlign: 'center' }}>
              <div style={{
                color: 'var(--color-primary)',
                background: 'rgba(255, 90, 0, 0.08)',
                width: '50px',
                height: '50px',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px auto',
                border: '1px solid rgba(255, 90, 0, 0.15)'
              }}>
                {item.icon}
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '8px', color: 'white' }}>{item.title}</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Live Dashboard Preview */}
      <div className="glass-card" style={{ padding: '32px', borderLeft: '4px solid var(--color-primary)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h3 style={{ fontSize: '1.4rem', color: 'white', marginBottom: '4px' }}>Live Dashboard Preview</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Real-time statistics across all our connected outlets</p>
          </div>
          <span style={{
            background: 'rgba(16, 185, 129, 0.1)',
            color: 'var(--color-success)',
            padding: '6px 12px',
            borderRadius: '9999px',
            fontSize: '0.75rem',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <span style={{ width: '6px', height: '6px', background: 'var(--color-success)', borderRadius: '50%', display: 'inline-block' }}></span>
            Live Updates Active
          </span>
        </div>

        <div className="dashboard-grid">
          {[
            { label: 'Orders Today', value: totalOrdersToday, pct: '+18% from yesterday', color: 'var(--color-primary)' },
            { label: 'Pending Orders', value: pendingCount, pct: '+5% from yesterday', color: 'var(--color-warning)' },
            { label: 'Delivered', value: completedCount + 140, pct: '+20% from yesterday', color: 'var(--color-success)' },
            { label: 'Revenue', value: `₹${totalRevenueToday.toLocaleString()}`, pct: '+22% from yesterday', color: 'var(--color-primary)' }
          ].map((stat, i) => (
            <div key={i} style={{
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--border-color)',
              borderRadius: '12px',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{stat.label}</span>
              <span style={{ fontSize: '2rem', fontWeight: '800', color: stat.color, fontFamily: 'var(--font-display)' }}>
                {stat.value}
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-success)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <TrendingUp size={12} /> {stat.pct}
              </span>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: '32px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          Trusted by 500+ Colleges & Restaurants
        </div>
      </div>
    </div>
  );
}
