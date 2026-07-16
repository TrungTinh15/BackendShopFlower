import { Request, Response } from 'express';
import Order from '../models/Order.ts';

export const createPayment = async (req: any, res: Response) => {
  try {
    const { orderId, paymentMethod } = req.body;
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Mock payment processing
    // In a real app, you would integrate with Stripe/PayPal here
    const paymentResult = {
      id: `pay_${Math.random().toString(36).substr(2, 9)}`,
      status: 'succeeded',
      update_time: new Date().toISOString(),
      email_address: req.user.email,
    };

    order.paymentStatus = 'paid';
    order.paidAt = new Date();
    order.paymentResult = paymentResult;
    
    const updatedOrder = await order.save();
    res.json({ message: 'Payment successful', order: updatedOrder });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const paymentWebhook = async (req: Request, res: Response) => {
  const { orderId, status, paymentResult } = req.body;
  try {
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (status === 'success') {
      order.paymentStatus = 'paid';
      order.paidAt = new Date();
      order.paymentResult = paymentResult;
      // Also update order status to confirmed if it was pending
      if (order.status === 'pending') {
        order.status = 'confirmed';
      }
    } else {
      order.paymentStatus = 'failed';
    }

    await order.save();
    res.json({ received: true, orderId });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
