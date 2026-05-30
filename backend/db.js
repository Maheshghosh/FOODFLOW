import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'data.json');

// --- Seeding Data Definition (Identical to Frontend AppContext) ---

const INITIAL_MENU = [
  {
    id: 1,
    name: 'Burger Combo',
    category: 'Burger',
    price: 120,
    description: 'Burger + Fries + Coke',
    popular: true,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&q=80',
    status: 'Active'
  },
  {
    id: 2,
    name: 'Chicken Roll',
    category: 'Rolls',
    price: 80,
    description: 'Spicy chicken roll',
    popular: false,
    image: 'http://spicyworld.in/recipeimages/bhuna-chicken-roll.jpg',
    status: 'Active'
  },
  {
    id: 3,
    name: 'Veg Pizza',
    category: 'Pizza',
    price: 150,
    description: 'Cheesy veg pizza',
    popular: false,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&q=80',
    status: 'Active'
  },
  {
    id: 4,
    name: 'Cold Coffee',
    category: 'Drinks',
    price: 70,
    description: 'Refreshing cold coffee',
    popular: false,
    image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=500&q=80',
    status: 'Active'
  },
  {
    id: 5,
    name: 'Chicken Biryani',
    category: 'Chicken',
    price: 140,
    description: 'Aromatic chicken biryani',
    popular: false,
    image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=500&q=80',
    status: 'Active'
  },
  {
    id: 6,
    name: 'Fried Chicken',
    category: 'Chicken',
    price: 110,
    description: 'Crispy fried chicken',
    popular: false,
    image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=500&q=80',
    status: 'Active'
  },
  {
    id: 7,
    name: 'Margherita Pizza',
    category: 'Pizza',
    price: 130,
    description: 'Classic mozzarella & basil pizza',
    popular: true,
    image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=500&q=80',
    status: 'Active'
  },
  {
    id: 8,
    name: 'Double Cheese Burger',
    category: 'Burger',
    price: 90,
    description: 'Two juicy patties with cheddar',
    popular: false,
    image: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=500&q=80',
    status: 'Active'
  },
  {
    id: 9,
    name: 'Mango Smoothie',
    category: 'Drinks',
    price: 60,
    description: 'Fresh tropical mango blend',
    popular: false,
    image: 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=500&q=80',
    status: 'Active'
  },
  {
    id: 10,
    name: 'Paneer Roll',
    category: 'Rolls',
    price: 75,
    description: 'Grilled spiced paneer wrap',
    popular: false,
    image: 'https://i.pinimg.com/originals/ce/68/2a/ce682a97579081bc5341b10b44ba5709.webp',
    status: 'Active'
  },
  {
    id: 11,
    name: 'Chocolate Lava Cake',
    category: 'Desserts',
    price: 50,
    description: 'Warm chocolate cake with gooey center',
    popular: true,
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500&q=80',
    status: 'Active'
  },
  {
    id: 12,
    name: 'Snack Combo Basket',
    category: 'Combo',
    price: 160,
    description: 'Nuggets + Onion Rings + Dip',
    popular: false,
    image: 'https://images.unsplash.com/photo-1534939561126-855b8675edd7?w=500&q=80',
    status: 'Active'
  }
];

const categoriesList = ['Pizza', 'Burger', 'Chicken', 'Rolls', 'Drinks', 'Desserts', 'Combo'];

const itemData = {
  Pizza: {
    adjectives: ['Four Cheese Pizza', 'Pepperoni Feast Pizza', 'Truffle Mushroom Pizza', 'Spicy Jalapeno Pizza', 'Garlic Butter Pizza', 'Hawaiian Delight Pizza', 'Cheesy Calzone', 'Veggie Supreme Pizza'],
    images: [
      'https://images.unsplash.com/photo-1573821663912-569905455b1c?w=500&q=80',
      'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500&q=80',
      'https://img.magnific.com/premium-photo/delicious-truffle-mushroom-pizza-this-decadent-pizza-is-made-with-mushroom-cream-cheese_1101743-117.jpg?w=996',
      'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=500&q=80',
      'https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=500&q=80',
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&q=80',
      'https://www.thinerecipes.com/wp-content/uploads/2025/08/u4244513183_Overhead_of_a_golden_cut-open_calzone_on_parchmen_8b35aaf4-9580-484c-9cf7-c93acbc46b09_0.webp',
      'https://images.unsplash.com/photo-1544982503-9f984c14501a?w=500&q=80'
    ],
    basePrice: 140
  },
  Burger: {
    adjectives: ['Crispy Fish Burger', 'Spicy Jalapeno Burger', 'Tandoori Chicken Burger', 'Bacon Avocado Burger', 'Smoky BBQ Burger', 'Monster Cheese Burger', 'Double Decker Veg', 'Spicy Fillet Burger'],
    images: [
      'https://images.unsplash.com/photo-1525059696034-4967a8e1dca2?w=500&q=80',
      'https://images.unsplash.com/photo-1582196016295-f8c8bd4b3a99?w=500&q=80',
      'https://images.unsplash.com/photo-1608767221051-2b9d18f35a2f?w=500&q=80',
      'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=500&q=80',
      'https://images.unsplash.com/photo-1521305916504-4a1121188589?w=500&q=80',
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&q=80',
      'https://images.unsplash.com/photo-1550547660-d9450f859349?w=500&q=80',
      'https://images.unsplash.com/photo-1625813506062-0aeb1d7a094b?w=500&q=80'
    ],
    basePrice: 90
  },
  Chicken: {
    adjectives: ['Garlic Parmesan Wings', 'Popcorn Chicken Bucket', 'Tandoori Tangdi Grill', 'Lemon Butter Chicken', 'Hot BBQ Wings'],
    images: [
      'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=500&q=80',
      'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=500&q=80',
      'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=500&q=80',
      'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=500&q=80',
      'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?w=500&q=80'
    ],
    basePrice: 120
  },
  Rolls: {
    adjectives: ['Mutton Shawarma Wrap', 'Egg Cheese Roll', 'Paneer Tikka wrap', 'Soya Chaap Wrap', 'Cheesy Egg Salad Roll'],
    images: [
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=500&q=80',
      'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=500&q=80',
      'https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=500&q=80',
      'https://images.unsplash.com/photo-1610614819513-58e34989848b?w=500&q=80',
      'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?w=500&q=80'
    ],
    basePrice: 75
  },
  Drinks: {
    adjectives: ['Strawberry Milkshake', 'Fresh Mint Mojito', 'Oreo Frappe Shake', 'Ice Lemon Tea Cup', 'Hot Caramel Cappuccino'],
    images: [
      'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=500&q=80',
      'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500&q=80',
      'https://images.unsplash.com/photo-1579954115545-a95591f28bfc?w=500&q=80',
      'https://images.unsplash.com/photo-1497534446932-c925b458314e?w=500&q=80',
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500&q=80'
    ],
    basePrice: 60
  },
  Desserts: {
    adjectives: ['New York Cheesecake', 'Red Velvet Pastry Slice', 'Warm Apple Cinnamon Pie', 'Tiramisu Coffee Cup', 'Blueberry Cream Muffin', 'Double Chocolate Fudge Brownie'],
    images: [
      'https://tornadoughalli.com/wp-content/uploads/2018/09/NEW-YORK-STYLE-CHEESECAKE2-2.jpg',
      'https://theskylights.in/wp-content/uploads/2024/10/item-643d2228cd125.jpg',
      'https://images.unsplash.com/photo-1519869325930-281384150729?w=500&q=80',
      'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=500&q=80',
      'https://images.unsplash.com/photo-1607958996333-41aef7caefaa?w=500&q=80',
      'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500&q=80'
    ],
    basePrice: 50
  },
  Combo: {
    adjectives: ['Student Hangout Platter', 'Office Lunch Bento Box', 'Mega Pizza Party Combo', 'Movie Night Special basket', 'Weekend Family Dinner Feast', 'Weekend Feast Bucket Combo'],
    images: [
      'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=500&q=80',
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80',
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&q=80',
      'https://i.pinimg.com/originals/a9/a8/92/a9a892f86df24f1f02b57a2eb1ef584a.jpg',
      'https://images.unsplash.com/photo-1544025162-d76694265947?w=500&q=80',
      'https://images.unsplash.com/photo-1534939561126-855b8675edd7?w=500&q=80'
    ],
    basePrice: 170
  }
};

const seedMenu = () => {
  const generated = [...INITIAL_MENU];
  let currentId = 13;
  categoriesList.forEach(category => {
    const data = itemData[category];
    data.adjectives.forEach((adj, idx) => {
      generated.push({
        id: currentId++,
        name: adj,
        category: category,
        price: data.basePrice + (idx * 15),
        description: `Premium ${adj.toLowerCase()} prepared fresh with authentic canteen herbs, signature spices, and fresh dressings.`,
        popular: idx % 3 === 0,
        image: data.images[idx],
        status: 'Active'
      });
    });
  });
  return generated;
};

const INITIAL_ORDERS = [
  {
    id: '100',
    items: [{ id: 6, name: 'Fried Chicken', price: 110, quantity: 2 }],
    status: 'Preparing',
    timestamp: '10:20 AM',
    total: 220,
    customerName: 'Customer',
    paymentMethod: 'UPI',
    paymentStatus: 'Paid'
  },
  {
    id: '101',
    items: [{ id: 5, name: 'Chicken Biryani', price: 140, quantity: 1 }],
    status: 'Preparing',
    timestamp: '10:25 AM',
    total: 140,
    customerName: 'Rahul',
    paymentMethod: 'Card',
    paymentStatus: 'Paid'
  },
  {
    id: '102',
    items: [
      { id: 1, name: 'Burger Combo', price: 120, quantity: 2 },
      { id: 4, name: 'Cold Coffee', price: 70, quantity: 1 }
    ],
    status: 'New',
    timestamp: '10:29 AM',
    total: 310,
    customerName: 'Customer',
    paymentMethod: 'COD',
    paymentStatus: 'Pending'
  },
  {
    id: '103',
    items: [{ id: 2, name: 'Chicken Roll', price: 80, quantity: 1 }],
    status: 'New',
    timestamp: '10:30 AM',
    total: 80,
    customerName: 'Amit',
    paymentMethod: 'UPI',
    paymentStatus: 'Paid'
  },
  {
    id: '104',
    items: [{ id: 3, name: 'Veg Pizza', price: 150, quantity: 1 }],
    status: 'New',
    timestamp: '10:32 AM',
    total: 150,
    customerName: 'Priya',
    paymentMethod: 'Wallet',
    paymentStatus: 'Paid'
  }
];

const INITIAL_CANTEENS = [
  { id: 1, name: 'Main Cafeteria', status: 'Open', location: 'Block A, Ground Floor', ordersCount: 12 },
  { id: 2, name: 'South Food Court', status: 'Open', location: 'South Block, Floor 2', ordersCount: 8 },
  { id: 3, name: 'Central Canteen', status: 'Open', location: 'Administrative Block', ordersCount: 25 },
  { id: 4, name: 'North Cafe', status: 'Closed', location: 'North Campus wing', ordersCount: 0 }
];

const INITIAL_USERS = [
  { email: 'customer@example.com', name: 'Customer', password: 'password', role: 'customer' },
  { email: 'admin@foodflow.com', name: 'Admin', password: 'admin', role: 'admin' }
];

const INITIAL_SETTINGS = {
  outletName: 'FoodFlow',
  deliveryCharge: 20,
  promoCodeString: 'FOODFLOW20',
  discountPercentConfig: 20
};

// --- Atomic File-based Database implementation ---

class Database {
  constructor() {
    this.data = null;
    this.writing = false;
  }

  async init() {
    try {
      const raw = await fs.readFile(DATA_FILE, 'utf8');
      this.data = JSON.parse(raw);
    } catch (e) {
      console.log('Seeding initial data to database file...');
      this.data = {
        menuItems: seedMenu(),
        orders: INITIAL_ORDERS,
        canteens: INITIAL_CANTEENS,
        users: INITIAL_USERS,
        settings: INITIAL_SETTINGS
      };
      await this.save();
    }
  }

  async save() {
    if (this.writing) {
      // Small wait-retry loop if already writing to prevent race conditions
      await new Promise(r => setTimeout(r, 50));
      return this.save();
    }
    this.writing = true;
    try {
      const tempPath = `${DATA_FILE}.tmp`;
      const str = JSON.stringify(this.data, null, 2);
      await fs.writeFile(tempPath, str, 'utf8');
      await fs.rename(tempPath, DATA_FILE);
    } catch (e) {
      console.error('Database write error:', e);
    } finally {
      this.writing = false;
    }
  }

  // --- Collection Accessors ---

  getCollection(name) {
    return this.data[name];
  }

  async setCollection(name, value) {
    this.data[name] = value;
    await this.save();
  }
}

const db = new Database();
await db.init();

export default db;
