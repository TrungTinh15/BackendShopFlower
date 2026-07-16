import { Response } from 'express';
import Coupon from '../models/Coupon';

export const getAllCoupons = async (req: any, res: Response) => {
  try {
    const coupons = await Coupon.find({}).sort({ createdAt: -1 });
    res.json(coupons);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const applyCoupon = async (req: any, res: Response) => {
  const { code, orderValue } = req.body;
  try {
    const coupon = await Coupon.findOne({ code, expiredAt: { $gt: new Date() } });

    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found or expired' });
    }

    if (coupon.used >= coupon.quantity) {
      return res.status(400).json({ message: 'Coupon limit reached' });
    }

    if (orderValue < coupon.minOrderValue) {
      return res.status(400).json({ message: `Order value must be at least ${coupon.minOrderValue}` });
    }

    let discount = 0;
    if (coupon.type === 'percent') {
      discount = (orderValue * coupon.value) / 100;
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
    } else {
      discount = coupon.value;
    }

    res.json({
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      discount,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getCouponByCode = async (req: any, res: Response) => {
  const { code } = req.params;
  try {
    const coupon = await Coupon.findOne({ code, expiredAt: { $gt: new Date() } });

    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found or expired' });
    }

    if (coupon.used >= coupon.quantity) {
      return res.status(400).json({ message: 'Coupon limit reached' });
    }

    res.json({
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      minOrderValue: coupon.minOrderValue,
      maxDiscount: coupon.maxDiscount,
      expiredAt: coupon.expiredAt,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const createCoupon = async (req: any, res: Response) => {
  try {
    const { code, type, value, minOrderValue, maxDiscount, quantity, expiredAt } = req.body;
    const coupon = new Coupon({
      code,
      type,
      value,
      minOrderValue,
      maxDiscount,
      quantity,
      expiredAt,
    });
    const createdCoupon = await coupon.save();
    res.status(201).json(createdCoupon);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateCoupon = async (req: any, res: Response) => {
  try {
    const { code, type, value, minOrderValue, maxDiscount, quantity, expiredAt } = req.body;
    const coupon = await Coupon.findById(req.params.id);
    if (coupon) {
      coupon.code = code || coupon.code;
      coupon.type = type || coupon.type;
      coupon.value = value || coupon.value;
      coupon.minOrderValue = minOrderValue !== undefined ? minOrderValue : coupon.minOrderValue;
      coupon.maxDiscount = maxDiscount !== undefined ? maxDiscount : coupon.maxDiscount;
      coupon.quantity = quantity !== undefined ? quantity : coupon.quantity;
      coupon.expiredAt = expiredAt || coupon.expiredAt;

      const updatedCoupon = await coupon.save();
      res.json(updatedCoupon);
    } else {
      res.status(404).json({ message: 'Coupon not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteCoupon = async (req: any, res: Response) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (coupon) {
      res.json({ message: 'Coupon removed' });
    } else {
      res.status(404).json({ message: 'Coupon not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
