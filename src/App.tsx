import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Flower, ShoppingBag, Users, Package, CheckCircle, AlertCircle, RefreshCw, Database, Code, Edit, Trash2, Plus, ShoppingCart, Terminal, User, Search, Tag, ShieldCheck, Star, MessageSquare, X, Edit2, Percent } from 'lucide-react';

export default function App() {
  const [status, setStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [message, setMessage] = useState('');
  const [testUser, setTestUser] = useState<any>(null);
  const [testCouponCode, setTestCouponCode] = useState('');
  const [testOrderValue, setTestOrderValue] = useState(500000);
  const [testCouponResult, setTestCouponResult] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [cart, setCart] = useState<any>(null);
  const [myOrders, setMyOrders] = useState<any[]>([]);
  const [lastOrder, setLastOrder] = useState<any>(null);
  const [orderStats, setOrderStats] = useState<any>(null);
  const [allOrders, setAllOrders] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [editingCoupon, setEditingCoupon] = useState<any>(null);
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    type: 'percent' as 'percent' | 'fixed',
    value: 0,
    minOrderValue: 0,
    maxDiscount: null as number | null,
    quantity: 100,
    expiredAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  });
  const [productReviews, setProductReviews] = useState<any[]>([]);
  const [selectedProductForReviews, setSelectedProductForReviews] = useState<any>(null);
  const [orderFilter, setOrderFilter] = useState({ status: '', paymentStatus: '', paymentMethod: '' });
  const [activeTab, setActiveTab] = useState('all');
  const [productPrep, setProductPrep] = useState<any[]>([]);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [newCategory, setNewCategory] = useState({ name: '', parentId: '' });
  const [isAddingNewCategory, setIsAddingNewCategory] = useState(false);
  const [isEditingNewCategory, setIsEditingNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategoryName, setEditingCategoryName] = useState('');
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: 0,
    discountPrice: null as number | null,
    category: '',
    stock: 10,
    status: 'active' as 'active' | 'hidden',
    images: [{ url: 'https://picsum.photos/seed/flower/400/400', isMain: true }]
  });

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/health');
      const data = await res.json();
      setStatus(data);
    } catch (err) {
      console.error('Error fetching status:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    setMessage('');
    try {
      const res = await fetch('/api/seed', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setMessage(data.message || 'Khởi tạo dữ liệu thành công!');
      } else {
        setMessage(data.message || 'Khởi tạo dữ liệu thất bại.');
      }
      await Promise.all([fetchStatus(), fetchProducts(), fetchCategories()]);
    } catch (err) {
      setMessage('Lỗi kết nối khi khởi tạo dữ liệu');
    } finally {
      setSeeding(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      if (res.ok && data.products && Array.isArray(data.products)) {
        setProducts(data.products);
      } else if (res.ok && Array.isArray(data)) {
        // Fallback for old API if any
        setProducts(data);
      } else {
        console.error('Failed to fetch products:', data);
        setProducts([]);
        if (data.message) setMessage(`Lỗi lấy sản phẩm: ${data.message}`);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
      setProducts([]);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories');
      const data = await res.json();
      setCategories(data);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const fetchOrderStats = async () => {
    if (!testUser || testUser.role !== 'admin') return;
    try {
      const res = await fetch('/api/orders/stats', {
        headers: { 'Authorization': `Bearer ${testUser.token}` }
      });
      const data = await res.json();
      setOrderStats(data);
    } catch (err) {
      console.error('Error fetching order stats:', err);
    }
  };

  const fetchAllOrders = async (customFilter?: any) => {
    if (!testUser || testUser.role !== 'admin') return;
    try {
      const filterToUse = customFilter || orderFilter;
      const query = new URLSearchParams();
      if (filterToUse.status) query.append('status', filterToUse.status);
      if (filterToUse.paymentStatus) query.append('paymentStatus', filterToUse.paymentStatus);
      if (filterToUse.paymentMethod) query.append('paymentMethod', filterToUse.paymentMethod);
      
      const res = await fetch(`/api/orders?${query.toString()}&limit=100`, {
        headers: { 'Authorization': `Bearer ${testUser.token}` }
      });
      const data = await res.json();
      if (data.orders) {
        setAllOrders(data.orders);
        
        // Calculate product preparation summary for active orders (pending, confirmed, processing, shipping)
        const activeOrders = data.orders.filter((o: any) => ['pending', 'confirmed', 'processing', 'shipping'].includes(o.status));
        const prep: any = {};
        activeOrders.forEach((order: any) => {
          order.items.forEach((item: any) => {
            if (!prep[item.productId]) {
              prep[item.productId] = { name: item.productName, quantity: 0, orders: 0 };
            }
            prep[item.productId].quantity += item.quantity;
            prep[item.productId].orders += 1;
          });
        });
        setProductPrep(Object.values(prep));
      }
    } catch (err) {
      console.error('Error fetching all orders:', err);
    }
  };

  const fetchAllUsers = async () => {
    if (!testUser || testUser.role !== 'admin') return;
    try {
      const res = await fetch('/api/auth/users?limit=100', {
        headers: { 'Authorization': `Bearer ${testUser.token}` }
      });
      const data = await res.json();
      if (data.users) {
        setAllUsers(data.users);
      }
    } catch (err) {
      console.error('Error fetching all users:', err);
    }
  };

  const fetchCoupons = async () => {
    if (!testUser || testUser.role !== 'admin') return;
    try {
      const res = await fetch('/api/coupons', {
        headers: { 'Authorization': `Bearer ${testUser.token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setCoupons(data);
      }
    } catch (err) {
      console.error('Error fetching coupons:', err);
    }
  };

  const handleCreateCoupon = async () => {
    if (!testUser || testUser.role !== 'admin') return;
    try {
      const res = await fetch('/api/coupons', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${testUser.token}`
        },
        body: JSON.stringify(newCoupon)
      });
      const data = await res.json();
      if (res.ok) {
        setMessage('Tạo mã giảm giá thành công!');
        setNewCoupon({
          code: '',
          type: 'percent',
          value: 0,
          minOrderValue: 0,
          maxDiscount: null,
          quantity: 100,
          expiredAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        });
        fetchCoupons();
      } else {
        setMessage(`Lỗi: ${data.message}`);
      }
    } catch (err) {
      setMessage('Lỗi kết nối khi tạo mã giảm giá');
    }
  };

  const handleUpdateCoupon = async () => {
    if (!testUser || testUser.role !== 'admin' || !editingCoupon) return;
    try {
      const res = await fetch(`/api/coupons/${editingCoupon._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${testUser.token}`
        },
        body: JSON.stringify(editingCoupon)
      });
      const data = await res.json();
      if (res.ok) {
        setMessage('Cập nhật mã giảm giá thành công!');
        setEditingCoupon(null);
        fetchCoupons();
      } else {
        setMessage(`Lỗi: ${data.message}`);
      }
    } catch (err) {
      setMessage('Lỗi kết nối khi cập nhật mã giảm giá');
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    if (!testUser || testUser.role !== 'admin') return;
    if (!window.confirm('Bạn có chắc chắn muốn xóa mã giảm giá này?')) return;
    try {
      const res = await fetch(`/api/coupons/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${testUser.token}` }
      });
      if (res.ok) {
        setMessage('Xóa mã giảm giá thành công!');
        fetchCoupons();
      }
    } catch (err) {
      setMessage('Lỗi kết nối khi xóa mã giảm giá');
    }
  };

  const fetchProductReviews = async (productId: string) => {
    try {
      const res = await fetch(`/api/reviews/${productId}`);
      const data = await res.json();
      if (res.ok) {
        setProductReviews(data);
      }
    } catch (err) {
      console.error('Error fetching product reviews:', err);
    }
  };

  const handleUpdateUserRole = async (userId: string, newRole: string) => {
    if (!testUser || testUser.role !== 'admin') return;
    try {
      const res = await fetch(`/api/auth/users/${userId}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${testUser.token}` 
        },
        body: JSON.stringify({ role: newRole })
      });
      if (res.ok) {
        setMessage('Cập nhật vai trò người dùng thành công!');
        fetchAllUsers();
      } else {
        const data = await res.json();
        setMessage(`Lỗi cập nhật: ${data.message}`);
      }
    } catch (err) {
      setMessage('Lỗi kết nối khi cập nhật người dùng');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!testUser || testUser.role !== 'admin') return;
    if (!window.confirm('Bạn có chắc chắn muốn xóa người dùng này?')) return;
    try {
      const res = await fetch(`/api/auth/users/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${testUser.token}` }
      });
      if (res.ok) {
        setMessage('Đã xóa người dùng thành công!');
        fetchAllUsers();
      } else {
        const data = await res.json();
        setMessage(`Lỗi xóa: ${data.message}`);
      }
    } catch (err) {
      setMessage('Lỗi kết nối khi xóa người dùng');
    }
  };

  const fetchCart = async () => {
    if (!testUser) return;
    try {
      const res = await fetch('/api/cart', {
        headers: { 'Authorization': `Bearer ${testUser.token}` }
      });
      const data = await res.json();
      setCart(data);
    } catch (err) {
      console.error('Error fetching cart:', err);
    }
  };

  const fetchMyOrders = async () => {
    if (!testUser) return;
    try {
      const res = await fetch('/api/orders/myorders', {
        headers: { 'Authorization': `Bearer ${testUser.token}` }
      });
      const data = await res.json();
      if (Array.isArray(data)) {
        setMyOrders(data);
      }
    } catch (err) {
      console.error('Error fetching my orders:', err);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!testUser) return;
    try {
      const res = await fetch(`/api/orders/${orderId}/cancel`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${testUser.token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setMessage('Đã hủy đơn hàng thành công!');
        fetchMyOrders();
        if (testUser.role === 'admin') {
          fetchAllOrders();
          fetchOrderStats();
        }
      } else {
        setMessage(`Hủy đơn thất bại: ${data.message}`);
      }
    } catch (err) {
      setMessage('Lỗi kết nối khi hủy đơn hàng');
    }
  };

  const handleAddToCart = async (productId: string) => {
    if (!testUser) {
      setMessage('Vui lòng chạy Auth Test trước để đăng nhập.');
      return;
    }
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${testUser.token}`
        },
        body: JSON.stringify({ productId, quantity: 1 })
      });
      const data = await res.json();
      if (res.ok) {
        setCart(data);
        setMessage('Đã thêm sản phẩm vào giỏ hàng!');
      } else {
        setMessage(`Lỗi thêm vào giỏ: ${data.message}`);
      }
    } catch (err) {
      setMessage('Lỗi kết nối khi thêm vào giỏ hàng');
    }
  };

  const handleTestApplyCoupon = async () => {
    if (!testUser) {
      setMessage('Vui lòng chạy Auth Test trước để đăng nhập.');
      return;
    }
    try {
      const res = await fetch('/api/coupons/apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${testUser.token}`
        },
        body: JSON.stringify({ code: testCouponCode, orderValue: testOrderValue })
      });
      const data = await res.json();
      setTestCouponResult(data);
      if (res.ok) {
        setMessage('Áp dụng mã giảm giá thành công!');
      } else {
        setMessage(`Lỗi áp dụng mã: ${data.message}`);
      }
    } catch (err) {
      setMessage('Lỗi kết nối khi áp dụng mã giảm giá');
    }
  };

  const testAuth = async () => {
    setMessage('Testing Auth (Admin)...');
    try {
      // 1. Register Admin
      const regRes = await fetch('/api/auth/register-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Admin User',
          email: `admin${Date.now()}@example.com`,
          password: 'password123',
          phone: '0987654321'
        })
      });
      const userData = await regRes.json();
      if (userData.token) {
        setTestUser(userData);
        setMessage('Auth Success: Admin registered and logged in!');
      } else {
        setMessage(`Auth Failed: ${userData.message}`);
      }
    } catch (err) {
      setMessage('Auth Test Error');
    }
  };

  const testFullApi = async () => {
    setLoading(true);
    setMessage('🚀 Bắt đầu Test Full API chi tiết...');
    const logs: string[] = [];
    const addLog = (msg: string) => {
      console.log(msg);
      logs.push(msg);
      setMessage(`[${logs.length}] ${msg}`);
    };

    try {
      // 1. Seed Data
      addLog('1. Khởi tạo dữ liệu mẫu...');
      await fetch('/api/seed', { method: 'POST' });
      
      // 2. Register & Login
      const email = `test${Date.now()}@example.com`;
      addLog(`2. Đăng ký người dùng mới: ${email}`);
      const regRes = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Test User', email, password: 'password123', phone: '0123456789' })
      });
      const user = await regRes.json();
      const token = user.token;
      setTestUser(user);

      // 3. Get Products
      addLog('3. Lấy danh sách sản phẩm...');
      const prodRes = await fetch('/api/products');
      const { products: prods } = await prodRes.json();
      const firstProd = prods[0];

      // 4. Check Stock
      addLog(`4. Kiểm tra tồn kho sản phẩm: ${firstProd.name}`);
      await fetch(`/api/products/${firstProd._id}/stock`);

      // 5. Add to Cart
      addLog('5. Thêm sản phẩm vào giỏ hàng...');
      await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ productId: firstProd._id, quantity: 2 })
      });

      // 6. Manage Addresses
      addLog('6. Thêm địa chỉ giao hàng...');
      const addrRes = await fetch('/api/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          fullName: 'Test User',
          phone: '0123456789',
          province: 'Hà Nội',
          district: 'Cầu Giấy',
          ward: 'Dịch Vọng',
          detail: 'Số 1 Duy Tân',
          isDefault: true
        })
      });
      const address = await addrRes.json();

      // 7. Check Coupon
      addLog('7. Kiểm tra mã giảm giá: GIAM20');
      await fetch('/api/coupons/GIAM20', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      // 8. Create Order
      addLog('8. Tạo đơn hàng mới...');
      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          shippingAddress: address,
          paymentMethod: 'cod',
          couponCode: 'GIAM20'
        })
      });
      const order = await orderRes.json();
      setLastOrder(order);

      // 9. Cancel Order (Test cancel feature)
      addLog('9. Test hủy đơn hàng vừa tạo...');
      await fetch(`/api/orders/${order._id}/cancel`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      // 10. Admin Actions
      addLog('10. Đăng ký Admin để test quyền quản trị...');
      const adminRegRes = await fetch('/api/auth/register-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Admin', email: `admin${Date.now()}@example.com`, password: 'password123', phone: '0987654321' })
      });
      const adminUser = await adminRegRes.json();
      const adminToken = adminUser.token;

      addLog('11. Admin: Lấy danh sách tất cả đơn hàng...');
      await fetch('/api/orders', {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });

      addLog('12. Admin: Lấy danh sách người dùng...');
      await fetch('/api/auth/users', {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });

      addLog('✅ Hoàn tất Test Full API! Hệ thống hoạt động ổn định.');
      setMessage('✅ Test Full API thành công! Xem console để biết chi tiết.');
      await Promise.all([fetchStatus(), fetchProducts(), fetchCategories()]);
    } catch (err: any) {
      addLog(`❌ Lỗi trong quá trình test: ${err.message}`);
      setMessage(`❌ Test thất bại: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testOrderManagement = async () => {
    setLoading(true);
    setMessage('🚀 Đang tạo dữ liệu test quản lý đơn hàng...');
    try {
      // 1. Seed & Auth
      await fetch('/api/seed', { method: 'POST' });
      const adminEmail = `admin${Date.now()}@example.com`;
      const adminRes = await fetch('/api/auth/register-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Admin Test', email: adminEmail, password: 'password123', phone: '0999999999' })
      });
      const admin = await adminRes.json();
      setTestUser(admin);

      // 2. Get some products
      const prodRes = await fetch('/api/products');
      const { products: prods } = await prodRes.json();
      if (!prods || prods.length < 2) throw new Error('Cần ít nhất 2 sản phẩm để test');

      // 3. Create multiple orders with different states
      const orderScenarios = [
        { status: 'pending', paymentStatus: 'unpaid', paymentMethod: 'cod', items: [{ productId: prods[0]._id, quantity: 1 }] },
        { status: 'confirmed', paymentStatus: 'paid', paymentMethod: 'momo', items: [{ productId: prods[1]._id, quantity: 2 }] },
        { status: 'shipping', paymentStatus: 'unpaid', paymentMethod: 'cod', items: [{ productId: prods[0]._id, quantity: 3 }] },
        { status: 'delivered', paymentStatus: 'paid', paymentMethod: 'vnpay', items: [{ productId: prods[1]._id, quantity: 1 }] },
      ];

      for (const scenario of orderScenarios) {
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${admin.token}` },
          body: JSON.stringify({
            orderItems: scenario.items,
            shippingAddress: { fullName: 'Khách Test', phone: '0123456789', province: 'HCM', district: 'Q1', ward: 'P. Bến Nghé', detail: '123 Lê Lợi' },
            paymentMethod: scenario.paymentMethod,
            itemsPrice: 100000, // Dummy prices for speed
            shippingPrice: 30000,
            totalPrice: 130000
          })
        });
        const order = await res.json();
        
        // Update to desired status/paymentStatus
        await fetch(`/api/orders/${order._id}/status`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${admin.token}` },
          body: JSON.stringify({ status: scenario.status, paymentStatus: scenario.paymentStatus })
        });
      }

      setMessage('✅ Đã tạo 4 đơn hàng mẫu với các trạng thái khác nhau!');
      await Promise.all([fetchOrderStats(), fetchAllOrders()]);
    } catch (err: any) {
      setMessage(`❌ Lỗi test: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProduct = async () => {
    if (!testUser || testUser.role !== 'admin') {
      setMessage('Please run Auth Test first to get an Admin token.');
      return;
    }

    let categoryId = newProduct.category;

    // Handle new category creation if "Other" is selected
    if (isAddingNewCategory && newCategoryName) {
      try {
        const catRes = await fetch('/api/categories', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${testUser.token}`
          },
          body: JSON.stringify({ name: newCategoryName })
        });
        const catData = await catRes.json();
        if (catRes.ok) {
          categoryId = catData._id;
          await fetchCategories(); // Wait for categories to refresh
          setMessage(`Đã tạo danh mục mới: ${newCategoryName}`);
        } else {
          setMessage(`Lỗi tạo danh mục: ${catData.message}`);
          return;
        }
      } catch (err) {
        setMessage('Lỗi kết nối khi tạo danh mục');
        return;
      }
    }

    if (!categoryId) {
      setMessage('Vui lòng chọn hoặc thêm danh mục');
      return;
    }

    // Construct the payload carefully
    const productData = {
      name: newProduct.name,
      description: newProduct.description,
      price: newProduct.price,
      discountPrice: newProduct.discountPrice,
      categoryId: categoryId,
      stock: newProduct.stock,
      status: newProduct.status,
      images: newProduct.images
    };

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${testUser.token}`
        },
        body: JSON.stringify(productData)
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(`Sản phẩm "${newProduct.name}" đã được tạo thành công! ${isAddingNewCategory ? '(Danh mục mới đã được lưu)' : ''}`);
        fetchProducts();
        setNewProduct({
          name: '',
          description: '',
          price: 0,
          discountPrice: null,
          category: '',
          stock: 10,
          status: 'active',
          images: [{ url: 'https://picsum.photos/seed/flower/400/400', isMain: true }]
        });
        setIsAddingNewCategory(false);
        setNewCategoryName('');
      } else {
        setMessage(`Lỗi tạo sản phẩm: ${data.message}`);
      }
    } catch (err) {
      setMessage('Lỗi kết nối khi tạo sản phẩm');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!testUser || testUser.role !== 'admin') {
      setMessage('Admin token required');
      return;
    }
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${testUser.token}` }
      });
      if (res.ok) {
        setMessage('Product deleted');
        fetchProducts();
      }
    } catch (err) {
      setMessage('Delete failed');
    }
  };

  const handleUpdateProduct = async () => {
    if (!editingProduct || !testUser) return;

    let categoryId = editingProduct.categoryId?._id || editingProduct.categoryId;

    // Handle new category creation if "Other" is selected
    if (isEditingNewCategory && editingCategoryName) {
      try {
        const catRes = await fetch('/api/categories', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${testUser.token}`
          },
          body: JSON.stringify({ name: editingCategoryName })
        });
        const catData = await catRes.json();
        if (catRes.ok) {
          categoryId = catData._id;
          await fetchCategories();
          setMessage(`Đã tạo danh mục mới: ${editingCategoryName}`);
        } else {
          setMessage(`Lỗi tạo danh mục: ${catData.message}`);
          return;
        }
      } catch (err) {
        setMessage('Lỗi kết nối khi tạo danh mục');
        return;
      }
    }

    try {
      // Clean up the object before sending
      const productToUpdate = { 
        name: editingProduct.name,
        description: editingProduct.description,
        price: editingProduct.price,
        discountPrice: editingProduct.discountPrice,
        categoryId: categoryId,
        stock: editingProduct.stock,
        status: editingProduct.status,
        images: editingProduct.images
      };

      const res = await fetch(`/api/products/${editingProduct._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${testUser.token}`
        },
        body: JSON.stringify(productToUpdate)
      });
      if (res.ok) {
        setMessage('Cập nhật sản phẩm thành công!');
        setEditingProduct(null);
        setIsEditingNewCategory(false);
        setEditingCategoryName('');
        fetchProducts();
      } else {
        const data = await res.json();
        setMessage(`Lỗi cập nhật: ${data.message}`);
      }
    } catch (err) {
      setMessage('Lỗi kết nối khi cập nhật sản phẩm');
    }
  };

  const handleCreateCategory = async () => {
    if (!testUser || testUser.role !== 'admin') {
      setMessage('Admin token required');
      return;
    }
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${testUser.token}`
        },
        body: JSON.stringify(newCategory)
      });
      if (res.ok) {
        setMessage('Category created!');
        fetchCategories();
        setNewCategory({ name: '', parentId: '' });
      }
    } catch (err) {
      setMessage('Category creation failed');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!testUser || testUser.role !== 'admin') return;
    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${testUser.token}` }
      });
      if (res.ok) {
        setMessage('Category deleted');
        fetchCategories();
      }
    } catch (err) {
      setMessage('Delete failed');
    }
  };

  const [testResults, setTestResults] = useState<any>({});
  const [searchParams, setSearchParams] = useState({ keyword: '', category: '', min: '', max: '' });
  const [couponCode, setCouponCode] = useState('');

  const runTest = async (name: string, fn: () => Promise<any>) => {
    setMessage(`Đang chạy test: ${name}...`);
    try {
      const result = await fn();
      setTestResults((prev: any) => ({ ...prev, [name]: { success: true, data: result } }));
      setMessage(`Test ${name} hoàn tất!`);
      return result;
    } catch (err: any) {
      setTestResults((prev: any) => ({ ...prev, [name]: { success: false, error: err.message } }));
      setMessage(`Test ${name} thất bại: ${err.message}`);
    }
  };

  const testGetMe = () => runTest('getMe', async () => {
    const res = await fetch('/api/auth/me', {
      headers: { 'Authorization': `Bearer ${testUser.token}` }
    });
    return res.json();
  });

  const testUpdateProfile = () => runTest('updateProfile', async () => {
    const res = await fetch('/api/auth/profile', {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${testUser.token}` 
      },
      body: JSON.stringify({ name: 'Updated Name ' + Math.floor(Math.random() * 100) })
    });
    return res.json();
  });

  const testSearchProducts = () => runTest('searchProducts', async () => {
    const query = new URLSearchParams(searchParams).toString();
    const res = await fetch(`/api/products?${query}`);
    return res.json();
  });

  const testUpdateCartItem = (productId: string, qty: number) => runTest('updateCart', async () => {
    const res = await fetch('/api/cart', {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${testUser.token}` 
      },
      body: JSON.stringify({ productId, quantity: qty })
    });
    const data = await res.json();
    fetchCart();
    return data;
  });

  const testApplyCoupon = () => runTest('applyCoupon', async () => {
    const res = await fetch('/api/coupons/apply', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${testUser.token}` 
      },
      body: JSON.stringify({ code: couponCode, orderValue: 500000 })
    });
    return res.json();
  });

  const testCreateReview = (orderId: string, productId: string) => runTest('createReview', async () => {
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${testUser.token}` 
      },
      body: JSON.stringify({ 
        orderId, 
        productId, 
        rating: 5, 
        comment: 'Hoa rất đẹp, giao hàng nhanh!' 
      })
    });
    return res.json();
  });

  const testAdminGetUsers = () => runTest('adminUsers', async () => {
    const res = await fetch('/api/auth/users', {
      headers: { 'Authorization': `Bearer ${testUser.token}` }
    });
    return res.json();
  });

  const testAdminGetOrders = () => runTest('adminOrders', async () => {
    const res = await fetch('/api/orders', {
      headers: { 'Authorization': `Bearer ${testUser.token}` }
    });
    return res.json();
  });

  const testOrder = async () => {
    if (!testUser) {
      setMessage('Vui lòng chạy Auth Test trước để lấy token.');
      return;
    }
    if (products.length === 0) {
      setMessage('Vui lòng nạp dữ liệu (Seed Data) trước để có sản phẩm.');
      return;
    }

    setMessage('Đang tạo đơn hàng thử nghiệm...');
    try {
      const product = products[0];
      const quantity = 2;
      const itemsPrice = product.price * quantity;
      const shippingPrice = 30000;
      let discountPrice = 0;
      let finalPrice = itemsPrice + shippingPrice;

      // If coupon code is provided, try to apply it
      if (testCouponCode) {
        try {
          const couponRes = await fetch('/api/coupons/apply', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${testUser.token}`
            },
            body: JSON.stringify({ code: testCouponCode, orderValue: itemsPrice })
          });
          const couponData = await couponRes.json();
          if (couponRes.ok) {
            discountPrice = couponData.discount;
            finalPrice = itemsPrice + shippingPrice - discountPrice;
            setMessage(`Áp dụng mã ${testCouponCode} thành công! Giảm ${discountPrice.toLocaleString()}đ`);
          }
        } catch (err) {
          console.error('Error applying coupon during test order:', err);
        }
      }

      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${testUser.token}`
        },
        body: JSON.stringify({
          orderItems: [
            { productId: product._id, quantity: quantity }
          ],
          shippingAddress: {
            fullName: 'Người Nhận Thử Nghiệm',
            phone: '0123456789',
            province: 'Hà Nội',
            district: 'Cầu Giấy',
            ward: 'Dịch Vọng',
            detail: 'Số 123 Đường Hoa'
          },
          paymentMethod: 'cod',
          itemsPrice: itemsPrice,
          shippingPrice: shippingPrice,
          discountPrice: discountPrice,
          totalPrice: finalPrice,
          deliveryTime: '2026-03-20T10:00:00Z',
          message: 'Chúc mừng sinh nhật! 🌸',
          note: 'Giao hàng giờ hành chính',
          couponCode: testCouponCode
        })
      });
      
      const orderData = await orderRes.json();
      if (orderRes.ok) {
        setLastOrder(orderData);
        setMessage('Tạo đơn hàng thành công!');
        fetchProducts(); // Refresh products to see updated stock/sold
      } else {
        setMessage(`Tạo đơn hàng thất bại: ${orderData.message}`);
      }
    } catch (err) {
      setMessage('Lỗi kết nối khi tạo đơn hàng');
    }
  };

  useEffect(() => {
    fetchStatus();
    fetchProducts();
    fetchCategories();
  }, []);

  useEffect(() => {
    if (testUser) {
      fetchCart();
      fetchMyOrders();
      if (testUser.role === 'admin') {
        fetchOrderStats();
        fetchAllOrders();
        fetchAllUsers();
        fetchCoupons();
      }
    }
  }, [testUser]);

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans p-8 pb-20">
      <div className="max-w-5xl mx-auto">
        <header className="mb-12 flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="bg-emerald-600 p-3 rounded-2xl shadow-lg shadow-emerald-200">
              <Flower className="text-white w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Flower Shop Tester</h1>
              <p className="text-stone-500 font-medium">Interactive Backend Testing</p>
            </div>
          </motion.div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { fetchStatus(); fetchProducts(); }}
            className="p-2 rounded-full hover:bg-stone-200 transition-colors"
          >
            <RefreshCw className={`w-6 h-6 text-stone-600 ${loading ? 'animate-spin' : ''}`} />
          </motion.button>
        </header>

        {message && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-8 p-4 rounded-2xl text-center font-bold text-sm shadow-sm border ${
              message.includes('Failed') || message.includes('Error') 
                ? 'bg-red-50 border-red-100 text-red-600' 
                : 'bg-emerald-50 border-emerald-100 text-emerald-600'
            }`}
          >
            {message}
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* Status Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100"
          >
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle className="text-blue-600 w-5 h-5" />
              <h2 className="text-lg font-bold">System</h2>
            </div>
            {status && (
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-stone-400">API:</span>
                  <span className="font-bold text-emerald-600 uppercase">{status.status}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-stone-400">Database:</span>
                  <span className="font-medium text-xs text-amber-600 mt-1">{status.dbType}</span>
                </div>
              </div>
            )}
          </motion.div>

          {/* Auth Test Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100"
          >
            <div className="flex items-center gap-3 mb-4">
              <Users className="text-purple-600 w-5 h-5" />
              <h2 className="text-lg font-bold">Admin Test</h2>
            </div>
            <button
              onClick={testAuth}
              className="w-full bg-purple-600 text-white py-2 rounded-xl text-sm font-bold hover:bg-purple-700 transition-colors mb-3"
            >
              Register Admin
            </button>
            <button
              onClick={testOrderManagement}
              className="w-full border border-purple-200 text-purple-600 py-2 rounded-xl text-sm font-bold hover:bg-purple-50 transition-colors"
            >
              Test Order Management
            </button>
            {testUser ? (
              <div className="text-[10px] font-mono bg-stone-50 p-2 rounded-lg overflow-hidden text-ellipsis">
                <p className="text-stone-400">Role: <span className="text-purple-600 font-bold uppercase">{testUser.role}</span></p>
                <p className="font-bold">{testUser.email}</p>
              </div>
            ) : (
              <p className="text-xs text-stone-400 italic">No admin logged in</p>
            )}
          </motion.div>

          {/* Seed Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100"
          >
            <div className="flex items-center gap-3 mb-4">
              <Database className="text-amber-600 w-5 h-5" />
              <h2 className="text-lg font-bold">Data Seed</h2>
            </div>
            <button
              onClick={handleSeed}
              disabled={seeding}
              className="w-full bg-amber-500 text-white py-2 rounded-xl text-sm font-bold hover:bg-amber-600 disabled:opacity-50 transition-colors mb-2"
            >
              {seeding ? 'Seeding...' : 'Populate Products'}
            </button>
            <button
              onClick={testFullApi}
              className="w-full bg-emerald-500 text-white py-2 rounded-xl text-sm font-bold hover:bg-emerald-600 transition-colors"
            >
              🚀 Test Full API Chi Tiết
            </button>
            <p className="text-[10px] text-stone-400 mt-3">
              Creates sample categories and flowers for testing.
            </p>
          </motion.div>
        </div>

        {/* Product Management Section */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Plus className="text-emerald-600" /> Product Management
            </h2>
          </div>
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-bold text-sm text-stone-400 uppercase">Thêm Sản Phẩm Mới</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-stone-400 uppercase ml-1">Tên sản phẩm</label>
                  <input 
                    type="text" placeholder="VD: Hoa Hồng Đỏ" 
                    className="w-full p-2 border rounded-lg text-sm"
                    value={newProduct.name}
                    onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-stone-400 uppercase ml-1">Giá gốc (VNĐ)</label>
                  <input 
                    type="number" placeholder="VD: 500000" 
                    className="w-full p-2 border rounded-lg text-sm"
                    value={newProduct.price}
                    onChange={e => setNewProduct({...newProduct, price: Number(e.target.value)})}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-stone-400 uppercase ml-1">Giá giảm (nếu có)</label>
                  <input 
                    type="number" placeholder="VD: 450000" 
                    className="w-full p-2 border rounded-lg text-sm"
                    value={newProduct.discountPrice || ''}
                    onChange={e => setNewProduct({...newProduct, discountPrice: e.target.value ? Number(e.target.value) : null})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-stone-400 uppercase ml-1">Số lượng tồn</label>
                  <input 
                    type="number" placeholder="VD: 10" 
                    className="w-full p-2 border rounded-lg text-sm"
                    value={newProduct.stock}
                    onChange={e => setNewProduct({...newProduct, stock: Number(e.target.value)})}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-400 uppercase ml-1">Mô tả sản phẩm</label>
                <textarea 
                  placeholder="Nhập mô tả chi tiết..." 
                  className="w-full p-2 border rounded-lg text-sm h-20"
                  value={newProduct.description}
                  onChange={e => setNewProduct({...newProduct, description: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-stone-400 uppercase ml-1">Danh mục</label>
                  <select 
                    className="w-full p-2 border rounded-lg text-sm"
                    value={isAddingNewCategory ? 'other' : newProduct.category}
                    onChange={e => {
                      if (e.target.value === 'other') {
                        setIsAddingNewCategory(true);
                        setNewProduct({...newProduct, category: ''});
                      } else {
                        setIsAddingNewCategory(false);
                        setNewProduct({...newProduct, category: e.target.value});
                      }
                    }}
                  >
                    <option value="">-- Chọn danh mục --</option>
                    {categories.map(c => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                    <option value="other" className="font-bold text-emerald-600">+ Thêm danh mục mới...</option>
                  </select>
                  {isAddingNewCategory && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="space-y-2 mt-2"
                    >
                      <input
                        type="text"
                        placeholder="Nhập tên danh mục mới"
                        className="w-full p-2 border border-emerald-200 rounded-lg text-sm bg-emerald-50"
                        value={newCategoryName}
                        onChange={e => setNewCategoryName(e.target.value)}
                        autoFocus
                      />
                      <button 
                        onClick={() => {
                          setIsAddingNewCategory(false);
                          setNewCategoryName('');
                        }}
                        className="text-[10px] text-stone-400 hover:text-red-500 font-bold uppercase ml-1"
                      >
                        ✕ Hủy thêm mới
                      </button>
                    </motion.div>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-stone-400 uppercase ml-1">Trạng thái</label>
                  <select 
                    className="w-full p-2 border rounded-lg text-sm"
                    value={newProduct.status}
                    onChange={e => setNewProduct({...newProduct, status: e.target.value as any})}
                  >
                    <option value="active">Đang bán (Active)</option>
                    <option value="hidden">Ẩn (Hidden)</option>
                  </select>
                </div>
              </div>
              <button 
                onClick={handleCreateProduct}
                className="w-full bg-emerald-600 text-white py-2 rounded-xl font-bold text-sm hover:bg-emerald-700"
              >
                Thêm Sản Phẩm
              </button>
            </div>

            {editingProduct && (
              <div className="space-y-4 bg-stone-50 p-4 rounded-2xl border border-stone-200">
                <h3 className="font-bold text-sm text-emerald-600 uppercase">Chỉnh Sửa Sản Phẩm</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-stone-400 uppercase ml-1">Tên sản phẩm</label>
                    <input 
                      type="text" 
                      className="w-full p-2 border rounded-lg text-sm"
                      value={editingProduct.name}
                      onChange={e => setEditingProduct({...editingProduct, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-stone-400 uppercase ml-1">Giá gốc</label>
                    <input 
                      type="number" 
                      className="w-full p-2 border rounded-lg text-sm"
                      value={editingProduct.price}
                      onChange={e => setEditingProduct({...editingProduct, price: Number(e.target.value)})}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-stone-400 uppercase ml-1">Giá giảm</label>
                    <input 
                      type="number" 
                      className="w-full p-2 border rounded-lg text-sm"
                      value={editingProduct.discountPrice || ''}
                      onChange={e => setEditingProduct({...editingProduct, discountPrice: e.target.value ? Number(e.target.value) : null})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-stone-400 uppercase ml-1">Số lượng tồn</label>
                    <input 
                      type="number" 
                      className="w-full p-2 border rounded-lg text-sm"
                      value={editingProduct.stock}
                      onChange={e => setEditingProduct({...editingProduct, stock: Number(e.target.value)})}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-stone-400 uppercase ml-1">Danh mục</label>
                    <select 
                      className="w-full p-2 border rounded-lg text-sm"
                      value={isEditingNewCategory ? 'other' : (editingProduct.categoryId?._id || editingProduct.categoryId)}
                      onChange={e => {
                        if (e.target.value === 'other') {
                          setIsEditingNewCategory(true);
                          setEditingProduct({...editingProduct, categoryId: ''});
                        } else {
                          setIsEditingNewCategory(false);
                          setEditingProduct({...editingProduct, categoryId: e.target.value});
                        }
                      }}
                    >
                      <option value="">-- Chọn danh mục --</option>
                      {categories.map(c => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                      <option value="other" className="font-bold text-emerald-600">+ Thêm danh mục mới...</option>
                    </select>
                    {isEditingNewCategory && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="space-y-2 mt-2"
                      >
                        <input
                          type="text"
                          placeholder="Nhập tên danh mục mới"
                          className="w-full p-2 border border-emerald-200 rounded-lg text-sm bg-emerald-50"
                          value={editingCategoryName}
                          onChange={e => setEditingCategoryName(e.target.value)}
                          autoFocus
                        />
                        <button 
                          onClick={() => {
                            setIsEditingNewCategory(false);
                            setEditingCategoryName('');
                          }}
                          className="text-[10px] text-stone-400 hover:text-red-500 font-bold uppercase ml-1"
                        >
                          ✕ Hủy thêm mới
                        </button>
                      </motion.div>
                    )}
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-stone-400 uppercase ml-1">Trạng thái</label>
                    <select 
                      className="w-full p-2 border rounded-lg text-sm"
                      value={editingProduct.status}
                      onChange={e => setEditingProduct({...editingProduct, status: e.target.value as any})}
                    >
                      <option value="active">Đang bán (Active)</option>
                      <option value="hidden">Ẩn (Hidden)</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={handleUpdateProduct}
                    className="flex-1 bg-blue-600 text-white py-2 rounded-xl font-bold text-sm"
                  >
                    Lưu thay đổi
                  </button>
                  <button 
                    onClick={() => setEditingProduct(null)}
                    className="flex-1 bg-stone-300 text-stone-700 py-2 rounded-xl font-bold text-sm"
                  >
                    Hủy
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Category Management Section */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <ShoppingBag className="text-purple-600" /> Category Management
            </h2>
            <button 
              onClick={fetchCategories}
              className="p-1.5 bg-stone-100 text-stone-600 rounded-lg hover:bg-stone-200 transition-colors"
              title="Làm mới danh mục"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="font-bold text-sm text-stone-400 uppercase">Thêm Danh Mục Mới</h3>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-400 uppercase ml-1">Tên danh mục</label>
                <input 
                  type="text" placeholder="VD: Hoa Khai Trương, Hoa Cưới..." 
                  className="w-full p-2 border rounded-lg text-sm"
                  value={newCategory.name}
                  onChange={e => setNewCategory({...newCategory, name: e.target.value})}
                />
              </div>
              <button 
                onClick={handleCreateCategory}
                className="w-full bg-purple-600 text-white py-2 rounded-xl font-bold text-sm hover:bg-purple-700"
              >
                Thêm Danh Mục
              </button>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-sm text-stone-400 uppercase">Danh Sách Danh Mục</h3>
              <div className="space-y-2 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                {categories.map(c => (
                  <div key={c._id} className="flex items-center justify-between p-2 bg-stone-50 rounded-lg border border-stone-100">
                    <span className="text-sm font-medium">{c.name}</span>
                    <button 
                      onClick={() => handleDeleteCategory(c._id)}
                      className="text-red-500 hover:text-red-700 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Products List */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Package className="text-emerald-600" /> Products
              </h2>
              <div className="flex items-center gap-2">
                <button 
                  onClick={fetchProducts}
                  className="p-1.5 bg-stone-100 text-stone-600 rounded-lg hover:bg-stone-200 transition-colors"
                  title="Làm mới danh sách"
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
                <span className="bg-stone-200 text-stone-600 px-2 py-1 rounded-lg text-xs font-bold">
                  {products.length} Items
                </span>
              </div>
            </div>
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar mb-8">
              {products.length > 0 ? (
                products.map((p, i) => (
                  <motion.div
                    key={p._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-white p-3 rounded-2xl border border-stone-100 flex items-center gap-4 shadow-sm group"
                  >
                    <img 
                      src={p.images[0]?.url} 
                      alt={p.name} 
                      className="w-12 h-12 rounded-xl object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold leading-tight">{p.name}</h3>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${p.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-stone-200 text-stone-600'}`}>
                          {p.status}
                        </span>
                        {p.categoryId?.name && (
                          <span className="text-[10px] bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded-full font-bold">
                            {p.categoryId.name}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <p className="text-xs font-bold text-stone-900">{p.price.toLocaleString()}đ</p>
                        {p.discountPrice && (
                          <p className="text-[10px] text-stone-400 line-through">{p.discountPrice.toLocaleString()}đ</p>
                        )}
                        <div className="flex items-center gap-1 ml-2">
                          <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                          <span className="text-[10px] font-bold">{p.rating?.toFixed(1) || '0.0'}</span>
                          <span className="text-[10px] text-stone-400">({p.numReviews || 0})</span>
                        </div>
                      </div>
                      <p className="text-[10px] text-stone-400 mt-1">Slug: {p.slug} | Stock: {p.stock} | Sold: {p.sold}</p>
                    </div>
                    <div className="flex gap-1">
                      <button 
                        onClick={() => {
                          setSelectedProductForReviews(p);
                          fetchProductReviews(p._id);
                        }}
                        className="p-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                        title="Xem đánh giá"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleAddToCart(p._id)}
                        className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100 transition-colors"
                        title="Thêm vào giỏ hàng"
                      >
                        <ShoppingCart className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => {
                          setEditingProduct(p);
                          setIsEditingNewCategory(false);
                          setEditingCategoryName('');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="p-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                        title="Sửa sản phẩm"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteProduct(p._id)}
                        className="p-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                        title="Xóa sản phẩm"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-stone-200">
                  <p className="text-stone-400 text-sm">No products found. Click "Populate Products".</p>
                </div>
              )}
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-sm border border-stone-100">
              <h3 className="text-xl font-bold mb-8 flex items-center gap-3">
                <Code className="text-stone-400 w-6 h-6" /> API Documentation
              </h3>
              <div className="space-y-6">
                {[
                  { method: 'POST', path: '/api/auth/register', desc: 'Đăng ký tài khoản người dùng mới.' },
                  { method: 'POST', path: '/api/auth/login', desc: 'Đăng nhập và nhận mã JWT token.' },
                  { method: 'GET', path: '/api/auth/me', desc: 'Lấy thông tin người dùng hiện tại.' },
                  { method: 'PUT', path: '/api/auth/profile', desc: 'Cập nhật thông tin cá nhân.' },
                  { method: 'GET', path: '/api/products', desc: 'Lấy danh sách sản phẩm (Hỗ trợ keyword, category, min, max, sort, page, limit).' },
                  { method: 'GET', path: '/api/products/:id', desc: 'Xem chi tiết sản phẩm.' },
                  { method: 'GET', path: '/api/products/:id/stock', desc: 'Kiểm tra tồn kho real-time.' },
                  { method: 'POST', path: '/api/products', desc: 'Tạo sản phẩm mới (Admin).' },
                  { method: 'PUT', path: '/api/products/:id', desc: 'Cập nhật sản phẩm (Admin).' },
                  { method: 'DELETE', path: '/api/products/:id', desc: 'Xóa sản phẩm (Admin).' },
                  { method: 'GET', path: '/api/cart', desc: 'Lấy thông tin giỏ hàng hiện tại.' },
                  { method: 'POST', path: '/api/cart', desc: 'Thêm sản phẩm vào giỏ hàng.' },
                  { method: 'PUT', path: '/api/cart/:productId', desc: 'Cập nhật số lượng sản phẩm trong giỏ (RESTful).' },
                  { method: 'DELETE', path: '/api/cart/:productId', desc: 'Xóa sản phẩm khỏi giỏ hàng.' },
                  { method: 'GET', path: '/api/addresses', desc: 'Lấy danh sách địa chỉ của tôi.' },
                  { method: 'POST', path: '/api/addresses', desc: 'Thêm địa chỉ mới.' },
                  { method: 'PUT', path: '/api/addresses/:id', desc: 'Cập nhật địa chỉ.' },
                  { method: 'DELETE', path: '/api/addresses/:id', desc: 'Xóa địa chỉ.' },
                  { method: 'POST', path: '/api/orders', desc: 'Tạo đơn hàng mới.' },
                  { method: 'GET', path: '/api/orders/:id', desc: 'Xem chi tiết đơn hàng.' },
                  { method: 'GET', path: '/api/orders/myorders', desc: 'Xem lịch sử đơn hàng của tôi.' },
                  { method: 'PUT', path: '/api/orders/:id/cancel', desc: 'Hủy đơn hàng (User, chỉ khi pending).' },
                  { method: 'PUT', path: '/api/orders/:id/status', desc: 'Cập nhật trạng thái đơn hàng (Admin, có validate flow).' },
                  { method: 'POST', path: '/api/payment/create', desc: 'Tạo thanh toán cho đơn hàng.' },
                  { method: 'POST', path: '/api/payment/webhook', desc: 'Webhook xử lý kết quả thanh toán từ Momo/VNPay.' },
                  { method: 'POST', path: '/api/reviews', desc: 'Đánh giá sản phẩm sau khi nhận hàng.' },
                  { method: 'GET', path: '/api/reviews/:productId', desc: 'Lấy danh sách đánh giá của sản phẩm.' },
                  { method: 'GET', path: '/api/coupons/:code', desc: 'Kiểm tra thông tin mã giảm giá trước khi áp dụng.' },
                  { method: 'POST', path: '/api/coupons/apply', desc: 'Áp dụng mã giảm giá vào đơn hàng.' },
                  { method: 'GET', path: '/api/auth/users', desc: 'Quản lý danh sách người dùng (Admin, hỗ trợ keyword, page, limit).' },
                  { method: 'GET', path: '/api/orders', desc: 'Quản lý tất cả đơn hàng (Admin, hỗ trợ status, page, limit).' },
                  { method: 'GET', path: '/api/orders/stats', desc: 'Thống kê doanh thu, sản phẩm bán chạy (Admin).' },
                  { method: 'POST', path: '/api/upload', desc: 'Upload ảnh sản phẩm (Admin).' },
                ].map((api) => (
                  <div key={api.path + api.method} className="border-b border-stone-50 pb-6 last:border-0 last:pb-0">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-wider ${
                        api.method === 'GET' ? 'bg-blue-100 text-blue-600' : 
                        api.method === 'POST' ? 'bg-purple-100 text-purple-600' :
                        api.method === 'PUT' ? 'bg-amber-100 text-amber-600' :
                        'bg-red-100 text-red-600'
                      }`}>
                        {api.method}
                      </span>
                      <span className="text-sm font-bold text-stone-700 tracking-tight">{api.path}</span>
                    </div>
                    <p className="text-xs text-stone-400 font-medium">{api.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Statistics Section */}
          {testUser?.role === 'admin' && (
            <section className="mb-12">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <Database className="text-purple-600" /> Thống kê & Báo cáo
                </h2>
                <button 
                  onClick={fetchOrderStats}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-100 text-purple-600 rounded-xl text-xs font-bold hover:bg-purple-200 transition-colors"
                >
                  <RefreshCw size={14} /> Làm mới thống kê
                </button>
              </div>
              
              {orderStats ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100">
                    <p className="text-xs text-stone-400 font-bold uppercase mb-1">Tổng đơn hàng</p>
                    <p className="text-3xl font-black text-stone-900">{orderStats.totalOrders}</p>
                  </div>
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100">
                    <p className="text-xs text-stone-400 font-bold uppercase mb-1">Doanh thu (Đã thanh toán)</p>
                    <p className="text-3xl font-black text-emerald-600">{orderStats.totalRevenue?.toLocaleString()}đ</p>
                  </div>
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100">
                    <p className="text-xs text-stone-400 font-bold uppercase mb-1">Sản phẩm bán chạy nhất</p>
                    <p className="text-sm font-bold text-stone-700 truncate">{orderStats.productStats?.[0]?.name || 'N/A'}</p>
                    <p className="text-xs text-stone-400">Số lượng: {orderStats.productStats?.[0]?.totalQuantity || 0}</p>
                  </div>
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100">
                    <p className="text-xs text-stone-400 font-bold uppercase mb-1">Đã thanh toán</p>
                    <p className="text-3xl font-black text-blue-600">
                      {orderStats.paymentStats?.find((s: any) => s._id === 'paid')?.count || 0}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-stone-50 p-12 rounded-3xl text-center border border-dashed border-stone-200">
                  <p className="text-stone-400 text-sm">Nhấn "Làm mới thống kê" để xem dữ liệu báo cáo.</p>
                </div>
              )}

              {orderStats?.productStats && (
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-stone-100">
                  <h3 className="text-lg font-bold mb-6">Top 10 sản phẩm khách hàng đặt nhiều nhất</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-xs text-stone-400 uppercase border-b border-stone-50">
                          <th className="pb-4 font-black">Sản phẩm</th>
                          <th className="pb-4 font-black text-center">Số lượng</th>
                          <th className="pb-4 font-black text-right">Doanh thu</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm">
                        {orderStats.productStats.map((item: any) => (
                          <tr key={item._id} className="border-b border-stone-50 last:border-0">
                            <td className="py-4 font-bold text-stone-700">{item.name}</td>
                            <td className="py-4 text-center font-mono">{item.totalQuantity}</td>
                            <td className="py-4 text-right font-mono text-emerald-600">{item.totalRevenue.toLocaleString()}đ</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Detailed Orders List (Admin) */}
          {testUser?.role === 'admin' && (
            <section className="mb-12">
              <div className="flex flex-wrap items-center justify-between mb-6 gap-4">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <Package className="text-blue-600" /> Quản lý đơn hàng chi tiết
                </h2>
                <button 
                  onClick={() => fetchAllOrders()}
                  className="flex items-center gap-2 px-4 py-2 bg-stone-100 text-stone-600 rounded-xl text-xs font-bold hover:bg-stone-200 transition-colors"
                >
                  <RefreshCw size={14} /> Làm mới danh sách
                </button>
              </div>

              {/* Tabs */}
              <div className="flex flex-wrap gap-2 mb-8 border-b border-stone-200 pb-4">
                {[
                  { id: 'all', label: 'Tất cả', filter: { status: '', paymentStatus: '' } },
                  { id: 'pending', label: 'Chờ xử lý', filter: { status: 'pending', paymentStatus: '' } },
                  { id: 'shipping', label: 'Đang giao', filter: { status: 'shipping', paymentStatus: '' } },
                  { id: 'delivered', label: 'Đã giao', filter: { status: 'delivered', paymentStatus: '' } },
                  { id: 'unpaid', label: 'Chưa thanh toán', filter: { status: '', paymentStatus: 'unpaid' } },
                  { id: 'prep', label: 'Chuẩn bị hoa 🌸', filter: null },
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      if (tab.filter) {
                        setOrderFilter({ ...orderFilter, ...tab.filter });
                        fetchAllOrders({ ...orderFilter, ...tab.filter });
                      }
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      activeTab === tab.id 
                        ? 'bg-stone-900 text-white shadow-lg' 
                        : 'bg-white text-stone-500 hover:bg-stone-100 border border-stone-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {activeTab === 'prep' ? (
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-stone-100">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold">Tổng hợp hoa cần chuẩn bị (Đơn đang hoạt động)</h3>
                    <span className="text-[10px] font-black bg-emerald-100 text-emerald-600 px-2 py-1 rounded uppercase">
                      Cần chuẩn bị ngay
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {productPrep.length > 0 ? productPrep.map((item, idx) => (
                      <div key={idx} className="p-4 bg-stone-50 rounded-2xl border border-stone-100 flex justify-between items-center">
                        <div>
                          <p className="font-bold text-stone-900">{item.name}</p>
                          <p className="text-[10px] text-stone-400 uppercase font-black">Từ {item.orders} đơn hàng</p>
                        </div>
                        <div className="bg-white w-12 h-12 rounded-xl flex items-center justify-center border border-stone-100 shadow-sm">
                          <span className="text-xl font-black text-emerald-600">{item.quantity}</span>
                        </div>
                      </div>
                    )) : (
                      <div className="col-span-full py-12 text-center">
                        <p className="text-stone-400 text-sm italic">Không có hoa nào cần chuẩn bị lúc này.</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {allOrders.length > 0 ? (
                    allOrders.map((order: any) => (
                    <div key={order._id} className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100">
                      <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-lg font-black text-stone-900">#{order.code}</span>
                            <span className={`text-[10px] font-black px-2 py-1 rounded-md uppercase ${
                              order.status === 'delivered' ? 'bg-emerald-100 text-emerald-600' :
                              order.status === 'cancelled' ? 'bg-red-100 text-red-600' :
                              order.status === 'shipping' ? 'bg-blue-100 text-blue-600' :
                              'bg-amber-100 text-amber-600'
                            }`}>
                              {order.status === 'pending' ? 'Chờ xử lý' : 
                               order.status === 'confirmed' ? 'Đã xác nhận' :
                               order.status === 'shipping' ? 'Đang giao' :
                               order.status === 'delivered' ? 'Đã giao' : 'Đã hủy'}
                            </span>
                            <span className={`text-[10px] font-black px-2 py-1 rounded-md uppercase ${
                              order.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'
                            }`}>
                              {order.paymentStatus === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                            </span>
                            <span className="text-[10px] font-black px-2 py-1 rounded-md uppercase bg-stone-100 text-stone-600">
                              {order.paymentMethod === 'cod' ? 'Thanh toán khi nhận (COD)' : 
                               order.paymentMethod === 'momo' ? 'Momo' : 'VNPay'}
                            </span>
                          </div>
                          <p className="text-xs text-stone-400 font-medium">Khách hàng: <span className="text-stone-700">{order.userId?.name} ({order.userId?.email})</span></p>
                          <p className="text-xs text-stone-400 font-medium">Ngày đặt: {new Date(order.createdAt).toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-stone-400 font-bold uppercase mb-1">Tổng tiền</p>
                          <p className="text-xl font-black text-emerald-600">{order.finalPrice.toLocaleString()}đ</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div>
                          <h4 className="text-xs font-black text-stone-400 uppercase mb-3 flex items-center gap-2">
                            <ShoppingBag size={12} /> Sản phẩm đã đặt
                          </h4>
                          <div className="space-y-3">
                            {order.items.map((item: any, idx: number) => (
                              <div key={idx} className="flex justify-between items-center text-sm border-b border-stone-50 pb-2 last:border-0">
                                <span className="font-bold text-stone-700">{item.productName} <span className="text-stone-400 font-normal">x{item.quantity}</span></span>
                                <span className="font-mono">{item.total.toLocaleString()}đ</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-stone-400 uppercase mb-3 flex items-center gap-2">
                            <User size={12} /> Địa chỉ giao hàng
                          </h4>
                          <div className="bg-stone-50 p-4 rounded-2xl border border-stone-100 text-sm">
                            <p className="font-bold text-stone-700 mb-1">{order.address.fullName} - {order.address.phone}</p>
                            <p className="text-stone-500 leading-relaxed">
                              {order.address.detail}, {order.address.ward}, {order.address.district}, {order.address.province}
                            </p>
                          </div>
                          <div className="mt-4 flex gap-2">
                            {order.status !== 'delivered' && order.status !== 'cancelled' && (
                              <button 
                                onClick={() => handleCancelOrder(order._id)}
                                className="flex-1 bg-red-50 text-red-600 py-2 rounded-xl text-xs font-bold hover:bg-red-100 transition-colors"
                              >
                                Hủy đơn
                              </button>
                            )}
                            {order.status !== 'delivered' && order.status !== 'cancelled' && (
                              <button 
                                onClick={async () => {
                                  const nextStatus = order.status === 'pending' ? 'confirmed' : 
                                                   order.status === 'confirmed' ? 'shipping' : 'delivered';
                                  await fetch(`/api/orders/${order._id}/status`, {
                                    method: 'PUT',
                                    headers: { 
                                      'Content-Type': 'application/json',
                                      'Authorization': `Bearer ${testUser.token}` 
                                    },
                                    body: JSON.stringify({ status: nextStatus })
                                  });
                                  fetchAllOrders();
                                }}
                                className="flex-1 bg-stone-900 text-white py-2 rounded-xl text-xs font-bold hover:bg-stone-800 transition-colors"
                              >
                                Cập nhật trạng thái giao
                              </button>
                            )}
                            {order.paymentStatus !== 'paid' && (
                              <button 
                                onClick={async () => {
                                  await fetch(`/api/orders/${order._id}/status`, {
                                    method: 'PUT',
                                    headers: { 
                                      'Content-Type': 'application/json',
                                      'Authorization': `Bearer ${testUser.token}` 
                                    },
                                    body: JSON.stringify({ paymentStatus: 'paid' })
                                  });
                                  fetchAllOrders();
                                }}
                                className="flex-1 border border-stone-200 text-stone-600 py-2 rounded-xl text-xs font-bold hover:bg-stone-50 transition-colors"
                              >
                                Xác nhận đã trả tiền
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="bg-stone-50 p-12 rounded-3xl text-center border border-dashed border-stone-200">
                    <p className="text-stone-400 text-sm">Không tìm thấy đơn hàng nào phù hợp với bộ lọc.</p>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {testUser && testUser.role === 'admin' && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Users className="text-stone-600" /> Quản lý người dùng
              </h2>
              <button 
                onClick={fetchAllUsers}
                className="p-2 text-stone-400 hover:text-stone-600 transition-colors"
                title="Làm mới danh sách"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-white rounded-3xl shadow-sm border border-stone-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-stone-50 border-b border-stone-100">
                    <tr>
                      <th className="px-6 py-4 font-bold text-stone-400 uppercase text-[10px]">Người dùng</th>
                      <th className="px-6 py-4 font-bold text-stone-400 uppercase text-[10px]">Email / SĐT</th>
                      <th className="px-6 py-4 font-bold text-stone-400 uppercase text-[10px]">Vai trò</th>
                      <th className="px-6 py-4 font-bold text-stone-400 uppercase text-[10px]">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-50">
                    {allUsers.map((user: any) => (
                      <tr key={user._id} className="hover:bg-stone-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-bold text-stone-900">{user.name}</div>
                          <div className="text-[10px] text-stone-400 font-mono">{user._id}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-stone-600">{user.email}</div>
                          <div className="text-stone-400 text-xs">{user.phone || 'N/A'}</div>
                        </td>
                        <td className="px-6 py-4">
                          <select 
                            value={user.role}
                            onChange={(e) => handleUpdateUserRole(user._id, e.target.value)}
                            className={`text-[10px] font-bold px-2 py-1 rounded-md border-0 ring-1 ring-inset ${
                              user.role === 'admin' ? 'bg-purple-50 text-purple-600 ring-purple-100' : 'bg-blue-50 text-blue-600 ring-blue-100'
                            }`}
                          >
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                        <td className="px-6 py-4">
                          <button 
                            onClick={() => handleDeleteUser(user._id)}
                            disabled={user.role === 'admin'}
                            className="p-2 text-stone-400 hover:text-red-600 disabled:opacity-30 disabled:hover:text-stone-400 transition-colors"
                            title="Xóa người dùng"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {allUsers.length === 0 && (
                <div className="p-12 text-center text-stone-400 text-sm">
                  Chưa có dữ liệu người dùng.
                </div>
              )}
            </div>
          </section>
        )}

        {testUser && testUser.role === 'admin' && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Tag className="text-stone-600" /> Quản lý mã giảm giá
              </h2>
              <button 
                onClick={fetchCoupons}
                className="p-2 text-stone-400 hover:text-stone-600 transition-colors"
                title="Làm mới danh sách"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Form thêm/sửa mã giảm giá */}
              <div className="lg:col-span-1">
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100 sticky top-8">
                  <h3 className="font-black text-lg mb-6 flex items-center gap-2">
                    {editingCoupon ? <Edit2 className="w-5 h-5 text-blue-500" /> : <Plus className="w-5 h-5 text-emerald-500" />}
                    {editingCoupon ? 'Sửa mã giảm giá' : 'Thêm mã giảm giá mới'}
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-black uppercase text-stone-400 mb-1 tracking-wider">Mã giảm giá</label>
                      <input 
                        type="text" 
                        value={editingCoupon ? editingCoupon.code : newCoupon.code}
                        onChange={(e) => editingCoupon ? setEditingCoupon({...editingCoupon, code: e.target.value.toUpperCase()}) : setNewCoupon({...newCoupon, code: e.target.value.toUpperCase()})}
                        className="w-full px-4 py-3 bg-stone-50 border-0 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all uppercase"
                        placeholder="VD: GIAMGIA10"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-black uppercase text-stone-400 mb-1 tracking-wider">Loại</label>
                        <select 
                          value={editingCoupon ? editingCoupon.type : newCoupon.type}
                          onChange={(e) => editingCoupon ? setEditingCoupon({...editingCoupon, type: e.target.value as 'percent' | 'fixed'}) : setNewCoupon({...newCoupon, type: e.target.value as 'percent' | 'fixed'})}
                          className="w-full px-4 py-3 bg-stone-50 border-0 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all"
                        >
                          <option value="percent">Phần trăm (%)</option>
                          <option value="fixed">Số tiền cố định (đ)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-black uppercase text-stone-400 mb-1 tracking-wider">Giá trị</label>
                        <input 
                          type="number" 
                          value={editingCoupon ? editingCoupon.value : newCoupon.value}
                          onChange={(e) => editingCoupon ? setEditingCoupon({...editingCoupon, value: Number(e.target.value)}) : setNewCoupon({...newCoupon, value: Number(e.target.value)})}
                          className="w-full px-4 py-3 bg-stone-50 border-0 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-black uppercase text-stone-400 mb-1 tracking-wider">Đơn tối thiểu</label>
                        <input 
                          type="number" 
                          value={editingCoupon ? editingCoupon.minOrderValue : newCoupon.minOrderValue}
                          onChange={(e) => editingCoupon ? setEditingCoupon({...editingCoupon, minOrderValue: Number(e.target.value)}) : setNewCoupon({...newCoupon, minOrderValue: Number(e.target.value)})}
                          className="w-full px-4 py-3 bg-stone-50 border-0 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black uppercase text-stone-400 mb-1 tracking-wider">Giảm tối đa</label>
                        <input 
                          type="number" 
                          value={editingCoupon ? (editingCoupon.maxDiscount || '') : (newCoupon.maxDiscount || '')}
                          onChange={(e) => editingCoupon ? setEditingCoupon({...editingCoupon, maxDiscount: e.target.value ? Number(e.target.value) : null}) : setNewCoupon({...newCoupon, maxDiscount: e.target.value ? Number(e.target.value) : null})}
                          className="w-full px-4 py-3 bg-stone-50 border-0 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all"
                          placeholder="Không giới hạn"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-black uppercase text-stone-400 mb-1 tracking-wider">Số lượng</label>
                        <input 
                          type="number" 
                          value={editingCoupon ? editingCoupon.quantity : newCoupon.quantity}
                          onChange={(e) => editingCoupon ? setEditingCoupon({...editingCoupon, quantity: Number(e.target.value)}) : setNewCoupon({...newCoupon, quantity: Number(e.target.value)})}
                          className="w-full px-4 py-3 bg-stone-50 border-0 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black uppercase text-stone-400 mb-1 tracking-wider">Ngày hết hạn</label>
                        <input 
                          type="date" 
                          value={editingCoupon ? editingCoupon.expiredAt.split('T')[0] : newCoupon.expiredAt}
                          onChange={(e) => editingCoupon ? setEditingCoupon({...editingCoupon, expiredAt: e.target.value}) : setNewCoupon({...newCoupon, expiredAt: e.target.value})}
                          className="w-full px-4 py-3 bg-stone-50 border-0 rounded-2xl text-sm font-bold focus:ring-2 focus:ring-emerald-500 transition-all"
                        />
                      </div>
                    </div>
                    <div className="pt-4 flex gap-3">
                      {editingCoupon ? (
                        <>
                          <button 
                            onClick={handleUpdateCoupon}
                            className="flex-1 py-3 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
                          >
                            Cập nhật
                          </button>
                          <button 
                            onClick={() => setEditingCoupon(null)}
                            className="px-6 py-3 bg-stone-100 text-stone-600 rounded-2xl font-bold hover:bg-stone-200 transition-all"
                          >
                            Hủy
                          </button>
                        </>
                      ) : (
                        <button 
                          onClick={handleCreateCoupon}
                          className="w-full py-3 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
                        >
                          Thêm mã giảm giá
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Danh sách mã giảm giá */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-3xl shadow-sm border border-stone-100 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-stone-50 border-b border-stone-100">
                        <tr>
                          <th className="px-6 py-4 font-bold text-stone-400 uppercase text-[10px]">Mã / Loại</th>
                          <th className="px-6 py-4 font-bold text-stone-400 uppercase text-[10px]">Giá trị</th>
                          <th className="px-6 py-4 font-bold text-stone-400 uppercase text-[10px]">Sử dụng</th>
                          <th className="px-6 py-4 font-bold text-stone-400 uppercase text-[10px]">Hết hạn</th>
                          <th className="px-6 py-4 font-bold text-stone-400 uppercase text-[10px]">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-50">
                        {coupons.map((coupon: any) => (
                          <tr key={coupon._id} className="hover:bg-stone-50/50 transition-colors">
                            <td className="px-6 py-4">
                              <div className="font-black text-stone-900 flex items-center gap-2">
                                <Tag className="w-3 h-3 text-emerald-500" />
                                {coupon.code}
                              </div>
                              <div className="text-[10px] font-bold text-stone-400 uppercase flex items-center gap-1">
                                {coupon.type === 'percent' ? <Percent className="w-2 h-2" /> : 'đ'}
                                {coupon.type === 'percent' ? 'Phần trăm' : 'Cố định'}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="font-bold text-stone-900">
                                {coupon.type === 'percent' ? `${coupon.value}%` : `${coupon.value.toLocaleString()}đ`}
                              </div>
                              <div className="text-[10px] text-stone-400">
                                Tối thiểu: {coupon.minOrderValue.toLocaleString()}đ
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="w-full bg-stone-100 h-1.5 rounded-full overflow-hidden mb-1">
                                <div 
                                  className={`h-full transition-all ${coupon.used / coupon.quantity > 0.8 ? 'bg-red-500' : 'bg-emerald-500'}`}
                                  style={{ width: `${(coupon.used / coupon.quantity) * 100}%` }}
                                />
                              </div>
                              <div className="text-[10px] font-bold text-stone-500">
                                {coupon.used}/{coupon.quantity} lượt
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className={`text-xs font-bold ${new Date(coupon.expiredAt) < new Date() ? 'text-red-500' : 'text-stone-600'}`}>
                                {new Date(coupon.expiredAt).toLocaleDateString()}
                              </div>
                              {new Date(coupon.expiredAt) < new Date() && (
                                <div className="text-[10px] font-bold text-red-400 uppercase">Hết hạn</div>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex gap-1">
                                <button 
                                  onClick={() => {
                                    setEditingCoupon(coupon);
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                  }}
                                  className="p-2 text-stone-400 hover:text-blue-600 transition-colors"
                                  title="Sửa"
                                >
                                  <Edit2 size={16} />
                                </button>
                                <button 
                                  onClick={() => handleDeleteCoupon(coupon._id)}
                                  className="p-2 text-stone-400 hover:text-red-600 transition-colors"
                                  title="Xóa"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {coupons.length === 0 && (
                    <div className="p-12 text-center text-stone-400 text-sm">
                      Chưa có mã giảm giá nào.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

          {/* API Playground */}
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Terminal className="text-stone-600" /> API Playground (Test All)
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* User Profile Test */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100">
                <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
                  <User className="w-4 h-4 text-blue-500" /> User Profile
                </h3>
                <div className="space-y-2">
                  <button onClick={testGetMe} className="w-full text-left px-4 py-2 bg-stone-50 hover:bg-stone-100 rounded-xl text-xs font-bold transition-colors">
                    GET /api/auth/me
                  </button>
                  <button onClick={testUpdateProfile} className="w-full text-left px-4 py-2 bg-stone-50 hover:bg-stone-100 rounded-xl text-xs font-bold transition-colors">
                    PUT /api/auth/profile
                  </button>
                </div>
              </div>

              {/* Coupon Test */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100">
                <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
                  <Tag className="w-4 h-4 text-emerald-500" /> Test Coupon
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-black uppercase text-stone-400 mb-1">Mã giảm giá</label>
                    <input 
                      type="text" 
                      value={testCouponCode}
                      onChange={(e) => setTestCouponCode(e.target.value.toUpperCase())}
                      className="w-full px-3 py-2 bg-stone-50 border-0 rounded-xl text-xs font-bold focus:ring-2 focus:ring-emerald-500 transition-all uppercase"
                      placeholder="VD: GIAMGIA10"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase text-stone-400 mb-1">Giá trị đơn hàng</label>
                    <input 
                      type="number" 
                      value={testOrderValue}
                      onChange={(e) => setTestOrderValue(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-stone-50 border-0 rounded-xl text-xs font-bold focus:ring-2 focus:ring-emerald-500 transition-all"
                    />
                  </div>
                  <button 
                    onClick={handleTestApplyCoupon}
                    className="w-full py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
                  >
                    POST /api/coupons/apply
                  </button>
                  
                  {testCouponResult && (
                    <div className="mt-4 p-3 bg-stone-50 rounded-xl border border-stone-100 text-[10px] font-mono">
                      {testCouponResult.message ? (
                        <p className="text-red-500">Error: {testCouponResult.message}</p>
                      ) : (
                        <div className="space-y-1">
                          <p className="text-emerald-600 font-bold">Mã: {testCouponResult.code}</p>
                          <p>Loại: {testCouponResult.type}</p>
                          <p>Giá trị: {testCouponResult.value}{testCouponResult.type === 'percent' ? '%' : 'đ'}</p>
                          <p className="text-stone-900 font-bold">Giảm: {testCouponResult.discount?.toLocaleString()}đ</p>
                          <p className="text-stone-900 font-bold">Còn lại: {(testOrderValue - testCouponResult.discount)?.toLocaleString()}đ</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Product Search Test */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100">
                <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
                  <Search className="w-4 h-4 text-emerald-500" /> Search & Filter
                </h3>
                <div className="space-y-2">
                  <input 
                    type="text" placeholder="Keyword..." 
                    className="w-full p-2 border rounded-lg text-xs"
                    value={searchParams.keyword}
                    onChange={e => setSearchParams({...searchParams, keyword: e.target.value})}
                  />
                  <button onClick={testSearchProducts} className="w-full px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-colors">
                    Test Search API
                  </button>
                </div>
              </div>

              {/* Coupon Test */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100">
                <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
                  <Tag className="w-4 h-4 text-amber-500" /> Coupons
                </h3>
                <div className="space-y-2">
                  <input 
                    type="text" placeholder="Coupon Code..." 
                    className="w-full p-2 border rounded-lg text-xs"
                    value={couponCode}
                    onChange={e => setCouponCode(e.target.value)}
                  />
                  <button onClick={testApplyCoupon} className="w-full px-4 py-2 bg-amber-500 text-white rounded-xl text-xs font-bold hover:bg-amber-600 transition-colors">
                    Apply Coupon
                  </button>
                </div>
              </div>

              {/* Admin Management */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100">
                <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-purple-500" /> Admin Management
                </h3>
                <div className="space-y-2">
                  <button onClick={testAdminGetUsers} className="w-full text-left px-4 py-2 bg-stone-50 hover:bg-stone-100 rounded-xl text-xs font-bold transition-colors">
                    GET /api/auth/users
                  </button>
                  <button onClick={testAdminGetOrders} className="w-full text-left px-4 py-2 bg-stone-50 hover:bg-stone-100 rounded-xl text-xs font-bold transition-colors">
                    GET /api/orders (All)
                  </button>
                </div>
              </div>

              {/* Review Test */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100">
                <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
                  <Star className="w-4 h-4 text-yellow-500" /> Reviews
                </h3>
                <p className="text-[10px] text-stone-400 mb-2 italic">Cần có đơn hàng Delivered để test.</p>
                <button 
                  onClick={() => {
                    if (lastOrder && lastOrder.items.length > 0) {
                      testCreateReview(lastOrder._id, lastOrder.items[0].productId);
                    } else {
                      setMessage('Vui lòng tạo đơn hàng trước!');
                    }
                  }} 
                  className="w-full px-4 py-2 bg-yellow-500 text-white rounded-xl text-xs font-bold hover:bg-yellow-600 transition-colors"
                >
                  Test Review API
                </button>
              </div>

              {/* Test Results Display */}
              <div className="bg-stone-900 p-6 rounded-3xl shadow-sm border border-stone-800 col-span-1 md:col-span-2 lg:col-span-1">
                <h3 className="font-bold text-sm mb-4 text-white flex items-center gap-2">
                  <Code className="w-4 h-4 text-stone-400" /> Last Test Result
                </h3>
                <div className="max-h-[150px] overflow-y-auto text-[10px] font-mono text-emerald-400 custom-scrollbar">
                  <pre>{JSON.stringify(testResults, null, 2)}</pre>
                </div>
              </div>
            </div>
          </section>

          {/* Order Test */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <ShoppingBag className="text-blue-600" /> Order Test
              </h2>
            </div>
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100">
              <p className="text-sm text-stone-500 mb-6">
                Test the order creation logic with a sample payload including flower-specific messages.
              </p>
              <button
                onClick={testOrder}
                className="w-full bg-blue-600 text-white py-3 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
              >
                <ShoppingBag className="w-5 h-5" />
                Create Sample Order
              </button>

              {lastOrder && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-6 p-4 bg-stone-50 rounded-2xl border border-stone-100"
                >
                  <h4 className="text-xs font-black text-stone-400 uppercase mb-2">Last Order Response:</h4>
                  <div className="space-y-2 text-[11px] font-mono">
                    <div className="flex justify-between">
                      <span>Order ID:</span>
                      <span className="font-bold">{lastOrder._id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total:</span>
                      <span className="font-bold text-emerald-600">{lastOrder.totalAmount?.toLocaleString() || lastOrder.finalPrice?.toLocaleString()} VNĐ</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Message:</span>
                      <span className="italic text-blue-600">"{lastOrder.message}"</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className="font-bold text-blue-600 uppercase">{lastOrder.status}</span>
                    </div>
                    {lastOrder.status === 'pending' && (
                      <button 
                        onClick={() => handleCancelOrder(lastOrder._id)}
                        className="w-full mt-2 py-1 bg-red-50 text-red-600 rounded-lg font-bold text-[10px] hover:bg-red-100"
                      >
                        Hủy đơn hàng này
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </div>
          </section>

          {/* My Orders Section */}
          {testUser && (
            <section className="mb-12">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <Package className="text-stone-600" /> Đơn hàng của tôi
                </h2>
                <button 
                  onClick={fetchMyOrders}
                  className="p-2 text-stone-400 hover:text-stone-600 transition-colors"
                  title="Làm mới đơn hàng"
                >
                  <RefreshCw className="w-5 h-5" />
                </button>
              </div>
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100">
                {myOrders.length > 0 ? (
                  <div className="space-y-4">
                    {myOrders.map((order: any) => (
                      <div key={order._id} className="flex items-center justify-between p-4 bg-stone-50 rounded-2xl border border-stone-100">
                        <div>
                          <p className="text-sm font-bold">#{order.code}</p>
                          <p className="text-[10px] text-stone-400">{new Date(order.createdAt).toLocaleString()}</p>
                          <div className="flex gap-2 mt-1">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                              order.status === 'delivered' ? 'bg-emerald-100 text-emerald-600' :
                              order.status === 'cancelled' ? 'bg-red-100 text-red-600' :
                              'bg-amber-100 text-amber-600'
                            }`}>
                              {order.status}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-black text-emerald-600">{order.finalPrice?.toLocaleString()}đ</p>
                          {order.status === 'pending' && (
                            <button 
                              onClick={() => handleCancelOrder(order._id)}
                              className="text-[10px] font-bold text-red-600 hover:underline"
                            >
                              Hủy đơn
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Package className="w-12 h-12 text-stone-200 mx-auto mb-3" />
                    <p className="text-stone-400 text-sm">Bạn chưa có đơn hàng nào.</p>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Cart Section */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <ShoppingCart className="text-emerald-600" /> Giỏ hàng
              </h2>
              <button 
                onClick={fetchCart}
                className="p-2 text-stone-400 hover:text-stone-600 transition-colors"
                title="Làm mới giỏ hàng"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100">
              {cart && cart.items && cart.items.length > 0 ? (
                <div className="space-y-4">
                  {cart.items.map((item: any) => (
                    <div key={item._id} className="flex items-center gap-4 border-b border-stone-50 pb-4 last:border-0 last:pb-0">
                      <img 
                        src={item.productId?.images?.[0]?.url || 'https://picsum.photos/seed/flower/100/100'} 
                        alt={item.productId?.name} 
                        className="w-12 h-12 rounded-xl object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1">
                        <h4 className="text-sm font-bold">{item.productId?.name || 'Sản phẩm đã xóa'}</h4>
                        <p className="text-xs text-stone-400">Số lượng: {item.quantity} x {item.price.toLocaleString()}đ</p>
                      </div>
                      <p className="text-sm font-bold text-stone-900">{(item.quantity * item.price).toLocaleString()}đ</p>
                    </div>
                  ))}
                  <div className="pt-4 border-t border-stone-100 flex justify-between items-center">
                    <span className="text-sm font-bold text-stone-500">Tổng cộng:</span>
                    <span className="text-lg font-black text-emerald-600">
                      {cart.items.reduce((acc: number, item: any) => acc + (item.quantity * item.price), 0).toLocaleString()}đ
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <ShoppingCart className="w-12 h-12 text-stone-200 mx-auto mb-3" />
                  <p className="text-stone-400 text-sm">Giỏ hàng trống. Hãy thêm sản phẩm!</p>
                </div>
              )}
            </div>
          </section>
        </div>

        <footer className="mt-20 pt-8 border-t border-stone-200 text-center text-stone-400 text-sm">
          <p>&copy; 2026 Flower Shop Backend System. Built with Node.js, Express, and MongoDB.</p>
        </footer>

        {/* Reviews Modal */}
        <AnimatePresence>
          {selectedProductForReviews && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
              onClick={() => setSelectedProductForReviews(null)}
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-6 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-600">
                      <MessageSquare className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-stone-900 leading-tight">Đánh giá sản phẩm</h3>
                      <p className="text-xs text-stone-500 font-bold">{selectedProductForReviews.name}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedProductForReviews(null)}
                    className="p-2 hover:bg-stone-100 rounded-xl transition-colors text-stone-400"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-6 max-h-[60vh] overflow-y-auto custom-scrollbar space-y-4">
                  <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-2xl mb-6">
                    <div className="text-center flex-1 border-r border-emerald-100">
                      <p className="text-3xl font-black text-emerald-600">{selectedProductForReviews.rating?.toFixed(1) || '0.0'}</p>
                      <div className="flex justify-center gap-0.5 my-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star 
                            key={star} 
                            className={`w-3 h-3 ${star <= Math.round(selectedProductForReviews.rating || 0) ? 'text-yellow-500 fill-yellow-500' : 'text-stone-300'}`} 
                          />
                        ))}
                      </div>
                      <p className="text-[10px] text-emerald-600/60 font-bold uppercase tracking-wider">Điểm trung bình</p>
                    </div>
                    <div className="text-center flex-1">
                      <p className="text-3xl font-black text-emerald-600">{selectedProductForReviews.numReviews || 0}</p>
                      <p className="text-[10px] text-emerald-600/60 font-bold uppercase tracking-wider mt-1">Lượt đánh giá</p>
                    </div>
                  </div>

                  {productReviews.length > 0 ? (
                    productReviews.map((review: any, idx: number) => (
                      <motion.div 
                        key={review._id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="p-4 rounded-2xl border border-stone-100 bg-white shadow-sm"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 text-xs font-bold">
                              {review.userId?.name?.charAt(0).toUpperCase() || 'U'}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-stone-900">{review.userId?.name || 'Người dùng'}</p>
                              <div className="flex gap-0.5">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star 
                                    key={star} 
                                    className={`w-2.5 h-2.5 ${star <= review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-stone-200'}`} 
                                  />
                                ))}
                              </div>
                            </div>
                          </div>
                          <span className="text-[10px] text-stone-400 font-medium">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-stone-600 leading-relaxed">{review.comment}</p>
                      </motion.div>
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <MessageSquare className="w-8 h-8 text-stone-200" />
                      </div>
                      <p className="text-stone-400 font-medium">Chưa có đánh giá nào cho sản phẩm này.</p>
                    </div>
                  )}
                </div>

                <div className="p-6 bg-stone-50/50 border-t border-stone-100">
                  <button 
                    onClick={() => setSelectedProductForReviews(null)}
                    className="w-full py-3 bg-stone-900 text-white rounded-2xl font-bold hover:bg-stone-800 transition-colors shadow-lg shadow-stone-900/10"
                  >
                    Đóng
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
