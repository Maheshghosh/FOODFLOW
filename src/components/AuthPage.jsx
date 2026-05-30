import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { Mail, Lock, User, ShieldAlert, Sparkles, UserPlus, LogIn, Check } from 'lucide-react';

export default function AuthPage({ setPortalView, initialMode = 'login' }) {
  const { loginUser, registerUser } = useContext(AppContext);
  const [mode, setMode] = useState(initialMode); // 'login' or 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer'); // 'customer' or 'admin'
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (mode === 'login') {
      const res = await loginUser(email, password);
      if (res.success) {
        setSuccessMsg(`Welcome back, ${res.user.name}! Logging in...`);
        setTimeout(() => {
          if (res.user.role === 'admin') {
            setPortalView('admin');
          } else {
            setPortalView('customer');
          }
        }, 1200);
      } else {
        setErrorMsg(res.message);
      }
    } else {
      if (!name) {
        setErrorMsg('Please enter your name.');
        return;
      }
      const res = await registerUser(name, email, password, role);
      if (res.success) {
        setSuccessMsg(`Account created successfully! Welcome, ${res.user.name}.`);
        setTimeout(() => {
          if (res.user.role === 'admin') {
            setPortalView('admin');
          } else {
            setPortalView('customer');
          }
        }, 1200);
      } else {
        setErrorMsg(res.message);
      }
    }
  };

  const fillDemoCreds = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setErrorMsg('');
  };

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 'calc(100vh - 120px)',
      padding: '24px',
      position: 'relative'
    }}>
      {/* Dynamic glow in backgrounds */}
      <div style={{
        position: 'absolute',
        width: '300px',
        height: '300px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(255, 90, 0, 0.1) 0%, transparent 70%)',
        filter: 'blur(40px)',
        top: '20%',
        left: '30%',
        zIndex: 0
      }}></div>

      <div className="glass-card glow-card" style={{
        width: '100%',
        maxWidth: '420px',
        padding: '32px',
        zIndex: 1,
        border: '1px solid var(--border-color-glow)',
        boxShadow: '0 20px 40px rgba(0,0,0,0.8), 0 0 25px rgba(255, 90, 0, 0.15)'
      }}>
        {/* Title branding */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{
            width: '48px',
            height: '48px',
            background: 'var(--color-primary)',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: '1.4rem',
            color: 'white',
            margin: '0 auto 12px auto',
            boxShadow: '0 4px 12px rgba(255, 90, 0, 0.4)'
          }}>
            F
          </div>
          <h2 style={{ fontSize: '1.6rem', color: 'white', fontWeight: '800' }}>
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>
            {mode === 'login' ? 'Sign in to access your FoodFlow profile' : 'Register to order food and track tokens'}
          </p>
        </div>

        {/* Form alerts */}
        {errorMsg && (
          <div style={{
            background: 'var(--color-danger-bg)',
            border: '1px solid var(--color-danger)',
            color: 'var(--color-danger)',
            padding: '10px 14px',
            borderRadius: '8px',
            fontSize: '0.8rem',
            marginBottom: '16px',
            textAlign: 'center'
          }}>
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div style={{
            background: 'var(--color-success-bg)',
            border: '1px solid var(--color-success)',
            color: 'var(--color-success)',
            padding: '10px 14px',
            borderRadius: '8px',
            fontSize: '0.8rem',
            marginBottom: '16px',
            textAlign: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px'
          }}>
            <Check size={16} /> {successMsg}
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {mode === 'register' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Full Name</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  className="form-input"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  style={{ width: '100%', paddingLeft: '40px' }}
                />
                <User size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Email Address</label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                required
                placeholder="name@example.com"
                className="form-input"
                value={email}
                onChange={e => setEmail(e.target.value)}
                style={{ width: '100%', paddingLeft: '40px' }}
              />
              <Mail size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                required
                placeholder="••••••••"
                className="form-input"
                value={password}
                onChange={e => setPassword(e.target.value)}
                style={{ width: '100%', paddingLeft: '40px' }}
              />
              <Lock size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
            </div>
          </div>

          {mode === 'register' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Register Role</label>
              <select
                className="form-input"
                value={role}
                onChange={e => setRole(e.target.value)}
                style={{ width: '100%', background: '#121215' }}
              >
                <option value="customer">Customer User</option>
                <option value="admin">Admin & Staff</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            className="btn-primary pulse-glow"
            style={{ width: '100%', padding: '12px', borderRadius: '8px', justifyContent: 'center', marginTop: '10px' }}
          >
            {mode === 'login' ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><LogIn size={18} /> Sign In</span>
            ) : (
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><UserPlus size={18} /> Create Profile</span>
            )}
          </button>
        </form>

        {/* Toggle Mode */}
        <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.85rem' }}>
          {mode === 'login' ? (
            <span style={{ color: 'var(--text-secondary)' }}>
              Don't have an account?{' '}
              <button
                onClick={() => { setMode('register'); setErrorMsg(''); }}
                style={{ background: 'transparent', color: 'var(--color-primary)', fontWeight: 'bold' }}
              >
                Sign Up
              </button>
            </span>
          ) : (
            <span style={{ color: 'var(--text-secondary)' }}>
              Already have an account?{' '}
              <button
                onClick={() => { setMode('login'); setErrorMsg(''); }}
                style={{ background: 'transparent', color: 'var(--color-primary)', fontWeight: 'bold' }}
              >
                Login
              </button>
            </span>
          )}
        </div>

        {/* Quick Demo Credentials Box */}
        <div style={{
          marginTop: '24px',
          padding: '16px',
          borderRadius: '12px',
          border: '1px dashed var(--border-color)',
          background: 'rgba(255,255,255,0.01)',
          textAlign: 'left'
        }}>
          <h4 style={{ fontSize: '0.8rem', color: 'white', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
            <ShieldAlert size={14} style={{ color: 'var(--color-primary)' }} />
            Demo Accounts (Click to Fill)
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button
              onClick={() => fillDemoCreds('customer@example.com', 'password')}
              style={{
                background: 'rgba(255,255,255,0.03)',
                padding: '8px 10px',
                borderRadius: '6px',
                textAlign: 'left',
                border: '1px solid var(--border-color)',
                width: '100%',
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.75rem',
                color: 'var(--text-secondary)'
              }}
              className="hover-glow"
            >
              <span>Customer: <strong>customer@example.com</strong></span>
              <span style={{ color: 'var(--color-primary)' }}>Fill</span>
            </button>
            <button
              onClick={() => fillDemoCreds('admin@foodflow.com', 'admin')}
              style={{
                background: 'rgba(255,255,255,0.03)',
                padding: '8px 10px',
                borderRadius: '6px',
                textAlign: 'left',
                border: '1px solid var(--border-color)',
                width: '100%',
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.75rem',
                color: 'var(--text-secondary)'
              }}
              className="hover-glow"
            >
              <span>Admin: <strong>admin@foodflow.com</strong></span>
              <span style={{ color: 'var(--color-primary)' }}>Fill</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
