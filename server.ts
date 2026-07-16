import express, { Request, Response, NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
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

  // --- 1. KẾT NỐI DATABASE ---
  let MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    console.log('⚠️ Không tìm thấy MONGODB_URI. Đang khởi tạo Database ảo (In-Memory)...');
    const mongoServer = await MongoMemoryServer.create();
    MONGODB_URI = mongoServer.getUri();
  }

  try {
    await mongoose.connect(MONGODB_URI);
    console.log(`✅ MongoDB Connected: ${MONGODB_URI.includes('127.0.0.1') ? 'Dữ liệu ảo (RAM)' : 'Dữ liệu thật (Cloud)'}`);
  } catch (err) {
    console.error('❌ Lỗi kết nối MongoDB:', err);
  }

  // --- 2. MIDDLEWARE CƠ BẢN ---
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // --- 3. ĐĂNG KÝ CÁC ROUTE API ---
  console.log('🚀 Đang khởi động các dịch vụ API...');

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

  // Route kiểm tra sức khỏe hệ thống (Dùng để test Postman)
  app.get('/api/health', (req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      message: 'Flower Shop API is running perfectly',
      dbConnection: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
      timestamp: new Date()
    });
  });

  // --- 4. XỬ LÝ LỖI 404 CHO API (QUAN TRỌNG) ---
  // Chặn không cho Vite trả về HTML nếu gọi sai đường dẫn /api
  app.use('/api', (req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      message: `Đường dẫn API [${req.method}] ${req.originalUrl} không tồn tại!`
    });
  });

  // --- 5. TÍCH HỢP FRONTEND (VITE HOẶC STATIC) ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: { port: 24679 } },
      appType: 'spa',
    });
    // Chỉ chạy Vite middleware cho các request không phải /api
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // --- 6. MIDDLEWARE XỬ LÝ LỖI TOÀN CỤC ---
  app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    res.status(statusCode).json({
      success: false,
      message: err.message || 'Lỗi Server nội bộ',
      stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    });
  });

  // --- 7. LẮNG NGHE CỔNG ---
  app.listen(PORT, () => {
    console.log(`-----------------------------------------------`);
    console.log(`🚀 Server đang chạy tại: http://localhost:${PORT}`);
    console.log(`📡 API Health Check: http://localhost:${PORT}/api/health`);
    console.log(`-----------------------------------------------`);
  });
}

startServer();