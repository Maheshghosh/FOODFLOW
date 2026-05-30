import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  LayoutDashboard, Settings, ClipboardList, Users, Store, 
  BarChart3, LogOut, Edit2, Trash2, Plus, X, Check, Save, 
  ToggleLeft, ToggleRight, Landmark, Tag, TrendingUp, DollarSign, 
  UtensilsCrossed, UserCheck, ShieldCheck, Play, Brain, Sparkles 
} from 'lucide-react';

export default function AdminDashboard({ setPortalView }) {
  const {
    menuItems,
    orders,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    totalOrdersToday,
    totalRevenueToday,
    activeUsersToday,
    logoutUser,
    users,
    setUsers,
    deliveryCharge,
    setDeliveryCharge,
    promoCodeString,
    setPromoCodeString,
    discountPercentConfig,
    setDiscountPercentConfig,
    outletName,
    setOutletName,
    acceptOrder,
    rejectOrder,
    readyOrder,
    collectCash,
    toggleCanteen,
    toggleUserRole,
    saveSettings,
    canteens,
    setOrders
  } = useContext(AppContext);

  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'menu', 'orders', 'users', 'canteens', 'analytics', 'settings'
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  
  // Menu CRUD States
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('Burger');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemImg, setNewItemImg] = useState('');
  const [editingItem, setEditingItem] = useState(null);

  // Orders Filter State
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');

  // CanteenAI Integration States
  const [aiInsights, setAiInsights] = useState([]);
  const [aiPredictions, setAiPredictions] = useState([]);
  const [aiRecommendations, setAiRecommendations] = useState([]);
  const [aiInsightLoading, setAiInsightLoading] = useState(false);

  useEffect(() => {
    if (activeTab === 'analytics') {
      setAiInsightLoading(true);
      fetch('/api/ai/forecast', { method: 'POST' })
        .then(res => res.json())
        .then(data => {
          setAiInsights(data.insights || []);
          setAiPredictions(data.predictions || []);
          setAiRecommendations(data.recommendations || []);
        })
        .catch(err => console.error('Error fetching AI insights:', err))
        .finally(() => setAiInsightLoading(false));
    }
  }, [activeTab, orders]);



  // Local Settings configuration form fields
  const [localOutletName, setLocalOutletName] = useState(outletName);
  const [localDeliveryCharge, setLocalDeliveryCharge] = useState(deliveryCharge);
  const [localPromoCode, setLocalPromoCode] = useState(promoCodeString);
  const [localDiscountPercent, setLocalDiscountPercent] = useState(discountPercentConfig);
  const [settingsSuccess, setSettingsSuccess] = useState('');

  // Dashboard Stats
  const itemsCount = menuItems.length;

  const handleCreateItem = (e) => {
    e.preventDefault();
    if (!newItemName || !newItemPrice) return;
    
    addMenuItem({
      name: newItemName,
      price: parseFloat(newItemPrice),
      category: newItemCategory,
      description: newItemDesc || `${newItemName} delicious food item`,
      image: newItemImg || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80',
      popular: false
    });

    // Reset fields
    setNewItemName('');
    setNewItemPrice('');
    setNewItemCategory('Burger');
    setNewItemDesc('');
    setNewItemImg('');
    setShowAddModal(false);
  };

  const handleStartEdit = (item) => {
    setEditingItem(item);
    setShowEditModal(true);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingItem.name || !editingItem.price) return;
    updateMenuItem(editingItem);
    setShowEditModal(false);
    setEditingItem(null);
  };

  const handleDeleteItem = (itemId) => {
    if (confirm('Are you sure you want to delete this menu item?')) {
      deleteMenuItem(itemId);
    }
  };

  // Canteen toggler
  const handleToggleCanteen = (canteenId) => {
    toggleCanteen(canteenId);
  };

  // User role toggler
  const handleToggleUserRole = (email) => {
    toggleUserRole(email);
  };

  // Settings Save handler
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    const success = await saveSettings({
      outletName: localOutletName,
      deliveryCharge: parseInt(localDeliveryCharge),
      promoCodeString: localPromoCode.toUpperCase(),
      discountPercentConfig: parseInt(localDiscountPercent)
    });
    
    if (success) {
      setSettingsSuccess('Configurations saved successfully!');
      setTimeout(() => setSettingsSuccess(''), 2000);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', minHeight: 'calc(100vh - 65px)', background: 'var(--bg-primary)' }}>
      {/* Admin Sidebar Navigation */}
      <div style={{
        background: '#121215',
        borderRight: '1px solid var(--border-color)',
        padding: '24px 12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '32px'
      }}>
        <div>
          <h2 style={{ fontSize: '1.2rem', color: 'white', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '8px', height: '8px', background: 'var(--color-primary)', borderRadius: '50%' }}></span>
            Admin Portal
          </h2>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Canteen Management</span>
        </div>

        {/* Dynamic Navigation tabs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {[
            { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
            { id: 'menu', label: 'Menu Management', icon: <UtensilsCrossed size={18} /> },
            { id: 'orders', label: 'Orders Queue', icon: <ClipboardList size={18} /> },
            { id: 'users', label: 'Users & Staff', icon: <Users size={18} /> },
            { id: 'canteens', label: 'Canteens', icon: <Store size={18} /> },
            { id: 'analytics', label: 'Analytics Reports', icon: <BarChart3 size={18} /> },
            { id: 'settings', label: 'Settings Section', icon: <Settings size={18} /> }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: '8px',
                background: activeTab === tab.id ? 'rgba(255, 255, 255, 0.04)' : 'transparent',
                color: activeTab === tab.id ? 'white' : 'var(--text-secondary)',
                fontWeight: activeTab === tab.id ? '600' : '400',
                borderLeft: activeTab === tab.id ? '3px solid var(--color-primary)' : '3px solid transparent',
                fontSize: '0.9rem',
                textAlign: 'left'
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        <button 
          onClick={() => {
            logoutUser();
            setPortalView('landing');
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 16px',
            background: 'transparent',
            color: 'var(--color-danger)',
            fontSize: '0.9rem',
            textAlign: 'left',
            marginTop: 'auto',
            border: 'none',
            cursor: 'pointer'
          }}
        >
          <LogOut size={18} /> Logout
        </button>
      </div>

      {/* Admin Content Area */}
      <div style={{ padding: '32px', overflowY: 'auto', maxHeight: 'calc(100vh - 65px)' }}>
        
        {/* TAB 1: OVERVIEW DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div>
              <h1 style={{ fontSize: '1.8rem', color: 'white' }}>Admin Dashboard</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Real-time statistics across all connected outlets</p>
            </div>

            {/* Metric KPI cards */}
            <div className="dashboard-grid">
              {[
                { label: 'Total Orders', value: totalOrdersToday + 368, subtext: '+16% from yesterday', color: 'var(--color-primary)' },
                { label: 'Total Revenue', value: `₹${(totalRevenueToday + 12000).toLocaleString()}`, subtext: '+22% from yesterday', color: 'var(--color-success)' },
                { label: 'Active Users', value: activeUsersToday, subtext: '+18% from yesterday', color: 'var(--color-warning)' },
                { label: 'Food Items', value: itemsCount, subtext: '+8% this month', color: 'var(--color-primary)' }
              ].map((stat, i) => (
                <div key={i} className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{stat.label}</span>
                  <span style={{ fontSize: '2.2rem', fontWeight: '800', color: stat.color, fontFamily: 'var(--font-display)' }}>
                    {stat.value}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-success)' }}>
                    {stat.subtext}
                  </span>
                </div>
              ))}
            </div>

            {/* Sales Chart & Most Ordered Split */}
            <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '24px' }} className="admin-split-layout">
              {/* Sales Overview Custom Chart */}
              <div className="glass-card" style={{ padding: '24px' }}>
                <h3 style={{ fontSize: '1.1rem', color: 'white', marginBottom: '20px' }}>Sales Overview</h3>
                
                <div style={{ height: '240px', width: '100%', position: 'relative' }}>
                  <svg viewBox="0 0 500 200" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                    <defs>
                      <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.4"/>
                        <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.0"/>
                      </linearGradient>
                    </defs>

                    <line x1="40" y1="20" x2="480" y2="20" stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
                    <line x1="40" y1="60" x2="480" y2="60" stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
                    <line x1="40" y1="100" x2="480" y2="100" stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
                    <line x1="40" y1="140" x2="480" y2="140" stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
                    <line x1="40" y1="180" x2="480" y2="180" stroke="rgba(255,255,255,0.1)" />

                    <path
                      d="M 40 180 L 100 140 L 160 160 L 220 110 L 280 90 L 340 70 L 400 40 L 480 30"
                      fill="none"
                      stroke="var(--color-primary)"
                      strokeWidth="3"
                    />

                    <path
                      d="M 40 180 L 100 140 L 160 160 L 220 110 L 280 90 L 340 70 L 400 40 L 480 30 L 480 180 Z"
                      fill="url(#chartGlow)"
                    />

                    <circle cx="40" cy="180" r="4" fill="var(--color-primary)" />
                    <circle cx="100" cy="140" r="4" fill="var(--color-primary)" />
                    <circle cx="160" cy="160" r="4" fill="var(--color-primary)" />
                    <circle cx="220" cy="110" r="4" fill="var(--color-primary)" />
                    <circle cx="280" cy="90" r="4" fill="var(--color-primary)" />
                    <circle cx="340" cy="70" r="4" fill="var(--color-primary)" />
                    <circle cx="400" cy="40" r="4" fill="var(--color-primary)" />
                    <circle cx="480" cy="30" r="5" fill="#fff" stroke="var(--color-primary)" strokeWidth="2" />

                    <text x="40" y="195" fill="var(--text-muted)" fontSize="10" textAnchor="middle">Mon</text>
                    <text x="100" y="195" fill="var(--text-muted)" fontSize="10" textAnchor="middle">Tue</text>
                    <text x="160" y="195" fill="var(--text-muted)" fontSize="10" textAnchor="middle">Wed</text>
                    <text x="220" y="195" fill="var(--text-muted)" fontSize="10" textAnchor="middle">Thu</text>
                    <text x="280" y="195" fill="var(--text-muted)" fontSize="10" textAnchor="middle">Fri</text>
                    <text x="340" y="195" fill="var(--text-muted)" fontSize="10" textAnchor="middle">Sat</text>
                    <text x="400" y="195" fill="var(--text-muted)" fontSize="10" textAnchor="middle">Sun</text>
                  </svg>
                </div>
              </div>

              {/* Popular Items Panel */}
              <div className="glass-card" style={{ padding: '24px' }}>
                <h3 style={{ fontSize: '1.1rem', color: 'white', marginBottom: '20px' }}>Most Ordered Items</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {[
                    { name: 'Burger Combo', count: '120 Orders', img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=100&q=80' },
                    { name: 'Chicken Roll', count: '98 Orders', img: 'https://images.unsplash.com/photo-1626700051175-6518c4793f06?w=100&q=80' },
                    { name: 'Veg Pizza', count: '75 Orders', img: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=100&q=80' },
                    { name: 'Cold Coffee', count: '65 Orders', img: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=100&q=80' }
                  ].map((item, index) => (
                    <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <img src={item.img} alt={item.name} style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }} />
                        <div>
                          <div style={{ fontSize: '0.9rem', color: 'white', fontWeight: '500' }}>{item.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Popular</div>
                        </div>
                      </div>
                      <span style={{ fontSize: '0.85rem', color: 'var(--color-primary)', fontWeight: 'bold' }}>{item.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MENU CRUD MANAGEMENT */}
        {activeTab === 'menu' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h1 style={{ fontSize: '1.8rem', color: 'white' }}>Menu Management</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Configure dish prices, stock status, or add new delicacies</p>
              </div>
              <button onClick={() => setShowAddModal(true)} className="btn-primary" style={{ padding: '8px 20px', borderRadius: '8px', fontSize: '0.85rem' }}>
                <Plus size={16} /> Add New Item
              </button>
            </div>

            <div className="admin-table-container glass-card">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {menuItems.map(item => (
                    <tr key={item.id}>
                      <td>
                        <img src={item.image} alt={item.name} style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover' }} />
                      </td>
                      <td>
                        <div style={{ fontWeight: 'bold', color: 'white' }}>{item.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.description}</div>
                      </td>
                      <td>{item.category}</td>
                      <td style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>₹{item.price}</td>
                      <td>
                        <span className={item.status === 'Active' ? 'badge-active' : 'badge-inactive'}>
                          {item.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button onClick={() => handleStartEdit(item)} style={{ background: 'transparent', color: 'var(--text-secondary)', padding: '6px' }} className="hover-glow">
                            <Edit2 size={16} />
                          </button>
                          <button onClick={() => handleDeleteItem(item.id)} style={{ background: 'transparent', color: 'var(--color-danger)', padding: '6px' }}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: ORDERS QUEUE HISTORY */}
        {activeTab === 'orders' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <h1 style={{ fontSize: '1.8rem', color: 'white' }}>Orders Queue Tracker</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Real-time historical order tracker with direct status dispatches</p>
              </div>
              
              {/* Filter Pills */}
              <div style={{ display: 'flex', gap: '8px', background: 'rgba(255,255,255,0.03)', padding: '4px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                {['All', 'New', 'Preparing', 'Ready', 'Completed', 'Rejected'].map(filt => (
                  <button
                    key={filt}
                    onClick={() => setOrderStatusFilter(filt)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '8px',
                      fontSize: '0.8rem',
                      fontWeight: '500',
                      background: orderStatusFilter === filt ? 'var(--color-primary)' : 'transparent',
                      color: orderStatusFilter === filt ? 'white' : 'var(--text-secondary)'
                    }}
                  >
                    {filt}
                  </button>
                ))}
              </div>
            </div>

            <div className="admin-table-container glass-card">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Token ID</th>
                    <th>Customer</th>
                    <th>Dishes Order</th>
                    <th>Timestamp</th>
                    <th>Bill Value</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Pipeline Action</th>
                  </tr>
                </thead>
                <tbody>
                  {orders
                    .filter(o => orderStatusFilter === 'All' || o.status === orderStatusFilter)
                    .map(order => {
                      const orderString = order.items.map(it => `${it.name} x${it.quantity}`).join(', ');
                      return (
                        <tr key={order.id}>
                          <td style={{ fontWeight: 'bold', color: 'var(--color-primary)' }}>#{order.id}</td>
                          <td>{order.customerName}</td>
                          <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{orderString}</td>
                          <td>{order.timestamp}</td>
                          <td style={{ fontWeight: 'bold' }}>₹{order.total}</td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              <span style={{ fontSize: '0.85rem', color: 'white', fontWeight: '500' }}>{order.paymentMethod || 'UPI'}</span>
                              <span style={{
                                background: order.paymentStatus === 'Paid' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255, 90, 0, 0.1)',
                                color: order.paymentStatus === 'Paid' ? 'var(--color-success)' : 'var(--color-primary)',
                                padding: '2px 8px',
                                borderRadius: '4px',
                                fontSize: '0.7rem',
                                fontWeight: 'bold',
                                display: 'inline-block',
                                textAlign: 'center',
                                width: 'fit-content'
                              }}>
                                {order.paymentStatus || 'Paid'}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span style={{
                              background: order.status === 'Completed' || order.status === 'Ready' ? 'var(--color-success-bg)' : order.status === 'Preparing' ? 'var(--color-warning-bg)' : order.status === 'Rejected' ? 'var(--color-danger-bg)' : 'rgba(255,90,0,0.1)',
                              color: order.status === 'Completed' || order.status === 'Ready' ? 'var(--color-success)' : order.status === 'Preparing' ? 'var(--color-warning)' : order.status === 'Rejected' ? 'var(--color-danger)' : 'var(--color-primary)',
                              padding: '4px 10px',
                              borderRadius: '9999px',
                              fontSize: '0.75rem',
                              fontWeight: 'bold'
                            }}>
                              {order.status}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                              {order.status === 'New' && (
                                <>
                                  <button onClick={() => acceptOrder(order.id)} className="btn-primary" style={{ padding: '4px 8px', fontSize: '0.7rem', borderRadius: '4px', boxShadow: 'none' }}>Accept</button>
                                  <button onClick={() => rejectOrder(order.id)} className="btn-secondary" style={{ padding: '4px 8px', fontSize: '0.7rem', borderRadius: '4px' }}>Reject</button>
                                </>
                              )}
                              {order.status === 'Preparing' && (
                                <button onClick={() => readyOrder(order.id)} style={{ background: 'var(--color-success)', color: 'black', fontWeight: 'bold', padding: '4px 8px', fontSize: '0.7rem', borderRadius: '4px' }}>Ready</button>
                              )}
                              
                              {/* Collect Cash action button for COD Pending orders */}
                              {order.paymentMethod === 'COD' && order.paymentStatus === 'Pending' && (
                                <button
                                  onClick={() => collectCash(order.id)}
                                  className="pulse-glow"
                                  style={{
                                    background: 'var(--color-primary)',
                                    color: 'white',
                                    fontWeight: 'bold',
                                    padding: '4px 8px',
                                    fontSize: '0.7rem',
                                    borderRadius: '4px',
                                    border: 'none',
                                    cursor: 'pointer'
                                  }}
                                >
                                  Collect Cash
                                </button>
                              )}

                              {/* No Action text when no state triggers are active */}
                              {!(order.status === 'New' || order.status === 'Preparing' || (order.paymentMethod === 'COD' && order.paymentStatus === 'Pending')) && (
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No Action Required</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: USERS & STAFF MANAGER */}
        {activeTab === 'users' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div>
              <h1 style={{ fontSize: '1.8rem', color: 'white' }}>Users & Staff Directory</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Promote customer accounts to admin staff or manage privileges</p>
            </div>

            <div className="admin-table-container glass-card">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>User Name</th>
                    <th>Email Address</th>
                    <th>Security Level</th>
                    <th>Role Action Toggle</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.email}>
                      <td style={{ fontWeight: 'bold', color: 'white' }}>{u.name}</td>
                      <td>{u.email}</td>
                      <td>
                        <span style={{
                          background: u.role === 'admin' ? 'var(--color-primary-glow)' : 'rgba(255,255,255,0.03)',
                          color: u.role === 'admin' ? 'var(--color-primary)' : 'var(--text-secondary)',
                          border: '1px solid',
                          borderColor: u.role === 'admin' ? 'var(--color-primary)' : 'var(--border-color)',
                          padding: '4px 10px',
                          borderRadius: '9999px',
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}>
                          {u.role === 'admin' ? <ShieldCheck size={12} /> : null}
                          {u.role.toUpperCase()}
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => handleToggleUserRole(u.email)}
                          className="btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '6px', border: '1px solid var(--border-color-glow)' }}
                        >
                          {u.role === 'admin' ? <ToggleRight size={16} style={{ color: 'var(--color-primary)' }} /> : <ToggleLeft size={16} />}
                          Toggle Staff Role
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: CANTEENS MANAGER */}
        {activeTab === 'canteens' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div>
              <h1 style={{ fontSize: '1.8rem', color: 'white' }}>Canteen Outlets Manager</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Open or close canteen branches dynamically across campuses</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
              {canteens.map(cant => (
                <div key={cant.id} className="glass-card glow-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ color: 'white', fontSize: '1.1rem' }}>{cant.name}</h3>
                    <span style={{
                      background: cant.status === 'Open' ? 'var(--color-success-bg)' : 'var(--color-danger-bg)',
                      color: cant.status === 'Open' ? 'var(--color-success)' : 'var(--color-danger)',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      fontWeight: 'bold'
                    }}>
                      {cant.status}
                    </span>
                  </div>
                  
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <span>Location: <strong>{cant.location}</strong></span>
                    {cant.status === 'Open' ? (
                      <span>Active Queued Orders: <strong style={{ color: 'var(--color-primary)' }}>{cant.ordersCount} Orders</strong></span>
                    ) : (
                      <span>Not Accepting Orders</span>
                    )}
                  </div>

                  <button
                    onClick={() => handleToggleCanteen(cant.id)}
                    className="btn-primary"
                    style={{
                      width: '100%',
                      background: cant.status === 'Open' ? 'rgba(239, 68, 68, 0.1)' : 'var(--color-success)',
                      color: cant.status === 'Open' ? 'var(--color-danger)' : 'black',
                      boxShadow: 'none',
                      padding: '8px',
                      fontSize: '0.8rem',
                      justifyContent: 'center',
                      fontWeight: 'bold',
                      borderRadius: '6px'
                    }}
                  >
                    {cant.status === 'Open' ? 'Close Outlet' : 'Open Outlet'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: DETAILED ANALYTICS REPORTS */}
        {activeTab === 'analytics' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div>
              <h1 style={{ fontSize: '1.8rem', color: 'white' }}>Analytics Reports</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Detailed insights, average order values, and category trends</p>
            </div>

            {/* CanteenAI Analytics & Sales Forecaster Copilot */}
            <div className="glass-card pulse-glow" style={{
              padding: '24px',
              borderLeft: '4px solid var(--color-primary)',
              background: 'rgba(255, 90, 0, 0.01)',
              border: '1px solid var(--border-color-glow)',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Brain size={24} style={{ color: 'var(--color-primary)' }} />
                  <div>
                    <h3 style={{ fontSize: '1.1rem', color: 'white', fontWeight: 'bold' }}>CanteenAI Operational Copilot</h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Real-time predictive insights & resource routing alerts</p>
                  </div>
                </div>
                <span className="badge-active" style={{ background: 'var(--color-primary-glow)', color: 'var(--color-primary)', border: '1px solid var(--color-primary)', padding: '4px 10px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                  AI Active
                </span>
              </div>

              {aiInsightLoading ? (
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
                  CanteenAI is analyzing database trends...
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '24px' }} className="admin-split-layout">
                  {/* AI Smart Alerts list */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 'bold' }}>🚨 AI REAL-TIME INSIGHT ALERTS:</span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {aiInsights.map((ins, idx) => (
                        <div key={idx} style={{
                          background: 'rgba(255, 255, 255, 0.02)',
                          border: '1px solid var(--border-color)',
                          padding: '10px 14px',
                          borderRadius: '8px',
                          fontSize: '0.8rem',
                          color: 'white',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}>
                          <Sparkles size={14} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
                          <span>{ins}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* AI Recommendations Action Card */}
                  <div style={{
                    background: 'rgba(0,0,0,0.2)',
                    border: '1px dashed var(--border-color)',
                    padding: '16px',
                    borderRadius: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                  }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 'bold' }}>⚡ SUGGESTED ACTIONS:</span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {aiRecommendations.map((rec, idx) => (
                        <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--color-primary)', fontWeight: 'bold' }}>{rec.action}</span>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{rec.detail}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Analytics KPI grid */}
            <div className="dashboard-grid">
              {[
                { label: 'Total Orders', value: totalOrdersToday + 368, icon: <ClipboardList size={20} />, color: 'var(--color-primary)' },
                { label: 'Total Sales', value: `₹${(totalRevenueToday + 12000).toLocaleString()}`, icon: <DollarSign size={20} />, color: 'var(--color-success)' },
                { label: 'Average Order Value (AOV)', value: `₹${Math.round((totalRevenueToday + 12000) / (totalOrdersToday + 368))}`, icon: <TrendingUp size={20} />, color: 'var(--color-warning)' },
                { label: 'Menu Dishes Offered', value: itemsCount, icon: <UtensilsCrossed size={20} />, color: 'var(--color-primary)' }
              ].map((stat, i) => (
                <div key={i} className="glass-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '10px', color: stat.color, border: '1px solid var(--border-color)' }}>
                    {stat.icon}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{stat.label}</span>
                    <span style={{ fontSize: '1.6rem', fontWeight: 'bold', color: 'white' }}>{stat.value}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Popular Categories bar lists */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }} className="admin-split-layout">
              <div className="glass-card" style={{ padding: '24px' }}>
                <h3 style={{ fontSize: '1.1rem', color: 'white', marginBottom: '20px' }}>Top Selling Categories</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {[
                    { cat: 'Burger Outlets', sales: '45%', width: '45%', color: 'var(--color-primary)' },
                    { cat: 'Chicken Outlets', sales: '32%', width: '32%', color: 'var(--color-warning)' },
                    { cat: 'Pizza Outlets', sales: '15%', width: '15%', color: 'var(--color-success)' },
                    { cat: 'Drinks & Desserts', sales: '8%', width: '8%', color: 'var(--color-primary)' }
                  ].map((bar, idx) => (
                    <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                        <span style={{ color: 'white' }}>{bar.cat}</span>
                        <span style={{ color: bar.color, fontWeight: 'bold' }}>{bar.sales}</span>
                      </div>
                      <div style={{ height: '8px', background: 'rgba(255,255,255,0.03)', borderRadius: '9999px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                        <div style={{ height: '100%', width: bar.width, background: bar.color, borderRadius: '9999px' }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Peak Sales hours SVG widget */}
              <div className="glass-card" style={{ padding: '24px' }}>
                <h3 style={{ fontSize: '1.1rem', color: 'white', marginBottom: '20px' }}>Sales Distribution</h3>
                <div style={{ height: '180px', width: '100%' }}>
                  <svg viewBox="0 0 400 150" style={{ width: '100%', height: '100%' }}>
                    {/* Graph bar distributions */}
                    {[
                      { time: '10 AM', height: 40 },
                      { time: '12 PM', height: 110 },
                      { time: '2 PM', height: 90 },
                      { time: '4 PM', height: 50 },
                      { time: '6 PM', height: 80 },
                      { time: '8 PM', height: 120 }
                    ].map((col, idx) => {
                      const x = 30 + idx * 60;
                      const y = 130 - col.height;
                      return (
                        <g key={idx}>
                          <rect
                            x={x}
                            y={y}
                            width="28"
                            height={col.height}
                            rx="4"
                            fill={idx % 2 === 0 ? 'var(--color-primary)' : 'var(--color-warning)'}
                            opacity="0.85"
                          />
                          <text x={x + 14} y="145" fill="var(--text-muted)" fontSize="9" textAnchor="middle">{col.time}</text>
                          <text x={x + 14} y={y - 6} fill="white" fontSize="9" fontWeight="bold" textAnchor="middle">{col.height}%</text>
                        </g>
                      );
                    })}
                    <line x1="20" y1="130" x2="380" y2="130" stroke="rgba(255,255,255,0.1)" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: ADMINISTRATIVE DYNAMIC CONFIGURATION SYSTEM */}
        {activeTab === 'settings' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div>
              <h1 style={{ fontSize: '1.8rem', color: 'white' }}>Dynamic Configuration Settings</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Configure GST rates, promo codes, or delivery charges that sync live</p>
            </div>

            <div className="glass-card" style={{ padding: '32px', maxWidth: '600px', border: '1px solid var(--border-color-glow)' }}>
              
              {settingsSuccess && (
                <div style={{
                  background: 'var(--color-success-bg)',
                  border: '1px solid var(--color-success)',
                  color: 'var(--color-success)',
                  padding: '12px',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <Check size={16} /> {settingsSuccess}
                </div>
              )}

              <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Outlet Canteen Name</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      required
                      className="form-input"
                      value={localOutletName}
                      onChange={e => setLocalOutletName(e.target.value)}
                      style={{ width: '100%', paddingLeft: '40px' }}
                    />
                    <Store size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Delivery Convenience Fee (₹)</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="number"
                      required
                      className="form-input"
                      value={localDeliveryCharge}
                      onChange={e => setLocalDeliveryCharge(e.target.value)}
                      style={{ width: '100%', paddingLeft: '40px' }}
                    />
                    <DollarSign size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '500' }}>System Promo Code</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        required
                        className="form-input"
                        value={localPromoCode}
                        onChange={e => setLocalPromoCode(e.target.value)}
                        style={{ width: '100%', paddingLeft: '40px' }}
                      />
                      <Tag size={16} style={{ position: 'absolute', left: '14px', top: '15px', color: 'var(--text-muted)' }} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '500' }}>Discount Value (%)</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="number"
                        required
                        className="form-input"
                        value={localDiscountPercent}
                        onChange={e => setLocalDiscountPercent(e.target.value)}
                        style={{ width: '100%', paddingLeft: '40px' }}
                      />
                      <PercentSign size={16} />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-primary pulse-glow"
                  style={{ width: '100%', padding: '12px', borderRadius: '8px', justifyContent: 'center', marginTop: '10px' }}
                >
                  <Save size={18} /> Save Canteen Configurations
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* CRUD MODALS */}
      {/* 1. Add Item Modal */}
      {showAddModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyHook: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(8px)' }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '420px', padding: '24px', position: 'relative' }}>
            <button onClick={() => setShowAddModal(false)} style={{ position: 'absolute', right: '16px', top: '16px', background: 'transparent', color: 'var(--text-muted)' }}>
              <X size={20} />
            </button>
            <h3 style={{ fontSize: '1.3rem', color: 'white', marginBottom: '20px' }}>Add New Dish</h3>
            
            <form onSubmit={handleCreateItem} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Dish Name *</label>
                <input required type="text" placeholder="e.g. Spicy Ramen" className="form-input" value={newItemName} onChange={e => setNewItemName(e.target.value)} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Price (₹) *</label>
                  <input required type="number" placeholder="120" className="form-input" value={newItemPrice} onChange={e => setNewItemPrice(e.target.value)} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Category</label>
                  <select className="form-input" value={newItemCategory} onChange={e => setNewItemCategory(e.target.value)} style={{ background: '#121215' }}>
                    {['Burger', 'Pizza', 'Chicken', 'Rolls', 'Drinks', 'Desserts', 'Combo'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Description</label>
                <textarea rows="2" placeholder="Cheesy ramen with eggs" className="form-input" value={newItemDesc} onChange={e => setNewItemDesc(e.target.value)} style={{ resize: 'none' }} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Image URL</label>
                <input type="text" placeholder="https://unsplash.com/..." className="form-input" value={newItemImg} onChange={e => setNewItemImg(e.target.value)} />
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '10px' }}>
                Create Dish
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 2. Edit Item Modal */}
      {showEditModal && editingItem && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(8px)' }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '420px', padding: '24px', position: 'relative' }}>
            <button onClick={() => { setShowEditModal(false); setEditingItem(null); }} style={{ position: 'absolute', right: '16px', top: '16px', background: 'transparent', color: 'var(--text-muted)' }}>
              <X size={20} />
            </button>
            <h3 style={{ fontSize: '1.3rem', color: 'white', marginBottom: '20px' }}>Edit Dish</h3>
            
            <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Dish Name *</label>
                <input required type="text" className="form-input" value={editingItem.name} onChange={e => setEditingItem({ ...editingItem, name: e.target.value })} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Price (₹) *</label>
                  <input required type="number" className="form-input" value={editingItem.price} onChange={e => setEditingItem({ ...editingItem, price: parseFloat(e.target.value) })} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Category</label>
                  <select className="form-input" value={editingItem.category} onChange={e => setEditingItem({ ...editingItem, category: e.target.value })} style={{ background: '#121215' }}>
                    {['Burger', 'Pizza', 'Chicken', 'Rolls', 'Drinks', 'Desserts', 'Combo'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Stock Status</label>
                  <select className="form-input" value={editingItem.status} onChange={e => setEditingItem({ ...editingItem, status: e.target.value })} style={{ background: '#121215' }}>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Popular Badge</label>
                  <select className="form-input" value={editingItem.popular ? 'True' : 'False'} onChange={e => setEditingItem({ ...editingItem, popular: e.target.value === 'True' })} style={{ background: '#121215' }}>
                    <option value="True">Popular</option>
                    <option value="False">Standard</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Description</label>
                <textarea rows="2" className="form-input" value={editingItem.description} onChange={e => setEditingItem({ ...editingItem, description: e.target.value })} style={{ resize: 'none' }} />
              </div>

              <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '10px' }}>
                <Save size={16} /> Save Changes
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Sub-component for Percent Sign inside settings
function PercentSign() {
  return (
    <span style={{
      position: 'absolute',
      right: '14px',
      top: '12px',
      color: 'var(--text-muted)',
      fontWeight: 'bold',
      fontSize: '0.9rem'
    }}>
      %
    </span>
  );
}
