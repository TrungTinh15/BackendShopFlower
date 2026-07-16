import { Response } from 'express';
import Review from '../models/Review.ts';
import Product from '../models/Product.ts';
import Order from '../models/Order.ts';

export const createReview = async (req: any, res: Response) => {
  const { productId, orderId, rating, comment } = req.body;
  try {
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to review this order' });
    }

    if (order.status !== 'delivered') {
      return res.status(400).json({ message: 'Can only review delivered orders' });
    }

    const alreadyReviewed = await Review.findOne({ userId: req.user._id, productId, orderId });
    if (alreadyReviewed) {
      return res.status(400).json({ message: 'Product already reviewed for this order' });
    }

    const review = new Review({
      userId: req.user._id,
      productId,
      orderId,
      rating,
      comment,
    });

    await review.save();

    // Update product rating
    const reviews = await Review.find({ productId });
    const numReviews = reviews.length;
    const avgRating = reviews.reduce((acc, item) => item.rating + acc, 0) / numReviews;

    await Product.findByIdAndUpdate(productId, {
      rating: avgRating,
      numReviews: numReviews,
    });

    res.status(201).json({ message: 'Review added' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getProductReviews = async (req: any, res: Response) => {
  try {
    const reviews = await Review.find({ productId: req.params.productId }).populate('userId', 'name');
    res.json(reviews);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
