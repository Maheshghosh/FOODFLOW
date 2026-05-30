import React, { useContext, useState } from 'react';
import { createPortal } from 'react-dom';
import { AppContext } from '../context/AppContext';
import { Search, ShoppingCart, Plus, Minus, Trash2, Tag, Check, CreditCard, Wallet, Smartphone, Landmark, X, Sparkles, Mic, Send, Brain, Volume2, Bike } from 'lucide-react';
import DeliveryTracker from './DeliveryTracker';

export default function CustomerPortal() {
  const {
    menuItems,
    cart,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    promoCode,
    promoApplied,
    discountPercent,
    applyPromo,
    checkoutCart,
    currentUser,
    deliveryCharge,
    promoCodeString,
    discountPercentConfig,
    orders
  } = useContext(AppContext);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [promoInput, setPromoInput] = useState('');
  const [promoMessage, setPromoMessage] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  // Home Delivery & Map Tracking States
  const [orderType, setOrderType] = useState('pickup'); // 'pickup' or 'delivery'
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [showDeliveryTracker, setShowDeliveryTracker] = useState(false);
  const [trackingOrder, setTrackingOrder] = useState(null);

  // Dynamic Payment Simulator States
  const [showPaymentSimulator, setShowPaymentSimulator] = useState(false);
  const [paymentProcessingState, setPaymentProcessingState] = useState('idle'); // 'idle', 'loading', 'success'
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [selectedWallet, setSelectedWallet] = useState('Paytm');

  // FoodieAI Integration States
  const [showAIDrawer, setShowAIDrawer] = useState(false);
  const [aiQuery, setAiQuery] = useState('');
  const [aiMessages, setAiMessages] = useState([
    { sender: 'ai', text: 'Hello! 🤖 I am FoodieAI, your smart canteen chef assistant. Ask me to recommend high-protein meals, sweet desserts, refreshing drinks, or click the mic button below to dictate your order!' }
  ]);
  const [aiRecommendations, setAiRecommendations] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  // Web Speech API Voice Recognition
  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice ordering is not supported by your browser. Please try Google Chrome!");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error', event);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onresult = (event) => {
      const speechText = event.results[0][0].transcript;
      setAiMessages(prev => [...prev, { sender: 'user', text: `🗣️ Spoken: "${speechText}"` }]);
      parseAndExecuteVoiceOrder(speechText);
    };

    recognition.start();
  };

  const parseAndExecuteVoiceOrder = (text) => {
    const lowercaseText = text.toLowerCase();
    let matchedAny = false;
    let speakText = '';
    
    menuItems.forEach(item => {
      const itemName = item.name.toLowerCase();
      if (lowercaseText.includes(itemName)) {
        let qty = 1;
        const words = lowercaseText.split(' ');
        const itemIndex = words.findIndex(w => itemName.includes(w));
        
        if (itemIndex > 0) {
          const prevWord = words[itemIndex - 1];
          if (!isNaN(parseInt(prevWord))) {
            qty = parseInt(prevWord);
          } else if (prevWord === 'two' || prevWord === 'to' || prevWord === 'too') {
            qty = 2;
          } else if (prevWord === 'three') {
            qty = 3;
          } else if (prevWord === 'four' || prevWord === 'for') {
            qty = 4;
          } else if (prevWord === 'five') {
            qty = 5;
          } else if (prevWord === 'one' || prevWord === 'a' || prevWord === 'an') {
            qty = 1;
          }
        }
        
        for (let i = 0; i < qty; i++) {
          addToCart(item);
        }
        
        matchedAny = true;
        speakText += `Added ${qty} ${item.name} to cart. `;
      }
    });

    if (matchedAny) {
      setAiMessages(prev => [...prev, { sender: 'ai', text: `🎉 Voice Order Successful! ${speakText}` }]);
      speakAnnouncement(speakText);
    } else {
      const failText = "I couldn't quite match any menu items from your voice instruction. Try saying: 'add chicken biryani' or 'I want 2 paneer rolls'";
      setAiMessages(prev => [...prev, { sender: 'ai', text: `🤖 ${failText}` }]);
      speakAnnouncement("I couldn't match any dishes. Please try again.");
    }
  };

  const speakAnnouncement = (text) => {
    try {
      const msg = new SpeechSynthesisUtterance();
      msg.text = text;
      msg.rate = 1.0;
      window.speechSynthesis.speak(msg);
    } catch (e) {
      console.log('Voice announcement synthesis failed', e);
    }
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!aiQuery.trim()) return;

    const userText = aiQuery.trim();
    setAiMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setAiQuery('');
    setAiLoading(true);

    try {
      const res = await fetch('/api/ai/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: userText })
      });
      const data = await res.json();
      
      setAiMessages(prev => [...prev, { sender: 'ai', text: data.responseText }]);
      if (data.recommendations && data.recommendations.length > 0) {
        setAiRecommendations(data.recommendations);
      } else {
        setAiRecommendations([]);
      }
    } catch (err) {
      console.error('AI chat error:', err);
      setAiMessages(prev => [...prev, { sender: 'ai', text: 'Sorry, I am having trouble connecting to my database. Ask me to suggest popular desserts or beverages!' }]);
    } finally {
      setAiLoading(false);
    }
  };

  const categories = ['All', 'Pizza', 'Burger', 'Chicken', 'Rolls', 'Drinks', 'Desserts', 'Combo'];

  // Filter items based on category and search query
  const filteredItems = menuItems.filter(item => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch && item.status === 'Active';
  });

  // Calculate cart costs
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const delivery = orderType === 'delivery' ? (subtotal > 0 ? deliveryCharge : 0) : 0;
  const discount = (subtotal * discountPercent) / 100;
  const total = subtotal + delivery - discount;

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (!promoInput) return;
    const success = applyPromo(promoInput);
    if (success) {
      setPromoMessage(`Promo code applied! ${discountPercentConfig}% discount`);
    } else {
      setPromoMessage(`Invalid promo code. Try ${promoCodeString}`);
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    setPaymentProcessingState('idle');
    setShowPaymentSimulator(true);
  };

  const executePayment = () => {
    setPaymentProcessingState('loading');
    
    // Simulate transaction gateway delays
    setTimeout(() => {
      setPaymentProcessingState('success');
      
      // Play a short simulated payment success audio chime
      try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 note
        gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + 0.35);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.35);
      } catch (e) {
        console.log('Simulated payment success chime error', e);
      }
 
      // Generate order receipt after success display
      setTimeout(async () => {
        const order = await checkoutCart(paymentMethod, orderType, deliveryAddress);
        if (order) {
          setPlacedOrder(order);
          setShowPaymentSimulator(false);
          setShowReceiptModal(true);
          // Reset fields
          setUpiId('');
          setCardNumber('');
          setCardName('');
          setCardExpiry('');
          setCardCvv('');
          setOrderType('pickup');
          setDeliveryAddress('');
        }
      }, 1000);
    }, 2000);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', minHeight: 'calc(100vh - 65px)', background: 'var(--bg-primary)' }} className="customer-portal-layout">
      {/* Menu Area */}
      <div style={{ padding: '24px', overflowY: 'auto', maxHeight: 'calc(100vh - 65px)' }}>
        {/* Persistent Active Delivery GPS Tracking Banner */}
        {orders.some(o => 
          (o.customerName === (currentUser ? currentUser.name : 'Customer')) && 
          (o.orderType === 'delivery' || o.deliveryAddress) && 
          o.status !== 'Completed' && 
          o.status !== 'Rejected'
        ) && (
          <div 
            onClick={() => {
              const activeOrder = orders.find(o => 
                (o.customerName === (currentUser ? currentUser.name : 'Customer')) && 
                (o.orderType === 'delivery' || o.deliveryAddress) && 
                o.status !== 'Completed' && 
                o.status !== 'Rejected'
              );
              if (activeOrder) {
                setTrackingOrder(activeOrder);
                setShowDeliveryTracker(true);
              }
            }}
            className="pulse-glow hover-glow"
            style={{
              background: 'linear-gradient(135deg, rgba(255, 90, 0, 0.15) 0%, rgba(255, 90, 0, 0.05) 100%)',
              border: '1px solid var(--color-primary)',
              borderRadius: '12px',
              padding: '14px 20px',
              marginBottom: '24px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              boxShadow: '0 4px 15px rgba(255, 90, 0, 0.15)',
              transition: 'var(--transition-smooth)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', textAlign: 'left' }}>
              <div style={{ background: 'var(--color-primary-glow)', color: 'var(--color-primary)', padding: '8px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--color-primary)' }}>
                <Bike size={18} fill="none" />
              </div>
              <div>
                <h4 style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'white', margin: 0 }}>
                  Active Home Delivery: Order #{
                    orders.find(o => 
                      (o.customerName === (currentUser ? currentUser.name : 'Customer')) && 
                      (o.orderType === 'delivery' || o.deliveryAddress) && 
                      o.status !== 'Completed' && 
                      o.status !== 'Rejected'
                    )?.id
                  } is en route!
                </h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px', margin: 0 }}>
                  Rider Suman Ghosh is bringing your fresh meal to **{
                    orders.find(o => 
                      (o.customerName === (currentUser ? currentUser.name : 'Customer')) && 
                      (o.orderType === 'delivery' || o.deliveryAddress) && 
                      o.status !== 'Completed' && 
                      o.status !== 'Rejected'
                    )?.deliveryAddress
                  }**
                </p>
              </div>
            </div>
            <span style={{
              background: 'var(--color-primary)',
              color: 'white',
              fontSize: '0.75rem',
              fontWeight: 'bold',
              padding: '6px 14px',
              borderRadius: '6px',
              boxShadow: '0 2px 8px rgba(255,90,0,0.3)',
              whiteSpace: 'nowrap'
            }}>
              📍 Track Live Map
            </span>
          </div>
        )}
        {/* Greetings and Search */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '1.8rem', color: 'white', fontWeight: '700' }}>
              Hello, {currentUser ? currentUser.name : 'Customer'} 👋
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>What would you like to eat today?</p>
          </div>
          
          <div style={{ position: 'relative', width: '100%', maxWidth: '300px' }}>
            <input
              type="text"
              placeholder="Search food..."
              className="form-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: '100%', paddingLeft: '40px', borderRadius: '20px', height: '40px' }}
            />
            <Search size={16} style={{ position: 'absolute', left: '14px', top: '12px', color: 'var(--text-muted)' }} />
          </div>
        </div>

        {/* Categories Bar */}
        <div style={{
          display: 'flex',
          gap: '12px',
          overflowX: 'auto',
          paddingBottom: '16px',
          marginBottom: '24px',
          scrollBehavior: 'smooth'
        }} className="no-scrollbar">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                padding: '8px 20px',
                borderRadius: '9999px',
                background: selectedCategory === cat ? 'var(--color-primary)' : 'rgba(255, 255, 255, 0.04)',
                color: selectedCategory === cat ? 'white' : 'var(--text-secondary)',
                fontWeight: '500',
                border: '1px solid',
                borderColor: selectedCategory === cat ? 'var(--color-primary)' : 'var(--border-color)',
                fontSize: '0.85rem',
                whiteSpace: 'nowrap'
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Today's Menu */}
        <div>
          <h2 style={{ fontSize: '1.2rem', color: 'white', marginBottom: '16px' }}>Today's Menu</h2>
          {filteredItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              No dishes found matching your criteria.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
              {filteredItems.map(item => (
                <div key={item.id} className="glass-card glow-card" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
                  <div style={{ position: 'relative', height: '140px', overflow: 'hidden' }}>
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'var(--transition-smooth)' }} 
                      className="item-image"
                    />
                    {item.popular && (
                      <span style={{
                        position: 'absolute',
                        top: '10px',
                        left: '10px',
                        background: 'var(--color-primary)',
                        color: 'white',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '0.7rem',
                        fontWeight: 'bold'
                      }}>
                        Popular
                      </span>
                    )}
                  </div>

                  <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flexGrow: 1, gap: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <h3 style={{ fontSize: '1rem', color: 'white', fontWeight: '600' }}>{item.name}</h3>
                      <span style={{ color: 'var(--color-primary)', fontWeight: 'bold', fontFamily: 'var(--font-display)' }}>
                        ₹{item.price}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.4', flexGrow: 1 }}>
                      {item.description}
                    </p>
                    <button
                      className="btn-primary"
                      onClick={() => addToCart(item)}
                      style={{
                        width: '100%',
                        padding: '8px 16px',
                        fontSize: '0.85rem',
                        borderRadius: '8px',
                        justifyContent: 'center',
                        marginTop: '12px'
                      }}
                    >
                      <Plus size={16} /> Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Cart Sidebar */}
      <div style={{
        background: '#121215',
        borderLeft: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        maxHeight: 'calc(100vh - 65px)',
        overflow: 'hidden'
      }}>
        <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.1rem', color: 'white', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShoppingCart size={18} style={{ color: 'var(--color-primary)' }} />
            My Cart
          </h2>
          <span style={{ background: 'var(--color-primary-glow)', color: 'var(--color-primary)', padding: '2px 8px', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 'bold' }}>
            {cart.reduce((sum, item) => sum + item.quantity, 0)} Items
          </span>
        </div>

        {/* Cart Items List */}
        <div style={{ padding: '16px', flexGrow: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }} className="no-scrollbar">
          {cart.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', gap: '10px' }}>
              <ShoppingCart size={32} />
              <span style={{ fontSize: '0.85rem' }}>Your cart is empty</span>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                padding: '10px',
                display: 'flex',
                gap: '10px',
                alignItems: 'center'
              }}>
                <img 
                  src={item.image} 
                  alt={item.name} 
                  style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover' }} 
                />
                <div style={{ flexGrow: 1, minWidth: 0 }}>
                  <h4 style={{ fontSize: '0.85rem', color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</h4>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-primary)', fontWeight: 'bold' }}>₹{item.price * item.quantity}</span>
                </div>
                
                {/* Quantity Controls */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '2px 4px' }}>
                  <button 
                    onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                    style={{ background: 'transparent', color: 'var(--text-secondary)', padding: '2px' }}
                  >
                    <Minus size={12} />
                  </button>
                  <span style={{ fontSize: '0.8rem', color: 'white', minWidth: '16px', textAlign: 'center' }}>{item.quantity}</span>
                  <button 
                    onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                    style={{ background: 'transparent', color: 'var(--text-secondary)', padding: '2px' }}
                  >
                    <Plus size={12} />
                  </button>
                </div>

                <button 
                  onClick={() => removeFromCart(item.id)}
                  style={{ background: 'transparent', color: 'var(--text-muted)', padding: '4px' }}
                  className="hover-danger"
                >
                  <Trash2 size={14} className="hover-red" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Promo and Checkout Cost Panel */}
        {cart.length > 0 && (
          <div style={{ padding: '16px', background: 'rgba(0, 0, 0, 0.2)', borderTop: '1px solid var(--border-color)' }}>
            {/* Order Type Toggle */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
              <button
                type="button"
                onClick={() => setOrderType('pickup')}
                style={{
                  flexGrow: 1,
                  padding: '8px',
                  borderRadius: '8px',
                  background: orderType === 'pickup' ? 'var(--color-primary-glow)' : 'rgba(255,255,255,0.02)',
                  border: '1px solid',
                  borderColor: orderType === 'pickup' ? 'var(--color-primary)' : 'var(--border-color)',
                  color: orderType === 'pickup' ? 'var(--color-primary)' : 'var(--text-secondary)',
                  fontSize: '0.8rem',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                Self Pickup
              </button>
              <button
                type="button"
                onClick={() => setOrderType('delivery')}
                style={{
                  flexGrow: 1,
                  padding: '8px',
                  borderRadius: '8px',
                  background: orderType === 'delivery' ? 'var(--color-primary-glow)' : 'rgba(255,255,255,0.02)',
                  border: '1px solid',
                  borderColor: orderType === 'delivery' ? 'var(--color-primary)' : 'var(--border-color)',
                  color: orderType === 'delivery' ? 'var(--color-primary)' : 'var(--text-secondary)',
                  fontSize: '0.8rem',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                🚴 Home Delivery
              </button>
            </div>

            {/* Delivery Address Field */}
            {orderType === 'delivery' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 'bold' }}>
                  Delivery Address / Hostel & Room No.
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Hostel 3, Room 204"
                  className="form-input"
                  value={deliveryAddress}
                  onChange={e => setDeliveryAddress(e.target.value)}
                  style={{ width: '100%', height: '36px', fontSize: '0.8rem', borderRadius: '8px' }}
                />
              </div>
            )}
            {/* Promo Code Form */}
            <form onSubmit={handleApplyPromo} style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
              <div style={{ position: 'relative', flexGrow: 1 }}>
                <input
                  type="text"
                  placeholder="Promo Code"
                  className="form-input"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  style={{ width: '100%', height: '36px', paddingLeft: '32px', fontSize: '0.8rem', borderRadius: '8px' }}
                />
                <Tag size={12} style={{ position: 'absolute', left: '10px', top: '12px', color: 'var(--text-muted)' }} />
              </div>
              <button 
                type="submit" 
                className="btn-secondary" 
                style={{ height: '36px', padding: '0 16px', borderRadius: '8px', fontSize: '0.8rem' }}
              >
                Apply
              </button>
            </form>
            
            {promoMessage && (
              <div style={{
                fontSize: '0.75rem',
                color: promoApplied ? 'var(--color-success)' : 'var(--color-danger)',
                marginBottom: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                {promoApplied ? <Check size={12} /> : <X size={12} />} {promoMessage}
              </div>
            )}

            {/* Calculations */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Subtotal</span>
                <span style={{ color: 'white' }}>₹{subtotal}</span>
              </div>
              {promoApplied && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-success)' }}>
                  <span>Promo Discount (20%)</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Delivery Charge</span>
                <span style={{ color: 'white' }}>₹{delivery}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1rem', fontWeight: 'bold', color: 'white', borderTop: '1px dashed var(--border-color)', paddingTop: '8px', marginTop: '4px' }}>
                <span>Total</span>
                <span style={{ color: 'var(--color-primary)' }}>₹{total}</span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '16px' }}>
              {[
                { name: 'UPI', icon: <Smartphone size={14} /> },
                { name: 'Card', icon: <CreditCard size={14} /> },
                { name: 'Wallet', icon: <Wallet size={14} /> },
                { name: 'COD', icon: <Landmark size={14} /> }
              ].map(pay => (
                <button
                  key={pay.name}
                  onClick={() => setPaymentMethod(pay.name)}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '8px 4px',
                    borderRadius: '8px',
                    background: paymentMethod === pay.name ? 'var(--color-primary-glow)' : 'rgba(255,255,255,0.02)',
                    border: '1px solid',
                    borderColor: paymentMethod === pay.name ? 'var(--color-primary)' : 'var(--border-color)',
                    color: paymentMethod === pay.name ? 'var(--color-primary)' : 'var(--text-secondary)',
                    gap: '4px',
                    fontSize: '0.65rem',
                    fontWeight: 'bold'
                  }}
                >
                  {pay.icon}
                  {pay.name}
                </button>
              ))}
            </div>

            {/* Checkout CTA */}
            <button
              onClick={handleCheckout}
              className="btn-primary pulse-glow"
              style={{ width: '100%', padding: '12px', borderRadius: '12px', justifyContent: 'center', fontSize: '0.95rem' }}
            >
              Checkout & Pay ₹{total}
            </button>
          </div>
        )}
      </div>

      {/* Receipt / Checkout Success Modal */}
      {showReceiptModal && placedOrder && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(8px)'
        }}>
          <div className="glass-card" style={{
            width: '100%',
            maxWidth: '380px',
            padding: '24px',
            textAlign: 'center',
            border: '1px solid var(--border-color-glow)',
            boxShadow: '0 20px 40px rgba(0,0,0,0.8), 0 0 30px rgba(255,90,0,0.2)'
          }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: 'var(--color-success-bg)',
              color: 'var(--color-success)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px auto',
              fontSize: '24px',
              border: '2px solid var(--color-success)'
            }}>
              ✓
            </div>
            <h3 style={{ fontSize: '1.4rem', color: 'white', marginBottom: '8px' }}>
              {placedOrder.paymentMethod === 'COD' ? 'COD Order Placed!' : 'Payment Authorized!'}
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '20px' }}>
              {placedOrder.paymentMethod === 'COD' 
                ? 'Order sent to kitchen. Pay in cash/UPI at counter upon collection!'
                : 'Your order is confirmed and has been sent to the kitchen.'}
            </p>

            {/* Receipt Summary */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--border-color)',
              borderRadius: '12px',
              padding: '16px',
              textAlign: 'left',
              marginBottom: '20px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Token No.</span>
                <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--color-primary)' }}>{placedOrder.id}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' }}>
                {placedOrder.items.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                    <span style={{ color: 'white' }}>{item.name} <span style={{ color: 'var(--text-muted)' }}>x {item.quantity}</span></span>
                    <span style={{ color: 'white' }}>₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed var(--border-color)', paddingTop: '8px', fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '8px' }}>
                <span style={{ color: 'white' }}>Payment Mode:</span>
                <span style={{ color: 'white' }}>{placedOrder.paymentMethod}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 'bold', marginBottom: '8px' }}>
                <span style={{ color: 'white' }}>Bill Amount:</span>
                <span style={{ color: 'var(--color-primary)' }}>₹{placedOrder.total}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 'bold', borderTop: '1px solid var(--border-color)', paddingTop: '8px' }}>
                <span style={{ color: 'white' }}>Status:</span>
                {placedOrder.paymentMethod === 'COD' ? (
                  <span style={{ color: 'var(--color-warning)', background: 'var(--color-warning-bg)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem' }}>
                    PENDING (Pay at Counter)
                  </span>
                ) : (
                  <span style={{ color: 'var(--color-success)', background: 'var(--color-success-bg)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem' }}>
                    PAID ONLINE
                  </span>
                )}
              </div>
            </div>

            {placedOrder.orderType === 'delivery' && (
              <button
                className="btn-primary pulse-glow"
                onClick={() => {
                  setTrackingOrder(placedOrder);
                  setShowDeliveryTracker(true);
                  setShowReceiptModal(false);
                }}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '8px',
                  justifyContent: 'center',
                  marginBottom: '10px',
                  background: 'linear-gradient(135deg, #ff5a00 0%, #d93d00 100%)',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <Bike size={18} /> Track Delivery Partner
              </button>
            )}

            <button
              className="btn-secondary"
              onClick={() => {
                setShowReceiptModal(false);
                setPlacedOrder(null);
              }}
              style={{ width: '100%', padding: '10px', borderRadius: '8px', justifyContent: 'center' }}
            >
              Done & Order Again
            </button>
          </div>
        </div>
      )}

      {/* 2. Interactive Payment Simulator Modal */}
      {showPaymentSimulator && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.85)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(10px)'
        }}>
          <div className="glass-card" style={{
            width: '100%',
            maxWidth: '420px',
            padding: '28px',
            position: 'relative',
            border: '1px solid var(--border-color-glow)',
            boxShadow: '0 20px 40px rgba(0,0,0,0.8), 0 0 30px rgba(255,90,0,0.2)'
          }}>
            
            {/* Close Button */}
            {paymentProcessingState === 'idle' && (
              <button 
                onClick={() => setShowPaymentSimulator(false)} 
                style={{ position: 'absolute', right: '16px', top: '16px', background: 'transparent', color: 'var(--text-secondary)' }}
              >
                <X size={20} />
              </button>
            )}

            {/* Title */}
            {paymentProcessingState === 'idle' && (
              <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '1.3rem', color: 'white', fontWeight: 'bold' }}>Authorize Canteen Payment</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '4px' }}>
                  Secure gateway processing for ₹{total} via **{paymentMethod}**
                </p>
              </div>
            )}

            {/* IDLE PAYMENT FORM UI */}
            {paymentProcessingState === 'idle' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                {/* 2.1 UPI FORM PANEL */}
                {paymentMethod === 'UPI' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center' }}>
                    {/* Simulated UPI QR Code */}
                    <div style={{ background: 'white', padding: '10px', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.4)', position: 'relative' }}>
                      <svg width="120" height="120" viewBox="0 0 29 29" style={{ fill: '#0a0a0b' }}>
                        <rect x="0" y="0" width="7" height="7" />
                        <rect x="1" y="1" width="5" height="5" fill="white" />
                        <rect x="2" y="2" width="3" height="3" />
                        <rect x="22" y="0" width="7" height="7" />
                        <rect x="23" y="1" width="5" height="5" fill="white" />
                        <rect x="24" y="2" width="3" height="3" />
                        <rect x="0" y="22" width="7" height="7" />
                        <rect x="1" y="23" width="5" height="5" fill="white" />
                        <rect x="2" y="24" width="3" height="3" />
                        <rect x="22" y="22" width="2" height="2" />
                        <rect x="14" y="14" width="2" height="2" />
                        <rect x="9" y="1" width="2" height="1" /><rect x="13" y="0" width="1" height="3" /><rect x="17" y="1" width="3" height="2" />
                        <rect x="9" y="5" width="1" height="3" /><rect x="12" y="7" width="3" height="1" /><rect x="16" y="6" width="1" height="3" />
                        <rect x="2" y="9" width="3" height="1" /><rect x="6" y="11" width="2" height="2" /><rect x="9" y="10" width="4" height="2" />
                        <rect x="23" y="9" width="2" height="3" /><rect x="27" y="11" width="1" height="2" /><rect x="21" y="13" width="3" height="1" />
                        <rect x="0" y="14" width="2" height="2" /><rect x="4" y="15" width="1" height="3" /><rect x="8" y="13" width="3" height="2" />
                        <rect x="9" y="18" width="2" height="2" /><rect x="14" y="19" width="2" height="2" /><rect x="18" y="18" width="1" height="3" />
                        <rect x="2" y="19" width="2" height="1" /><rect x="5" y="20" width="2" height="2" /><rect x="24" y="18" width="3" height="1" />
                        <rect x="9" y="23" width="2" height="2" /><rect x="13" y="22" width="2" height="3" /><rect x="17" y="25" width="3" height="2" />
                      </svg>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Scan QR with GPay, PhonePe, or Paytm</span>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
                      <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Or Enter Virtual Payment Address (VPA)</label>
                      <input 
                        type="text" 
                        placeholder="e.g. suman@okaxis" 
                        className="form-input" 
                        value={upiId}
                        onChange={e => setUpiId(e.target.value)}
                        style={{ width: '100%', textAlign: 'center' }}
                      />
                    </div>
                  </div>
                )}

                {/* 2.2 CARD FORM PANEL */}
                {paymentMethod === 'Card' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {/* Glowing Credit Card Mock */}
                    <div className="pulse-glow" style={{
                      background: 'linear-gradient(135deg, #1e1b4b 0%, #311005 100%)',
                      border: '1px solid var(--color-primary)',
                      borderRadius: '16px',
                      padding: '20px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      height: '160px',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.6)'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'white', letterSpacing: '2px' }}>FOODFLOW CARD</span>
                        <div style={{ width: '32px', height: '24px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px' }}></div>
                      </div>
                      
                      <div style={{ fontSize: '1.2rem', color: 'white', letterSpacing: '4px', fontFamily: 'monospace', textAlign: 'center', margin: '14px 0' }}>
                        {cardNumber ? cardNumber.replace(/(\d{4})/g, '$1 ').trim().substring(0, 19) : '•••• •••• •••• ••••'}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                        <div>
                          <div>CARDHOLDER</div>
                          <div style={{ color: 'white', fontWeight: 'bold', fontSize: '0.8rem' }}>{cardName.toUpperCase() || 'CUSTOMER'}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div>EXPIRY</div>
                          <div style={{ color: 'white', fontWeight: 'bold', fontSize: '0.8rem' }}>{cardExpiry || 'MM/YY'}</div>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <input 
                        required 
                        type="text" 
                        placeholder="Cardholder Full Name" 
                        className="form-input" 
                        value={cardName}
                        onChange={e => setCardName(e.target.value)} 
                      />
                      <input 
                        required 
                        type="number" 
                        maxLength="16" 
                        placeholder="16-Digit Card Number" 
                        className="form-input" 
                        value={cardNumber}
                        onChange={e => { if (e.target.value.length <= 16) setCardNumber(e.target.value); }} 
                      />
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <input 
                          required 
                          type="text" 
                          placeholder="Expiry (MM/YY)" 
                          className="form-input" 
                          value={cardExpiry}
                          onChange={e => setCardExpiry(e.target.value)} 
                        />
                        <input 
                          required 
                          type="password" 
                          maxLength="3" 
                          placeholder="CVV" 
                          className="form-input" 
                          value={cardCvv}
                          onChange={e => { if (e.target.value.length <= 3) setCardCvv(e.target.value); }} 
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 2.3 WALLET FORM PANEL */}
                {paymentMethod === 'Wallet' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textAlign: 'center' }}>Choose Wallet Provider</span>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      {['Paytm', 'PhonePe', 'Amazon Pay', 'MobiKwik'].map(wall => (
                        <button
                          key={wall}
                          onClick={() => setSelectedWallet(wall)}
                          style={{
                            padding: '12px 6px',
                            borderRadius: '10px',
                            background: selectedWallet === wall ? 'var(--color-primary-glow)' : 'rgba(255,255,255,0.02)',
                            border: '1px solid',
                            borderColor: selectedWallet === wall ? 'var(--color-primary)' : 'var(--border-color)',
                            color: 'white',
                            fontWeight: 'bold',
                            fontSize: '0.8rem'
                          }}
                        >
                          {wall}
                        </button>
                      ))}
                    </div>
                    
                    <div style={{
                      marginTop: '10px',
                      background: 'rgba(255, 255, 255, 0.01)',
                      border: '1px dashed var(--border-color)',
                      padding: '12px',
                      borderRadius: '8px',
                      fontSize: '0.8rem',
                      color: 'var(--text-secondary)',
                      textAlign: 'center'
                    }}>
                      Simulated Wallet Link: balance validation active for **{selectedWallet}** wallet.
                    </div>
                  </div>
                )}

                {/* 2.4 COD (CASH ON DELIVERY) FORM PANEL */}
                {paymentMethod === 'COD' && (
                  <div style={{
                    padding: '20px',
                    borderRadius: '12px',
                    background: 'rgba(255, 90, 0, 0.02)',
                    border: '1px solid var(--border-color-glow)',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                  }}>
                    <div style={{ fontSize: '2rem' }}>🤝</div>
                    <h4 style={{ color: 'white', fontSize: '1rem', fontWeight: 'bold' }}>Pay in Cash at Counter</h4>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                      No online payment required. Place your order now, obtain token number #{orders.length > 0 ? parseInt(orders[orders.length - 1].id) + 1 : '101'}, and pay **₹{total}** at the canteen counter when collecting food!
                    </p>
                  </div>
                )}

                {/* Trigger Payment Button */}
                <button
                  onClick={executePayment}
                  className="btn-primary"
                  style={{ width: '100%', padding: '12px', borderRadius: '8px', justifyContent: 'center', fontSize: '0.9rem' }}
                >
                  {paymentMethod === 'COD' ? 'Confirm Canteen Order' : `Pay ₹${total} Now`}
                </button>
              </div>
            )}

            {/* PROCESSING SECURE TRANSACTION STATE */}
            {paymentProcessingState === 'loading' && (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '40px 0',
                gap: '20px'
              }}>
                {/* CSS Spinner Loader */}
                <div style={{
                  width: '50px',
                  height: '50px',
                  border: '3px solid rgba(255, 90, 0, 0.1)',
                  borderTop: '3px solid var(--color-primary)',
                  borderRadius: '50%',
                  animation: 'float 1s infinite linear'
                }} className="pulse-glow"></div>
                
                <div>
                  <h4 style={{ color: 'white', fontSize: '1.05rem', fontWeight: 'bold', textAlign: 'center' }}>Processing Secure Transaction...</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '6px', textAlign: 'center' }}>
                    Authorizing payment through secure gateway, please wait...
                  </p>
                </div>
              </div>
            )}

            {/* SUCCESS TRANSACTION STATE */}
            {paymentProcessingState === 'success' && (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '40px 0',
                gap: '20px'
              }}>
                <div style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  background: 'var(--color-success-bg)',
                  color: 'var(--color-success)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '28px',
                  border: '2px solid var(--color-success)'
                }}>
                  ✓
                </div>
                
                <div>
                  <h4 style={{ color: 'var(--color-success)', fontSize: '1.2rem', fontWeight: 'bold', textAlign: 'center' }}>Payment Authorized!</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '6px', textAlign: 'center' }}>
                    ₹{total} paid successfully. Generating token receipt...
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating AI Assistant Bubble */}
      <button
        onClick={() => setShowAIDrawer(!showAIDrawer)}
        className="pulse-glow"
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #ff5a00 0%, #d93d00 100%)',
          color: 'white',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 30px rgba(255, 90, 0, 0.4)',
          zIndex: 999,
          transition: 'var(--transition-smooth)'
        }}
      >
        <Sparkles size={28} />
      </button>

      {/* Sleek Slide-out AI Assistant Drawer */}
      {showAIDrawer && (
        <div style={{
          position: 'fixed',
          top: '65px',
          right: 0,
          bottom: 0,
          width: '360px',
          background: 'rgba(10, 10, 11, 0.95)',
          backdropFilter: 'blur(16px)',
          borderLeft: '1px solid var(--border-color)',
          boxShadow: '-10px 0 30px rgba(0,0,0,0.8), -5px 0 15px rgba(255, 90, 0, 0.05)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 998,
          transition: 'var(--transition-smooth)',
          maxHeight: 'calc(100vh - 65px)'
        }}>
          {/* Header */}
          <div style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'rgba(255, 90, 0, 0.02)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ background: 'var(--color-primary-glow)', padding: '6px', borderRadius: '8px', color: 'var(--color-primary)' }}>
                <Brain size={18} />
              </div>
              <div>
                <h3 style={{ fontSize: '0.95rem', color: 'white', fontWeight: 'bold' }}>FoodieAI Smart Assistant</h3>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Online & listening</span>
              </div>
            </div>
            <button 
              onClick={() => setShowAIDrawer(false)}
              style={{ background: 'transparent', color: 'var(--text-secondary)' }}
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages Area */}
          <div style={{
            flexGrow: 1,
            overflowY: 'auto',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }} className="no-scrollbar">
            {aiMessages.map((msg, i) => (
              <div key={i} style={{
                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '85%',
                background: msg.sender === 'user' ? 'var(--color-primary-glow)' : 'rgba(255,255,255,0.02)',
                border: '1px solid',
                borderColor: msg.sender === 'user' ? 'var(--color-primary)' : 'var(--border-color)',
                color: 'white',
                padding: '10px 14px',
                borderRadius: msg.sender === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                fontSize: '0.8rem',
                lineHeight: '1.4'
              }}>
                {msg.text}
              </div>
            ))}

            {/* AI Recommendations Inside Chat */}
            {aiRecommendations.length > 0 && (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                marginTop: '8px',
                background: 'rgba(255, 255, 255, 0.01)',
                border: '1px dashed var(--border-color)',
                padding: '12px',
                borderRadius: '12px'
              }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-primary)', fontWeight: 'bold' }}>🤖 Recommended Dishes:</span>
                {aiRecommendations.map(rec => (
                  <div key={rec.id} style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: 'rgba(255,255,255,0.02)',
                    padding: '8px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color)'
                  }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <img src={rec.image} alt={rec.name} style={{ width: '32px', height: '32px', borderRadius: '4px', objectFit: 'cover' }} />
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '0.75rem', color: 'white', fontWeight: 'bold' }}>{rec.name}</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--color-primary)' }}>₹{rec.price}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        addToCart(rec);
                        speakAnnouncement(`Added ${rec.name} to cart.`);
                      }}
                      className="btn-primary"
                      style={{
                        padding: '4px 10px',
                        fontSize: '0.7rem',
                        borderRadius: '4px',
                        boxShadow: 'none'
                      }}
                    >
                      + Add
                    </button>
                  </div>
                ))}
              </div>
            )}

            {aiLoading && (
              <div style={{
                alignSelf: 'flex-start',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--border-color)',
                padding: '8px 12px',
                borderRadius: '12px',
                fontSize: '0.8rem',
                color: 'var(--text-muted)'
              }}>
                FoodieAI is cooking a response...
              </div>
            )}
          </div>

          {/* Quick Preset Buttons */}
          <div style={{
            display: 'flex',
            gap: '6px',
            overflowX: 'auto',
            padding: '10px 20px',
            borderTop: '1px solid var(--border-color)',
            background: 'rgba(0,0,0,0.1)'
          }} className="no-scrollbar">
            {[
              { label: 'Suggest Protein Lunch', query: 'Recommend a high protein meal' },
              { label: 'Craving Desserts', query: 'What sweet desserts do you have?' },
              { label: 'Handcrafted Drinks', query: 'List refreshing coffees or drinks' },
              { label: 'Surprise Me', query: 'What is popular today?' }
            ].map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setAiQuery(p.query);
                }}
                style={{
                  padding: '6px 12px',
                  background: 'rgba(255, 90, 0, 0.05)',
                  border: '1px solid rgba(255, 90, 0, 0.15)',
                  borderRadius: '9999px',
                  color: 'white',
                  fontSize: '0.7rem',
                  whiteSpace: 'nowrap',
                  fontWeight: '500'
                }}
                className="hover-glow"
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Footer Input Controls */}
          <div style={{
            padding: '16px 20px',
            borderTop: '1px solid var(--border-color)',
            background: 'rgba(10, 10, 11, 0.99)'
          }}>
            <form onSubmit={handleSendChat} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              
              {/* Voice Microphone trigger */}
              <button
                type="button"
                onClick={startListening}
                style={{
                  background: isListening ? 'var(--color-danger)' : 'rgba(255,255,255,0.03)',
                  border: '1px solid',
                  borderColor: isListening ? 'var(--color-danger)' : 'var(--border-color)',
                  color: isListening ? 'white' : 'var(--color-primary)',
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'var(--transition-smooth)'
                }}
                className={isListening ? 'pulse-glow' : ''}
              >
                <Mic size={18} />
              </button>

              <div style={{ position: 'relative', flexGrow: 1 }}>
                <input
                  type="text"
                  placeholder={isListening ? "Listening closely..." : "Ask FoodieAI or type query..."}
                  className="form-input"
                  value={aiQuery}
                  onChange={e => setAiQuery(e.target.value)}
                  style={{ width: '100%', height: '40px', paddingRight: '40px', fontSize: '0.8rem', borderRadius: '20px' }}
                />
                <button
                  type="submit"
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '10px',
                    background: 'transparent',
                    color: 'var(--color-primary)',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <Send size={16} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Delivery Tracking Dashboard overlay */}
      {showDeliveryTracker && trackingOrder && createPortal(
        <DeliveryTracker 
          order={trackingOrder} 
          onClose={() => {
            setShowDeliveryTracker(false);
            setTrackingOrder(null);
          }} 
        />,
        document.body
      )}
    </div>
  );
}
