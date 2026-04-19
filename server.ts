import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs/promises';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { OrderStatus, Category } from './src/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, 'db.json');
const JWT_SECRET = process.env.JWT_SECRET || 'bakery-secret-key';

// Initial Data
const INITIAL_PRODUCTS = [
  {
    id: '1',
    name: 'Bánh Kem Dâu Tây',
    price: 350000,
    salePrice: 299000,
    description: 'Bánh kem tươi với dâu tây Đà Lạt mọng nước, cốt bánh gato mềm mịn.',
    category: Category.CAKE,
    images: ['https://images.unsplash.com/photo-1565958011703-44f9829ba187?q=80&w=800&auto=format&fit=crop'],
    stock: 10,
    rating: 5,
    reviewsCount: 2,
    reviews: [
      { id: 'r1', userName: 'Nguyễn An', rating: 5, comment: 'Bánh rất ngon, dâu tây tươi.', createdAt: new Date().toISOString() },
      { id: 'r2', userName: 'Trần Bình', rating: 5, comment: 'Giao hàng nhanh, bánh đẹp như hình.', createdAt: new Date().toISOString() }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    name: 'Bánh Croissant Bơ Pháp',
    price: 45000,
    description: 'Bánh sừng bò ngàn lớp thơm nồng mùi bơ Pháp nhập khẩu.',
    category: Category.SWEET_BREAD,
    images: ['https://images.unsplash.com/photo-1555507036-ab10bc038206?q=80&w=800&auto=format&fit=crop'],
    stock: 50,
    rating: 4.8,
    reviewsCount: 1,
    reviews: [
      { id: 'r3', userName: 'Lê Chi', rating: 4, comment: 'Bánh thơm bơ, rất giòn.', createdAt: new Date().toISOString() }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: '3',
    name: 'Bánh Mì Ngũ Cốc',
    price: 35000,
    description: 'Bánh mì nguyên cám kết hợp cùng các loại hạt dinh dưỡng.',
    category: Category.BREAD,
    images: ['https://images.unsplash.com/photo-1549931319-a545dcf3bc73?q=80&w=800&auto=format&fit=crop'],
    stock: 30,
    rating: 4.5,
    reviewsCount: 0,
    reviews: [],
    createdAt: new Date().toISOString()
  }
];

async function initDB() {
  try {
    await fs.access(DB_PATH);
  } catch {
    const adminPassword = await bcrypt.hash('123', 10);
    const initialData = {
      users: [
        {
          id: 'admin-1',
          email: 'admin@gmail.com',
          password: adminPassword,
          name: 'Quản trị viên',
          role: 'ADMIN',
          createdAt: new Date().toISOString()
        }
      ],
      products: INITIAL_PRODUCTS,
      orders: [],
      wishlist: []
    };
    await fs.writeFile(DB_PATH, JSON.stringify(initialData, null, 2));
  }
}

async function getDB() {
  const data = await fs.readFile(DB_PATH, 'utf-8');
  return JSON.parse(data);
}

async function saveDB(data: any) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
}

async function startServer() {
  await initDB();
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Auth Middleware
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.sendStatus(403);
      req.user = user;
      next();
    });
  };

  // API Routes
  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const db = await getDB();
    const user = db.users.find((u: any) => u.email === email);

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Email hoặc mật khẩu không chính xác' });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET);
    const { password: _, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword, token });
  });

  app.post('/api/auth/register', async (req, res) => {
    const { email, password, name } = req.body;
    const db = await getDB();

    if (db.users.find((u: any) => u.email === email)) {
      return res.status(400).json({ message: 'Email đã tồn tại' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      id: uuidv4(),
      email,
      password: hashedPassword,
      name,
      role: 'USER',
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    await saveDB(db);

    const token = jwt.sign({ id: newUser.id, role: newUser.role }, JWT_SECRET);
    const { password: _, ...userWithoutPassword } = newUser;
    res.json({ user: userWithoutPassword, token });
  });

  // Products API
  app.get('/api/products', async (req, res) => {
    const db = await getDB();
    res.json(db.products);
  });

  app.get('/api/products/:id', async (req, res) => {
    const db = await getDB();
    const product = db.products.find((p: any) => p.id === req.params.id);
    if (!product) return res.sendStatus(404);
    res.json(product);
  });

  app.post('/api/products/:id/reviews', async (req, res) => {
    const db = await getDB();
    const index = db.products.findIndex((p: any) => p.id === req.params.id);
    if (index === -1) return res.sendStatus(404);
    
    const newReview = {
      id: uuidv4(),
      ...req.body,
      createdAt: new Date().toISOString()
    };
    
    const product = db.products[index];
    product.reviews = product.reviews || [];
    product.reviews.push(newReview);
    product.reviewsCount = product.reviews.length;
    
    // Recalculate rating
    const totalRating = product.reviews.reduce((acc: number, r: any) => acc + r.rating, 0);
    product.rating = Number((totalRating / product.reviewsCount).toFixed(1));
    
    await saveDB(db);
    res.status(201).json(newReview);
  });

  app.post('/api/products', authenticateToken, async (req: any, res: any) => {
    if (req.user.role !== 'ADMIN') return res.sendStatus(403);
    const db = await getDB();
    const newProduct = { ...req.body, id: uuidv4(), createdAt: new Date().toISOString() };
    db.products.push(newProduct);
    await saveDB(db);
    res.status(201).json(newProduct);
  });

  app.put('/api/products/:id', authenticateToken, async (req: any, res: any) => {
    if (req.user.role !== 'ADMIN') return res.sendStatus(403);
    const db = await getDB();
    const index = db.products.findIndex((p: any) => p.id === req.params.id);
    if (index === -1) return res.sendStatus(404);
    db.products[index] = { ...db.products[index], ...req.body };
    await saveDB(db);
    res.json(db.products[index]);
  });

  app.delete('/api/products/:id', authenticateToken, async (req: any, res: any) => {
    if (req.user.role !== 'ADMIN') return res.sendStatus(403);
    const db = await getDB();
    db.products = db.products.filter((p: any) => p.id !== req.params.id);
    await saveDB(db);
    res.sendStatus(204);
  });

  // Orders API
  app.get('/api/orders', authenticateToken, async (req: any, res: any) => {
    const db = await getDB();
    if (req.user.role === 'ADMIN') {
      res.json(db.orders);
    } else {
      res.json(db.orders.filter((o: any) => o.userId === req.user.id));
    }
  });

  app.post('/api/orders', async (req, res) => {
    // Optional auth for orders
    const authHeader = req.headers['authorization'];
    let userId = null;
    if (authHeader) {
      try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET) as any;
        userId = decoded.id;
      } catch (err) {}
    }

    const db = await getDB();
    const newOrder = {
      ...req.body,
      id: uuidv4(),
      userId,
      status: OrderStatus.PENDING,
      createdAt: new Date().toISOString()
    };
    db.orders.push(newOrder);
    await saveDB(db);
    res.status(201).json(newOrder);
  });

  app.patch('/api/orders/:id/status', authenticateToken, async (req: any, res: any) => {
    if (req.user.role !== 'ADMIN') return res.sendStatus(403);
    const db = await getDB();
    const index = db.orders.findIndex((o: any) => o.id === req.params.id);
    if (index === -1) return res.sendStatus(404);
    db.orders[index].status = req.body.status;
    await saveDB(db);
    res.json(db.orders[index]);
  });

  // Stats API
  app.get('/api/stats', authenticateToken, async (req: any, res: any) => {
    if (req.user.role !== 'ADMIN') return res.sendStatus(403);
    const db = await getDB();
    const totalOrders = db.orders.length;
    const totalProducts = db.products.length;
    const totalUsers = db.users.filter((u: any) => u.role === 'USER').length;
    const totalRevenue = db.orders
      .filter((o: any) => o.status === OrderStatus.COMPLETED)
      .reduce((acc: number, o: any) => acc + o.totalAmount, 0);
    
    // Revenue by date
    const revenueByDate = db.orders
      .filter((o: any) => o.status === OrderStatus.COMPLETED)
      .reduce((acc: any, o: any) => {
        const date = o.createdAt.split('T')[0];
        acc[date] = (acc[date] || 0) + o.totalAmount;
        return acc;
      }, {});

    const chartData = Object.entries(revenueByDate).map(([date, amount]) => ({ date, amount }));

    // Top selling products
    const productSales: any = {};
    db.orders.forEach((o: any) => {
      o.items.forEach((item: any) => {
        productSales[item.id] = (productSales[item.id] || 0) + item.quantity;
      });
    });

    const topProducts = db.products
      .map((p: any) => ({
        ...p,
        salesCount: productSales[p.id] || 0
      }))
      .sort((a: any, b: any) => b.salesCount - a.salesCount)
      .slice(0, 5);

    res.json({ totalOrders, totalProducts, totalUsers, totalRevenue, chartData, topProducts });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
