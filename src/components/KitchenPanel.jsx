import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { Check, X, Clock, Play, Bell } from 'lucide-react';

export default function KitchenPanel() {
  const { orders, acceptOrder, rejectOrder, readyOrder, collectCash } = useContext(AppContext);
  const [selectedQueue, setSelectedQueue] = useState('All');
  const [liveTime, setLiveTime] = useState('');

  // Update Clock in Kitchen
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setLiveTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Audio Notification using Web Audio API (Advanced UI wow-factor!)
  const playDing = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5 note
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + 0.4);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.4);
    } catch (e) {
      console.log('Web Audio context not allowed or supported yet', e);
    }
  };

  // Play ding on new order arrival
  useEffect(() => {
    const newOrders = orders.filter(o => o.status === 'New');
    if (newOrders.length > 0) {
      playDing();
    }
  }, [orders]);

  // Filtering orders
  const newOrders = orders.filter(o => o.status === 'New');
  const preparingOrders = orders.filter(o => o.status === 'Preparing');
  const readyOrders = orders.filter(o => o.status === 'Ready');
  const completedOrders = orders.filter(o => o.status === 'Completed');

  const getFilteredQueue = () => {
    switch (selectedQueue) {
      case 'New': return newOrders;
      case 'Preparing': return preparingOrders;
      case 'Ready': return readyOrders;
      case 'Completed': return completedOrders;
      default: return orders.filter(o => o.status !== 'Rejected');
    }
  };

  const getQueueCount = (status) => {
    return orders.filter(o => o.status === status).length;
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', minHeight: 'calc(100vh - 65px)', background: 'var(--bg-primary)' }}>
      {/* Kitchen Sidebar */}
      <div style={{
        background: '#121215',
        borderRight: '1px solid var(--border-color)',
        padding: '20px 12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px'
      }}>
        <div>
          <h2 style={{ fontSize: '1.2rem', color: 'white', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '8px', height: '8px', background: 'var(--color-primary)', borderRadius: '50%' }}></span>
            Kitchen Panel
          </h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
            <Clock size={12} /> {liveTime || '10:30 AM'}
          </span>
        </div>

        {/* Tab Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {[
            { id: 'All', label: 'All Orders', count: orders.filter(o => o.status !== 'Rejected').length },
            { id: 'New', label: 'New Orders', count: getQueueCount('New'), highlight: 'var(--color-primary)' },
            { id: 'Preparing', label: 'Preparing', count: getQueueCount('Preparing'), highlight: 'var(--color-warning)' },
            { id: 'Ready', label: 'Ready', count: getQueueCount('Ready'), highlight: 'var(--color-success)' },
            { id: 'Completed', label: 'Completed', count: getQueueCount('Completed') }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setSelectedQueue(tab.id)}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px 16px',
                borderRadius: '8px',
                background: selectedQueue === tab.id ? 'rgba(255, 255, 255, 0.04)' : 'transparent',
                color: selectedQueue === tab.id ? 'white' : 'var(--text-secondary)',
                fontWeight: selectedQueue === tab.id ? '600' : '400',
                borderLeft: selectedQueue === tab.id ? '3px solid var(--color-primary)' : '3px solid transparent',
                fontSize: '0.9rem',
                textAlign: 'left'
              }}
            >
              <span>{tab.label}</span>
              {tab.count > 0 && (
                <span style={{
                  background: tab.highlight || 'rgba(255, 255, 255, 0.08)',
                  color: tab.highlight ? 'black' : 'var(--text-primary)',
                  fontWeight: 'bold',
                  padding: '2px 8px',
                  borderRadius: '10px',
                  fontSize: '0.75rem'
                }}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Test Audio Alert Button */}
        <div style={{ marginTop: 'auto', padding: '10px' }}>
          <button 
            className="btn-secondary" 
            onClick={playDing} 
            style={{ width: '100%', fontSize: '0.8rem', padding: '8px', borderRadius: '8px', justifyContent: 'center' }}
          >
            <Bell size={14} /> Test Kitchen Ding
          </button>
        </div>
      </div>

      {/* Main Order Pipeline Workspace */}
      <div style={{ padding: '24px', overflowY: 'auto', maxHeight: 'calc(100vh - 65px)' }}>
        {/* Workspace views split depending on selected filter */}
        {selectedQueue === 'All' ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            
            {/* COLUMN 1: NEW ORDERS */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ color: 'white', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-primary)' }}></span>
                  New Orders
                </h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{newOrders.length} Tickets</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {newOrders.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', background: 'rgba(255, 255, 255, 0.01)', border: '1px dashed var(--border-color)', borderRadius: '12px', color: 'var(--text-muted)' }}>
                    No pending new orders
                  </div>
                ) : (
                  newOrders.map(order => (
                    <OrderTicketCard key={order.id} order={order} type="New" onAccept={acceptOrder} onReject={rejectOrder} onCollectCash={collectCash} />
                  ))
                )}
              </div>
            </div>

            {/* COLUMN 2: PREPARING */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ color: 'white', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-warning)' }}></span>
                  Preparing Orders
                </h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{preparingOrders.length} Cooking</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {preparingOrders.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', background: 'rgba(255, 255, 255, 0.01)', border: '1px dashed var(--border-color)', borderRadius: '12px', color: 'var(--text-muted)' }}>
                    No meals currently preparing
                  </div>
                ) : (
                  preparingOrders.map(order => (
                    <OrderTicketCard key={order.id} order={order} type="Preparing" onReady={readyOrder} onCollectCash={collectCash} />
                  ))
                )}
              </div>
            </div>

          </div>
        ) : (
          /* SINGLE DETAILED VIEW (Filtered list) */
          <div>
            <h3 style={{ color: 'white', fontSize: '1.2rem', marginBottom: '20px' }}>
              {selectedQueue} Queue ({getFilteredQueue().length})
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
              {getFilteredQueue().map(order => (
                <OrderTicketCard
                  key={order.id}
                  order={order}
                  type={order.status}
                  onAccept={acceptOrder}
                  onReject={rejectOrder}
                  onReady={readyOrder}
                  onCollectCash={collectCash}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Sub-component for individual Order Card
function OrderTicketCard({ order, type, onAccept, onReject, onReady, onCollectCash }) {
  const getBadgeStyle = (status) => {
    switch (status) {
      case 'New': return { bg: 'rgba(255, 90, 0, 0.1)', color: 'var(--color-primary)' };
      case 'Preparing': return { bg: 'rgba(245, 158, 11, 0.1)', color: 'var(--color-warning)' };
      case 'Ready': return { bg: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)' };
      default: return { bg: 'rgba(255, 255, 255, 0.04)', color: 'var(--text-secondary)' };
    }
  };

  const badge = getBadgeStyle(order.status);

  return (
    <div className="glass-card" style={{ padding: '16px', position: 'relative', borderLeft: `4px solid ${badge.color}` }}>
      {/* Card Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div>
          <span style={{ fontSize: '1rem', fontWeight: 'bold', color: 'white', marginRight: '8px' }}>#{order.id}</span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{order.timestamp}</span>
        </div>
        <span style={{
          background: badge.bg,
          color: badge.color,
          padding: '2px 8px',
          borderRadius: '4px',
          fontSize: '0.75rem',
          fontWeight: 'bold'
        }}>
          {order.status}
        </span>
      </div>

      {/* Ticket Items */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
        {order.items.map((item, idx) => (
          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
            <span style={{ color: 'var(--text-primary)', fontWeight: '500' }}>
              {item.name} <span style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>x {item.quantity}</span>
            </span>
          </div>
        ))}
      </div>

      {/* Customer Name and Payment details */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
        <span>Customer: <strong>{order.customerName}</strong></span>
        <span>Total: <strong>₹{order.total}</strong></span>
      </div>

      {/* COD Payment Status Notice */}
      {order.paymentMethod === 'COD' && (
        <div style={{
          padding: '8px 12px',
          borderRadius: '8px',
          fontSize: '0.8rem',
          fontWeight: 'bold',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: order.paymentStatus === 'Pending' ? 'rgba(255, 90, 0, 0.1)' : 'rgba(16, 185, 129, 0.1)',
          color: order.paymentStatus === 'Pending' ? 'var(--color-primary)' : 'var(--color-success)',
          border: order.paymentStatus === 'Pending' ? '1px solid rgba(255, 90, 0, 0.25)' : '1px solid rgba(16, 185, 129, 0.25)'
        }}>
          {order.paymentStatus === 'Pending' ? (
            <>
              <span>💵 COLLECT CASH: ₹{order.total}</span>
              {onCollectCash && (
                <button
                  onClick={() => onCollectCash(order.id)}
                  style={{
                    marginLeft: 'auto',
                    background: 'var(--color-primary)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '2px 8px',
                    fontSize: '0.7rem',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    boxShadow: '0 0 10px rgba(255, 90, 0, 0.4)'
                  }}
                  className="pulse-glow"
                >
                  Paid
                </button>
              )}
            </>
          ) : (
            <>
              <span>✓ COD Cash Collected (Paid)</span>
            </>
          )}
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: '8px' }}>
        {type === 'New' && (
          <>
            <button
              onClick={() => onAccept(order.id)}
              className="btn-primary"
              style={{
                flexGrow: 1,
                padding: '6px 12px',
                fontSize: '0.8rem',
                borderRadius: '6px',
                justifyContent: 'center',
                background: 'var(--color-primary)',
                boxShadow: 'none'
              }}
            >
              <Check size={14} /> Accept
            </button>
            <button
              onClick={() => onReject(order.id)}
              className="btn-secondary"
              style={{
                flexGrow: 1,
                padding: '6px 12px',
                fontSize: '0.8rem',
                borderRadius: '6px',
                justifyContent: 'center'
              }}
            >
              <X size={14} /> Reject
            </button>
          </>
        )}

        {type === 'Preparing' && (
          <button
            onClick={() => onReady(order.id)}
            style={{
              width: '100%',
              background: 'var(--color-success)',
              color: 'black',
              fontWeight: 'bold',
              borderRadius: '6px',
              padding: '8px',
              fontSize: '0.8rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <Play size={14} /> Mark Ready
          </button>
        )}
        
        {order.status === 'Ready' && (
          <div style={{ fontSize: '0.8rem', color: 'var(--color-success)', fontWeight: '500', width: '100%', textAlign: 'center', padding: '4px' }}>
            ✓ Ready on Serving Display
          </div>
        )}
        
        {order.status === 'Completed' && (
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', width: '100%', textAlign: 'center', padding: '4px' }}>
            ✓ Collected by Customer
          </div>
        )}
      </div>
    </div>
  );
}
