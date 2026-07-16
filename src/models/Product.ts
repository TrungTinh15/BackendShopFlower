import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  name: string;
  slug: string;
  price: number;
  discountPrice: number | null;
  description: string;
  categoryId: mongoose.Types.ObjectId;
  stock: number;
  sold: number;
  status: 'active' | 'hidden';
  isFeatured: boolean; // 👈 Thêm vào Interface
  images: { url: string; isMain: boolean }[];
  rating: number;
  numReviews: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    price: { type: Number, required: true },
    discountPrice: { type: Number, default: null },
    description: { type: String, required: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    stock: { type: Number, default: 0 },
    sold: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'hidden'], default: 'active' },
    isFeatured: { type: Boolean, default: false }, // 👈 Thêm vào Schema
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    images: [
      {
        url: { type: String, required: true },
        isMain: { type: Boolean, default: false },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model<IProduct>('Product', ProductSchema);