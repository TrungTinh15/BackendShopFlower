import { Request, Response } from 'express';
import Category from '../models/Category.ts';
import Product from '../models/Product.ts';
import Coupon from '../models/Coupon.ts';
import slugify from 'slugify';

export const seedData = async (req: Request, res: Response) => {
  try {
    console.log('Starting data seeding...');
    
    // Check if data already exists
    const categoryCount = await Category.countDocuments();
    const productCount = await Product.countDocuments();
    const couponCount = await Coupon.countDocuments();

    if (categoryCount > 0 || productCount > 0 || couponCount > 0) {
      console.log('Data already exists. Skipping seeding to prevent data loss.');
      return res.status(400).json({ 
        message: 'Dữ liệu đã tồn tại trong hệ thống. Để tránh mất dữ liệu bạn đã tạo, hệ thống không tự động ghi đè. Nếu bạn muốn reset hoàn toàn, hãy xóa dữ liệu thủ công trước.' 
      });
    }

    // Create Categories
    const categories = [
      { name: 'Hoa Hồng', slug: 'hoa-hong' },
      { name: 'Hoa Lan', slug: 'hoa-lan' },
      { name: 'Hoa Cúc', slug: 'hoa-cuc' },
      { name: 'Hoa Ly', slug: 'hoa-ly' },
    ];

    console.log('Inserting categories...');
    const createdCategories = [];
    for (const cat of categories) {
      console.log(`Creating category: ${cat.name}`);
      const created = await Category.create(cat);
      createdCategories.push(created);
    }
    console.log(`Inserted ${createdCategories.length} categories.`);

    if (createdCategories.length === 0) {
      throw new Error('No categories were created. Seeding aborted.');
    }

    // Create Products
    const products = [
      {
        name: 'Bó Hoa Hồng Đỏ Lãng Mạn',
        slug: slugify('Bó Hoa Hồng Đỏ Lãng Mạn', { lower: true, locale: 'vi', remove: /[*+~.()'"!:@]/g }),
        price: 500000,
        description: 'Bó hoa hồng đỏ tươi thắm tượng trưng cho tình yêu nồng cháy.',
        categoryId: createdCategories[0]._id,
        stock: 50,
        images: [{ url: 'https://picsum.photos/seed/rose/400/400', isMain: true }],
      },
      {
        name: 'Chậu Lan Hồ Điệp Trắng',
        slug: slugify('Chậu Lan Hồ Điệp Trắng', { lower: true, locale: 'vi', remove: /[*+~.()'"!:@]/g }),
        price: 1200000,
        description: 'Lan hồ điệp trắng sang trọng, phù hợp làm quà tặng khai trương.',
        categoryId: createdCategories[1]._id,
        stock: 20,
        images: [{ url: 'https://picsum.photos/seed/orchid/400/400', isMain: true }],
      },
      {
        name: 'Bó Hoa Hướng Dương Rực Rỡ',
        slug: slugify('Bó Hoa Hướng Dương Rực Rỡ', { lower: true, locale: 'vi', remove: /[*+~.()'"!:@]/g }),
        price: 350000,
        description: 'Hoa hướng dương mang ý nghĩa niềm tin và hy vọng.',
        categoryId: createdCategories[2]._id,
        stock: 30,
        images: [{ url: 'https://picsum.photos/seed/sunflower/400/400', isMain: true }],
      },
    ];

    console.log('Inserting products...');
    for (const prod of products) {
      console.log(`Creating product: ${prod.name}`);
      await Product.create(prod);
    }
    console.log('Inserted products successfully.');

    // Create Coupons
    const coupons = [
      {
        code: 'GIAM20',
        type: 'percent',
        value: 20,
        minOrderValue: 200000,
        maxDiscount: 100000,
        quantity: 100,
        expiredAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      },
      {
        code: 'FREESHIP',
        type: 'fixed',
        value: 30000,
        minOrderValue: 500000,
        quantity: 50,
        expiredAt: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days
      },
    ];

    console.log('Inserting coupons...');
    for (const cp of coupons) {
      await Coupon.create(cp);
    }
    console.log('Inserted coupons successfully.');

    res.json({ message: 'Data seeded successfully' });
  } catch (error: any) {
    console.error('Seed Data Error:', error);
    res.status(500).json({ 
      message: 'Seeding failed', 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};
