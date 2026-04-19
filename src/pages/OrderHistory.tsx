import React, { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { api } from '../utils/api';
import { formatPrice, formatDate } from '../utils';
import { Order, OrderStatus } from '../types';
import { Package, Inbox, ChevronRight } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { motion } from 'motion/react';

const OrderHistory = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const data = await api.get('/api/orders');
        setOrders(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadOrders();
  }, []);

  const getStatusLabel = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING: return 'Chờ xác nhận';
      case OrderStatus.SHIPPING: return 'Đang giao';
      case OrderStatus.COMPLETED: return 'Hoàn thành';
      case OrderStatus.CANCELLED: return 'Đã hủy';
      default: return status;
    }
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING: return 'text-amber-600 bg-amber-50';
      case OrderStatus.SHIPPING: return 'text-blue-600 bg-blue-50';
      case OrderStatus.COMPLETED: return 'text-emerald-600 bg-emerald-50';
      case OrderStatus.CANCELLED: return 'text-rose-600 bg-rose-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-serif font-bold mb-12">Lịch sử đơn hàng</h1>

        {loading ? (
          <div className="space-y-6">
            {[1, 2, 3].map(i => <div key={i} className="h-40 bg-white rounded-3xl animate-pulse" />)}
          </div>
        ) : orders.length > 0 ? (
          <div className="space-y-6">
            {orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(order => (
              <motion.div 
                key={order.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-8 rounded-3xl shadow-sm border border-black/5"
              >
                <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                  <div>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Đơn hàng #{order.id.slice(0, 8)}</span>
                    <p className="text-sm text-gray-500">{formatDate(order.createdAt)}</p>
                  </div>
                  <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${getStatusColor(order.status)}`}>
                    {getStatusLabel(order.status)}
                  </span>
                </div>

                <div className="space-y-4">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                        <SafeImage src={item.images[0]} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-grow">
                        <h4 className="font-bold text-sm">{item.name}</h4>
                        <p className="text-xs text-gray-400">Số lượng: {item.quantity}</p>
                      </div>
                      <span className="font-bold text-sm">{formatPrice((item.salePrice || item.price) * item.quantity)}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-8 pt-6 border-t border-dashed flex justify-between items-center">
                  <div className="text-sm text-gray-500">
                    Giao tới: <span className="font-medium text-gray-900">{order.address}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400">Tổng cộng</p>
                    <p className="text-2xl font-bold text-olive">{formatPrice(order.totalAmount)}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-white rounded-3xl border border-dashed border-gray-200">
            <Inbox className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500">Bạn chưa có đơn hàng nào.</p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default OrderHistory;
