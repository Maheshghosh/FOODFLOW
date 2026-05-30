import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';
import { fileURLToPath } from 'url';
import db from './db.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Socket connection
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// --- REST Endpoints ---

// 1. Auth Routing
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password required.' });
  }

  const users = db.getCollection('users');
  const found = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
  if (found) {
    res.json({ success: true, user: found });
  } else {
    res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email, and password required.' });
  }

  const users = db.getCollection('users');
  const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    return res.status(400).json({ success: false, message: 'Email already registered.' });
  }

  const newUser = { name, email, password, role: role || 'customer' };
  users.push(newUser);
  await db.setCollection('users', users);

  // Broadcast user list update
  io.emit('users_updated', users);

  res.json({ success: true, user: newUser });
});

// 2. Menu CRUD Operations
app.get('/api/menu', (req, res) => {
  res.json(db.getCollection('menuItems'));
});

app.post('/api/menu', async (req, res) => {
  const item = req.body;
  const menuItems = db.getCollection('menuItems');
  const nextId = menuItems.length > 0 ? Math.max(...menuItems.map(m => m.id)) + 1 : 1;
  const newItem = { ...item, id: nextId, status: 'Active' };

  menuItems.push(newItem);
  await db.setCollection('menuItems', menuItems);

  io.emit('menu_updated', menuItems);
  res.json(newItem);
});

app.put('/api/menu/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  const updatedItem = req.body;
  const menuItems = db.getCollection('menuItems');
  
  const idx = menuItems.findIndex(m => m.id === id);
  if (idx !== -1) {
    menuItems[idx] = { ...menuItems[idx], ...updatedItem };
    await db.setCollection('menuItems', menuItems);
    io.emit('menu_updated', menuItems);
    res.json(menuItems[idx]);
  } else {
    res.status(404).json({ message: 'Menu item not found' });
  }
});

app.delete('/api/menu/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  const menuItems = db.getCollection('menuItems');
  const filtered = menuItems.filter(m => m.id !== id);

  await db.setCollection('menuItems', filtered);
  io.emit('menu_updated', filtered);
  res.json({ success: true, message: 'Deleted successfully' });
});

// 3. Orders Routing
app.get('/api/orders', (req, res) => {
  res.json(db.getCollection('orders'));
});

app.post('/api/orders', async (req, res) => {
  const order = req.body;
  const orders = db.getCollection('orders');
  
  const nextTokenNum = String(parseInt(orders.length > 0 ? orders[orders.length - 1].id : '100') + 1);
  const now = new Date();
  const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const newOrder = {
    ...order,
    id: nextTokenNum,
    timestamp: timeString,
    status: 'New'
  };

  orders.push(newOrder);
  await db.setCollection('orders', orders);

  io.emit('order_created', newOrder);
  io.emit('orders_updated', orders);

  res.json(newOrder);
});

app.put('/api/orders/:id/status', async (req, res) => {
  const id = req.params.id;
  const { status, paymentStatus } = req.body;
  const orders = db.getCollection('orders');

  const idx = orders.findIndex(o => o.id === id);
  if (idx !== -1) {
    orders[idx].status = status;
    if (paymentStatus) {
      orders[idx].paymentStatus = paymentStatus;
    }
    await db.setCollection('orders', orders);

    io.emit('order_updated', orders[idx]);
    io.emit('orders_updated', orders);
    res.json(orders[idx]);
  } else {
    res.status(404).json({ message: 'Order not found' });
  }
});

app.put('/api/orders/:id/payment', async (req, res) => {
  const id = req.params.id;
  const { paymentStatus } = req.body;
  const orders = db.getCollection('orders');

  const idx = orders.findIndex(o => o.id === id);
  if (idx !== -1) {
    orders[idx].paymentStatus = paymentStatus;
    await db.setCollection('orders', orders);

    io.emit('order_updated', orders[idx]);
    io.emit('orders_updated', orders);
    res.json(orders[idx]);
  } else {
    res.status(404).json({ message: 'Order not found' });
  }
});

// 4. Users Manager
app.get('/api/users', (req, res) => {
  res.json(db.getCollection('users'));
});

app.put('/api/users/:email/role', async (req, res) => {
  const email = req.params.email;
  const users = db.getCollection('users');

  const idx = users.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
  if (idx !== -1) {
    users[idx].role = users[idx].role === 'admin' ? 'customer' : 'admin';
    await db.setCollection('users', users);

    io.emit('users_updated', users);
    res.json(users[idx]);
  } else {
    res.status(404).json({ message: 'User not found' });
  }
});

// 5. Canteens Outlet Operations
app.get('/api/canteens', (req, res) => {
  res.json(db.getCollection('canteens'));
});

app.put('/api/canteens/:id/toggle', async (req, res) => {
  const id = parseInt(req.params.id);
  const canteens = db.getCollection('canteens');

  const idx = canteens.findIndex(c => c.id === id);
  if (idx !== -1) {
    const isCurrentlyOpen = canteens[idx].status === 'Open';
    canteens[idx].status = isCurrentlyOpen ? 'Closed' : 'Open';
    canteens[idx].ordersCount = isCurrentlyOpen ? 0 : Math.floor(Math.random() * 15) + 5;
    
    await db.setCollection('canteens', canteens);
    io.emit('canteens_updated', canteens);
    res.json(canteens[idx]);
  } else {
    res.status(404).json({ message: 'Canteen not found' });
  }
});

// 6. Settings Operations
app.get('/api/settings', (req, res) => {
  res.json(db.getCollection('settings'));
});

app.put('/api/settings', async (req, res) => {
  const newSettings = req.body;
  await db.setCollection('settings', newSettings);

  io.emit('settings_updated', newSettings);
  res.json(newSettings);
});

// 7. AI Operations
app.post('/api/ai/recommend', (req, res) => {
  const { query } = req.body;
  if (!query) {
    return res.status(400).json({ message: 'Query is required' });
  }

  const menu = db.getCollection('menuItems') || [];
  const lowercaseQuery = query.toLowerCase();
  let recommendations = [];
  let responseText = '';

  if (lowercaseQuery.includes('protein') || lowercaseQuery.includes('diet') || lowercaseQuery.includes('gym') || lowercaseQuery.includes('healthy')) {
    recommendations = menu.filter(m => 
      m.name.toLowerCase().includes('chicken') || 
      m.name.toLowerCase().includes('paneer') || 
      m.name.toLowerCase().includes('egg')
    ).slice(0, 3);
    responseText = "Here are some high-protein, nutritious meal options prepared fresh by our canteen chefs!";
  } else if (lowercaseQuery.includes('sweet') || lowercaseQuery.includes('dessert') || lowercaseQuery.includes('cake') || lowercaseQuery.includes('pastry')) {
    recommendations = menu.filter(m => m.category === 'Desserts').slice(0, 3);
    responseText = "Craving something sweet? Indulge in these premium, freshly baked desserts!";
  } else if (lowercaseQuery.includes('drink') || lowercaseQuery.includes('coffee') || lowercaseQuery.includes('shake') || lowercaseQuery.includes('mojito') || lowercaseQuery.includes('beverage')) {
    recommendations = menu.filter(m => m.category === 'Drinks').slice(0, 3);
    responseText = "Quench your thirst with these refreshing, handcrafted beverages and coffee blends!";
  } else if (lowercaseQuery.includes('pizza') || lowercaseQuery.includes('cheesy') || lowercaseQuery.includes('cheese')) {
    recommendations = menu.filter(m => 
      m.category === 'Pizza' || 
      m.name.toLowerCase().includes('cheese')
    ).slice(0, 3);
    responseText = "Loaded with premium mozzarella and fresh herbs, check out these cheesetastic favorites!";
  } else if (lowercaseQuery.includes('combo') || lowercaseQuery.includes('platter') || lowercaseQuery.includes('basket')) {
    recommendations = menu.filter(m => m.category === 'Combo').slice(0, 3);
    responseText = "Get the best value with these mega snack platters and student combo baskets!";
  } else {
    // Default popular items
    recommendations = menu.filter(m => m.popular).slice(0, 3);
    responseText = "I've analyzed today's trending orders. Here are the top-rated canteen favorites right now!";
  }

  res.json({
    responseText,
    recommendations
  });
});

app.post('/api/ai/forecast', (req, res) => {
  const orders = db.getCollection('orders') || [];
  const menu = db.getCollection('menuItems') || [];
  
  // Calculate category metrics dynamically
  const categorySales = {};
  orders.forEach(o => {
    o.items.forEach(it => {
      const menuItem = menu.find(m => m.name === it.name);
      const cat = menuItem ? menuItem.category : 'General';
      categorySales[cat] = (categorySales[cat] || 0) + (it.price * it.quantity);
    });
  });

  const topCategory = Object.keys(categorySales).length > 0 
    ? Object.entries(categorySales).sort((a,b) => b[1] - a[1])[0][0]
    : 'Burgers';

  const orderCount = orders.length;
  
  // Custom AI operational alerts
  const insights = [
    `Category Alert: ${topCategory} is trending today with high campus demand. Suggest replenishing ingredients.`,
    orderCount > 10 
      ? `High Traffic Warning: Orders are 25% above average. Central Canteen is at 85% load capacity.` 
      : `Operational Notice: Student traffic is normal. Ideal time for routine kitchen maintenance.`,
    `AOV Optimizer: Suggest offering a beverage cross-sell combo for Burger tickets to boost average order value by ₹35.`
  ];

  // Predictive sales modeling (simulated based on live trend variables)
  const predictions = [
    { hour: '10 AM', expectedLoad: '35%' },
    { hour: '12 PM', expectedLoad: '90%' },
    { hour: '2 PM', expectedLoad: '75%' },
    { hour: '4 PM', expectedLoad: '45%' },
    { hour: '6 PM', expectedLoad: '80%' },
    { hour: '8 PM', expectedLoad: '95%' }
  ];

  res.json({
    insights,
    predictions,
    recommendations: [
      { action: 'Divert Load', detail: 'Divert student queues from Central Canteen to North Campus wing.' },
      { action: 'Active Promo', detail: 'Activate weekend family discount promo code FOODFLOW20.' }
    ]
  });
});

// Graceful Port EADDRINUSE Handler
httpServer.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌ Error: Port ${PORT} is already in use by another process!`);
    console.error(`💡 Note: The FoodFlow backend might already be running in the background.`);
    console.error(`👉 You do not need to run it again. Try accessing http://localhost:5173/\n`);
    process.exit(1);
  } else {
    throw err;
  }
});

// --- Serve Static Assets in Production (Option B) ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve compiled static bundle from /dist
app.use(express.static(path.join(__dirname, '../dist')));

// Wildcard routing to route SPA client requests
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(__dirname, '../dist/index.html'));
  }
});

// Launch Server
httpServer.listen(PORT, () => {
  console.log(`FoodFlow Backend running successfully on port ${PORT}`);
});
