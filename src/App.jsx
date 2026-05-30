import React, { useState, useContext } from 'react';
import { AppProvider, AppContext } from './context/AppContext';
import LandingPage from './components/LandingPage';
import CustomerPortal from './components/CustomerPortal';
import KitchenPanel from './components/KitchenPanel';
import TokenDisplay from './components/TokenDisplay';
import AdminDashboard from './components/AdminDashboard';
import AuthPage from './components/AuthPage';
import { Store, Monitor, Play, ShieldAlert, Sparkles, Navigation, Lock, ShieldCheck, LogOut } from 'lucide-react';

function FoodFlowApp() {
  const [portalView, setPortalView] = useState('landing'); // 'landing', 'customer', 'kitchen', 'token', 'admin', 'login', 'register'
  const { currentUser, logoutUser } = useContext(AppContext);

  const handleLogout = () => {
    logoutUser();
    setPortalView('landing');
  };

  // Auth Protection Guard
  const renderProtectedRoute = (component, allowedRole) => {
    if (!currentUser) {
      return (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 'calc(100vh - 120px)',
          padding: '24px',
          background: 'var(--bg-primary)',
          textAlign: 'center'
        }}>
          <div className="glass-card" style={{
            maxWidth: '440px',
            padding: '40px 24px',
            border: '1px solid var(--border-color-glow)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '20px'
          }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: 'var(--color-primary-glow)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Lock size={32} />
            </div>
            <h2 style={{ fontSize: '1.4rem', color: 'white', fontWeight: 'bold' }}>Access Denied</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.6' }}>
              This section is reserved for canteens staff and dashboard operators. Please sign in with an authorized credentials to view live workflows.
            </p>
            <div style={{ display: 'flex', gap: '12px', width: '100%', marginTop: '10px' }}>
              <button 
                onClick={() => setPortalView('login')}
                className="btn-primary" 
                style={{ flexGrow: 1, justifyContent: 'center' }}
              >
                Sign In
              </button>
              <button 
                onClick={() => setPortalView('landing')}
                className="btn-secondary" 
                style={{ flexGrow: 1, justifyContent: 'center' }}
              >
                Back to Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (allowedRole && currentUser.role !== allowedRole) {
      return (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 'calc(100vh - 120px)',
          padding: '24px',
          background: 'var(--bg-primary)',
          textAlign: 'center'
        }}>
          <div className="glass-card" style={{
            maxWidth: '440px',
            padding: '40px 24px',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '20px'
          }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: 'rgba(239, 68, 68, 0.1)',
              color: 'var(--color-danger)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <ShieldAlert size={32} />
            </div>
            <h2 style={{ fontSize: '1.4rem', color: 'white', fontWeight: 'bold' }}>Admin Privileges Required</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.6' }}>
              You are signed in as a **Customer ({currentUser.name})**. This section requires Kitchen Staff or Admin privileges. Please log in with staff credentials to continue.
            </p>
            <div style={{ display: 'flex', gap: '12px', width: '100%', marginTop: '10px' }}>
              <button 
                onClick={handleLogout}
                className="btn-primary" 
                style={{ flexGrow: 1, justifyContent: 'center' }}
              >
                Switch Account
              </button>
              <button 
                onClick={() => setPortalView('customer')}
                className="btn-secondary" 
                style={{ flexGrow: 1, justifyContent: 'center' }}
              >
                Customer Portal
              </button>
            </div>
          </div>
        </div>
      );
    }

    return component;
  };

  const renderActiveView = () => {
    switch (portalView) {
      case 'landing':
        return <LandingPage setPortalView={setPortalView} />;
      case 'customer':
        return <CustomerPortal />;
      case 'kitchen':
        return renderProtectedRoute(<KitchenPanel />, 'admin');
      case 'token':
        return <TokenDisplay />;
      case 'admin':
        return renderProtectedRoute(<AdminDashboard setPortalView={setPortalView} />, 'admin');
      case 'login':
        return <AuthPage setPortalView={setPortalView} initialMode="login" />;
      case 'register':
        return <AuthPage setPortalView={setPortalView} initialMode="register" />;
      default:
        return <LandingPage setPortalView={setPortalView} />;
    }
  };

  return (
    <div className="app-container">
      {/* Sticky Premium View Portal Selector */}
      <header className="portal-selector">
        <div className="portal-brand" onClick={() => setPortalView('landing')} style={{ cursor: 'pointer' }}>
          <div className="brand-icon">F</div>
          <div>
            <h1 style={{ fontSize: '1.2rem', color: 'white', fontWeight: '800' }}>FoodFlow</h1>
            <span style={{ fontSize: '0.65rem', color: 'var(--color-primary)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '3px' }}>
              <Sparkles size={8} /> LIVE PIPELINE
            </span>
          </div>
        </div>

        {/* Portal switcher */}
        <nav className="portal-nav">
          {[
            { id: 'landing', label: 'Landing Page', icon: <Navigation size={14} /> },
            { id: 'customer', label: 'Customer Menu', icon: <Store size={14} /> },
            { id: 'kitchen', label: 'Kitchen Queue', icon: <Play size={14} /> },
            { id: 'token', label: 'Token Display', icon: <Monitor size={14} /> },
            { id: 'admin', label: 'Admin Panel', icon: <ShieldAlert size={14} /> }
          ].map(view => (
            <button
              key={view.id}
              onClick={() => setPortalView(view.id)}
              className={`portal-tab ${portalView === view.id ? 'active' : ''}`}
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              {view.icon}
              {view.label}
            </button>
          ))}
        </nav>

        {/* Header Auth Actions / Avatar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {currentUser ? (
            <>
              <div style={{ textAlign: 'right', '@media (max-width: 600px)': { display: 'none' } }}>
                <div style={{ fontSize: '0.75rem', color: 'white', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'flex-end' }}>
                  {currentUser.role === 'admin' && <ShieldCheck size={12} style={{ color: 'var(--color-primary)' }} />}
                  {currentUser.name}
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                  {currentUser.role === 'admin' ? 'Canteen Manager' : 'Customer Account'}
                </div>
              </div>
              
              <div 
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: currentUser.role === 'admin' ? 'var(--color-primary-glow)' : 'rgba(255,255,255,0.05)',
                  border: '1px solid',
                  borderColor: currentUser.role === 'admin' ? 'var(--color-primary)' : 'var(--border-color)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '0.85rem',
                  transition: 'var(--transition-smooth)'
                }}
              >
                {currentUser.name.charAt(0).toUpperCase()}
              </div>

              <button 
                onClick={handleLogout}
                className="btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
                title="Sign out of your account"
              >
                <LogOut size={12} /> Log Out
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                onClick={() => setPortalView('login')}
                className="btn-secondary" 
                style={{ padding: '6px 16px', fontSize: '0.8rem', borderRadius: '8px' }}
              >
                Sign In
              </button>
              <button 
                onClick={() => setPortalView('register')}
                className="btn-primary" 
                style={{ padding: '6px 16px', fontSize: '0.8rem', borderRadius: '8px', boxShadow: 'none' }}
              >
                Sign Up
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Dynamic View Workspace */}
      <main style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        {renderActiveView()}
      </main>

      {/* Persistent mini-footer for canteens */}
      <footer style={{
        background: '#0a0a0b',
        borderTop: '1px solid var(--border-color)',
        padding: '16px 24px',
        textAlign: 'center',
        fontSize: '0.8rem',
        color: 'var(--text-muted)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <span>© 2026 FoodFlow Systems Inc. All rights reserved.</span>
        <div style={{ display: 'flex', gap: '16px' }}>
          <a href="#privacy" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Privacy Policy</a>
          <a href="#terms" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Terms of Service</a>
          <a href="#support" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Contact Support</a>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <FoodFlowApp />
    </AppProvider>
  );
}
