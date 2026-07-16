import { Request, Response } from 'express';
import Product from '../models/Product.ts';
import Category from '../models/Category.ts';
import slugify from 'slugify';

// Hàm helper để tạo Slug không bao giờ trùng
const generateUniqueSlug = async (name: string) => {
  let slug = slugify(name, { lower: true, strict: true, locale: 'vi' });
  const existingProduct = await Product.findOne({ slug });
  if (existingProduct) {
    // Nếu trùng, thêm suffix là 4 số cuối của timestamp
    slug = `${slug}-${Date.now().toString().slice(-4)}`;
  }
  return slug;
};

export const getProducts = async (req: Request, res: Response) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const { keyword, category, min, max, sort, isFeatured } = req.query;

    const query: any = { status: 'active' };

    if (isFeatured === 'true') {
      query.isFeatured = true;
    }

    if (keyword) {
      query.name = { $regex: keyword, $options: 'i' };
    }

    if (category) {
      const cat = await Category.findOne({ name: category });
      if (cat) {
        query.categoryId = cat._id;
      }
    }

    if (min || max) {
      query.price = {};
      if (min) query.price.$gte = Number(min);
      if (max) query.price.$lte = Number(max);
    }

    let productsQuery = Product.find(query).populate('categoryId', 'name');

    if (sort === 'price_asc') productsQuery = productsQuery.sort({ price: 1 });
    else if (sort === 'price_desc') productsQuery = productsQuery.sort({ price: -1 });
    else if (sort === 'top') productsQuery = productsQuery.sort({ sold: -1, rating: -1 });
    else productsQuery = productsQuery.sort({ createdAt: -1 });

    const count = await Product.countDocuments(query);
    const rawProducts = await productsQuery.limit(limit).skip(skip);

    const products = rawProducts.map((p: any) => {
      const obj = p.toObject();
      // FIX LỖI: Ép kiểu categoryId sang any vì đã populate
      const populatedCategory = obj.categoryId as any;

      return {
        ...obj,
        category: populatedCategory?.name || '',
        categoryId: populatedCategory?._id || obj.categoryId,
        image: obj.images?.[0]?.url || obj.image || '',
      };
    });

    res.json({
      success: true,
      products,
      page,
      pages: Math.ceil(count / limit),
      total: count,
    });
  } catch (error: any) {
    console.error('Error fetching products:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
// Thêm vào cuối file src/controllers/productController.ts
export const getProductStock = async (req: Request, res: Response) => {
  try {
    const product = await Product.findById(req.params.id).select('stock name');
    if (product) {
      res.json({
        success: true,
        stock: product.stock,
        name: product.name
      });
    } else {
      res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
export const getProductById = async (req: Request, res: Response) => {
  try {
    const product = await Product.findById(req.params.id).populate('categoryId', 'name');
    if (product) {
      const obj = product.toObject();
      // FIX LỖI: Ép kiểu categoryId sang any vì đã populate
      const populatedCategory = obj.categoryId as any;

      res.json({
        ...obj,
        category: populatedCategory?.name || '',
        categoryId: populatedCategory?._id || obj.categoryId,
        image: obj.images?.[0]?.url || '',
      });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const createProduct = async (req: Request, res: Response) => {
  try {
    const { name, price, discountPrice, description, categoryId, stock, images, isFeatured } = req.body;

    if (!name || !price || !description || !categoryId) {
      return res.status(400).json({
        message: 'Thiếu thông tin bắt buộc: tên, giá, mô tả và danh mục.',
      });
    }

    const uniqueSlug = await generateUniqueSlug(name);

    const product = new Product({
      name,
      slug: uniqueSlug,
      price,
      discountPrice,
      description,
      categoryId,
      stock,
      images,
      isFeatured: isFeatured || false,
      status: 'active'
    });

    const createdProduct = await product.save();
    res.status(201).json({ success: true, data: createdProduct });
  } catch (error: any) {
    console.error('Error creating product:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProduct = async (req: Request, res: Response) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      if (req.body.name && req.body.name !== product.name) {
        product.slug = await generateUniqueSlug(req.body.name);
      }

      product.name = req.body.name || product.name;
      product.price = req.body.price || product.price;
      product.discountPrice = req.body.discountPrice !== undefined ? req.body.discountPrice : product.discountPrice;
      product.description = req.body.description || product.description;
      product.categoryId = req.body.categoryId || product.categoryId;
      product.stock = req.body.stock !== undefined ? req.body.stock : product.stock;
      product.status = req.body.status || product.status;
      product.images = req.body.images || product.images;
      // TS sẽ không lỗi nếu bạn đã sửa Product Model IProduct interface
      (product as any).isFeatured = req.body.isFeatured !== undefined ? req.body.isFeatured : (product as any).isFeatured;

      const updatedProduct = await product.save();
      res.json({ success: true, data: updatedProduct });
    } else {
      res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      await product.deleteOne();
      res.json({ success: true, message: 'Product removed' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};