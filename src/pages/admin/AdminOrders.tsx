import React, { useState, useEffect } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { api } from '../../utils/api';
import { formatPrice, formatDate } from '../../utils';
import { Order, OrderStatus } from '../../types';
import { useToast } from '../../context/ToastContext';
import { Search, Filter, ChevronDown, Package, User, MapPin, Phone, ClipboardList } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const AdminOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const { showToast } = useToast();

  const loadOrders = async () => {
    try {
      const data = await api.get('/api/orders');
      setOrders(data);
    } catch (err) {
      showToast('Lỗi tải danh sách đơn hàng', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    setUpdatingId(orderId);
    try {
      await api.patch(`/api/orders/${orderId}/status`, { status: newStatus });
      showToast('Đã cập nhật trạng thái đơn hàng', 'success');
      loadOrders();
    } catch (err) {
      showToast('Lỗi khi cập nhật trạng thái', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = orders.filter(o => {
    const matchStatus = filter === 'ALL' || o.status === filter;
    const matchSearch = o.customerName.toLowerCase().includes(search.toLowerCase()) || 
                        o.phoneNumber.includes(search) ||
                        o.id.includes(search);
    return matchStatus && matchSearch;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING: return 'bg-amber-100 text-amber-700';
      case OrderStatus.SHIPPING: return 'bg-blue-100 text-blue-700';
      case OrderStatus.COMPLETED: return 'bg-emerald-100 text-emerald-700';
      case OrderStatus.CANCELLED: return 'bg-rose-100 text-rose-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const getStatusLabel = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING: return 'Chờ xác nhận';
      case OrderStatus.SHIPPING: return 'Đang giao';
      case OrderStatus.COMPLETED: return 'Hoàn thành';
      case OrderStatus.CANCELLED: return 'Đã hủy';
      default: return status;
    }
  };

  if (loading) return <AdminLayout>Đang tải...</AdminLayout>;

  return (
    <AdminLayout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Quản lý đơn hàng</h2>
          <p className="text-slate-500">Theo dõi và cập nhật trạng thái giao bánh</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Tên khách, SĐT, Mã đơn..."
              className="pl-12 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900/10 min-w-[250px]"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 pointer-events-none" />
            <select 
              className="appearance-none pl-12 pr-10 py-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 font-bold text-slate-600"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="ALL">Tất cả trạng thái</option>
              {Object.values(OrderStatus).map(s => <option key={s} value={s}>{getStatusLabel(s)}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <AnimatePresence>
          {filteredOrders.map(order => (
            <motion.div 
              key={order.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden"
            >
              <div className="p-8">
                <div className="flex flex-col lg:flex-row justify-between gap-8">
                  <div className="flex-grow space-y-4">
                    <div className="flex items-center gap-4 flex-wrap">
                      <span className="text-xs font-mono font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded">#{order.id.slice(0, 8)}</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getStatusColor(order.status)}`}>
                        {getStatusLabel(order.status)}
                      </span>
                      <span className="text-sm text-slate-400">{formatDate(order.createdAt)}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-slate-900 font-bold">
                          <User className="w-4 h-4 text-slate-400" /> {order.customerName}
                        </div>
                        <div className="flex items-start gap-2 text-sm text-slate-500">
                          <MapPin className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" /> {order.address}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <Phone className="w-4 h-4 text-slate-400" /> {order.phoneNumber}
                        </div>
                      </div>

                      <div className="p-4 bg-slate-50 rounded-2xl">
                        <p className="text-xs font-bold text-slate-400 uppercase mb-3 flex items-center gap-2">
                          <Package className="w-3 h-3" /> Chi tiết sản phẩm
                        </p>
                        <div className="space-y-2">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-sm">
                              <span className="text-slate-600 truncate max-w-[200px]">{item.name} <span className="text-slate-400">x{item.quantity}</span></span>
                              <span className="font-bold text-slate-800">{formatPrice((item.salePrice || item.price) * item.quantity)}</span>
                            </div>
                          ))}
                          <div className="pt-2 border-t border-slate-200 mt-2 flex justify-between font-bold text-slate-900">
                            <span>Tổng tiền</span>
                            <span>{formatPrice(order.totalAmount)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="lg:w-48 flex flex-col gap-3">
                    <p className="text-xs font-bold text-slate-400 uppercase">Cập nhật đơn hàng</p>
                    <div className="grid grid-cols-1 gap-2">
                      {[OrderStatus.PENDING, OrderStatus.SHIPPING, OrderStatus.COMPLETED, OrderStatus.CANCELLED].map(status => (
                        <button
                          key={status}
                          disabled={updatingId === order.id || order.status === status}
                          onClick={() => handleStatusChange(order.id, status)}
                          className={`text-xs px-4 py-3 rounded-xl font-bold transition-all border ${
                            order.status === status 
                            ? 'bg-slate-900 text-white border-slate-900 shadow-lg' 
                            : 'bg-white text-slate-500 border-slate-100 hover:border-slate-300'
                          } disabled:opacity-50`}
                        >
                          {getStatusLabel(status)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredOrders.length === 0 && (
          <div className="text-center py-24 bg-white rounded-3xl border border-dashed border-slate-200">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <ClipboardList className="w-8 h-8 text-slate-300" />
            </div>
            <p className="text-slate-400">Không tìm thấy đơn hàng nào.</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminOrders;
