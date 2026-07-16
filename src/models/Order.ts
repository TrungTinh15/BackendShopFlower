import mongoose, { Schema, Document } from 'mongoose';

export interface IOrderItem {
  productId: mongoose.Types.ObjectId;
  productName: string; // Snapshot
  price: number; // Snapshot
  quantity: number;
  total: number;
}

export interface IOrderAddress {
  fullName: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  detail: string;
}

export interface IOrder extends Document {
  code: string;
  userId: mongoose.Types.ObjectId;
  status: 'pending' | 'confirmed' | 'shipping' | 'delivered' | 'cancelled';
  totalPrice: number;
  shippingFee: number;
  discountAmount: number;
  finalPrice: number;
  paymentMethod: 'cod' | 'momo' | 'vnpay' | 'bank'; // <--- ĐÃ CẬP NHẬT Ở ĐÂY
  paymentStatus: 'unpaid' | 'paid' | 'failed';
  note: string | null;
  message: string | null; // Flower message
  deliveryTime: Date | null;
  paidAt: Date | null;
  paymentResult: {
    id: string;
    status: string;
    update_time: string;
    email_address: string;
  } | null;
  address: IOrderAddress;
  items: IOrderItem[];
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema: Schema = new Schema(
  {
    code: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'shipping', 'delivered', 'cancelled'],
      default: 'pending',
    },
    totalPrice: { type: Number, required: true },
    shippingFee: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    finalPrice: { type: Number, required: true },
    // Enum ở Schema đã khớp với Interface
    paymentMethod: { type: String, enum: ['cod', 'momo', 'vnpay', 'bank'], required: true },
    paymentStatus: { type: String, enum: ['unpaid', 'paid', 'failed'], default: 'unpaid' },
    note: { type: String, default: null },
    message: { type: String, default: null },
    deliveryTime: { type: Date, default: null },
    paidAt: { type: Date, default: null },
    paymentResult: {
      id: { type: String },
      status: { type: String },
      update_time: { type: String },
      email_address: { type: String },
    },
    address: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      province: { type: String, required: true },
      district: { type: String, required: true },
      ward: { type: String, required: true },
      detail: { type: String, required: true },
    },
    items: [
      {
        productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
        productName: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true },
        total: { type: Number, required: true },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model<IOrder>('Order', OrderSchema);