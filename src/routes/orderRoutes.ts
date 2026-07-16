import express from "express";
// BỎ ĐUÔI .ts ở cuối dòng import này:
import {
  createOrder,
  getOrderById,
  getMyOrders,
  updateOrderStatus,
  getAllOrders,
  cancelOrder,
  getOrderStats
} from "../controllers/orderController";
import { protect, admin } from "../middleware/auth"; // Bỏ cả đuôi .ts ở đây nếu có

const router = express.Router();

router.post("/", protect, createOrder);
router.get("/my", protect, getMyOrders);
router.get("/stats", protect, admin, getOrderStats);
router.get("/", protect, admin, getAllOrders);
router.get("/:id", protect, getOrderById);
router.put("/:id/cancel", protect, cancelOrder);
router.put("/:id/status", protect, admin, updateOrderStatus);

export default router;