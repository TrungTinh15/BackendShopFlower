import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

// Import Routes
import authRoutes from './src/routes/authRoutes';
import productRoutes from './src/routes/productRoutes';
import orderRoutes from './src/routes/orderRoutes';
import categoryRoutes from './src/routes/categoryRoutes';
import cartRoutes from './src/routes/cartRoutes';
import paymentRoutes from './src/routes/paymentRoutes';
import reviewRoutes from './src/routes/reviewRoutes';
import couponRoutes from './src/routes/couponRoutes';
import uploadRoutes from './src/routes/uploadRoutes';
import addressRoutes from './src/routes/addressRoutes';
import adminRoutes from './src/routes/adminRoutes';
import contactRoutes from './src/routes/contactRoutes';
import { seedData } from './src/controllers/seedController';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 5000;

  // =========================
  // Kết nối MongoDB
  // =========================
  let MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    console.log('⚠️ Không tìm thấy MONGODB_URI. Khởi tạo MongoDB Memory...');
    const mongoServer = await MongoMemoryServer.create();
    MONGODB_URI = mongoServer.getUri();
  }

  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB Connected');
  } catch (err) {
    console.error('❌ MongoDB Connection Error:', err);
    process.exit(1);
  }

  // =========================
  // Middleware
  // =========================
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // =========================
  // API Routes
  // =========================
  app.use('/api/auth', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/cart', cartRoutes);
  app.use('/api/payment', paymentRoutes);
  app.use('/api/reviews', reviewRoutes);
  app.use('/api/coupons', couponRoutes);
  app.use('/api/upload', uploadRoutes);
  app.use('/api/addresses', addressRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/contact', contactRoutes);

  app.post('/api/seed', seedData);

  // =========================
  // Health Check
  // =========================
  app.get('/api/health', (req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      status: 'ok',
      message: 'Flower Shop API is running',
      dbConnection:
        mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
      timestamp: new Date(),
    });
  });

  // =========================
  // Route gốc
  // =========================
  app.get('/', (req: Request, res: Response) => {
    res.json({
      success: true,
      message: 'Flower Shop Backend Running',
    });
  });

  // =========================
  // 404 API
  // =========================
  app.use('/api', (req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      message: `API ${req.method} ${req.originalUrl} không tồn tại`,
    });
  });

  // =========================
  // Error Handler
  // =========================
  app.use(
    (err: any, req: Request, res: Response, next: NextFunction) => {
      console.error(err);

      res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error',
      });
    }
  );

  // =========================
  // Start Server
  // =========================
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
}

startServer();