import { Request, Response } from 'express';
import Order from '../models/Order.ts';
import User from '../models/User.ts';
import Product from '../models/Product.ts';

export const getAdminStats = async (req: Request, res: Response) => {
  try {
    const totalOrders = await Order.countDocuments();
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();

    const totalRevenue = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$finalPrice' } } },
    ]);

    res.json({
      revenue: totalRevenue[0]?.total || 0,
      ordersCount: totalOrders,
      usersCount: totalUsers,
      productsCount: totalProducts,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
