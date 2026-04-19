import React, { useState, useEffect } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { api } from '../../utils/api';
import { formatPrice } from '../../utils';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { DollarSign, ShoppingCart, TrendingUp, Package } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage';

const StatCard = ({ title, value, icon: Icon, color }: any) => (
  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
    <div className="flex items-center justify-between mb-4">
      <div className={`p-3 rounded-2xl ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <TrendingUp className="w-4 h-4 text-green-500" />
    </div>
    <p className="text-slate-500 text-sm font-medium">{title}</p>
    <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
  </div>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await api.get('/api/stats');
        setStats(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  if (loading) return <AdminLayout>Đang tải...</AdminLayout>;

  return (
    <AdminLayout>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <StatCard 
          title="Tổng doanh thu" 
          value={formatPrice(stats.totalRevenue)} 
          icon={DollarSign} 
          color="bg-emerald-500" 
        />
        <StatCard 
          title="Tổng đơn hàng" 
          value={stats.totalOrders} 
          icon={ShoppingCart} 
          color="bg-olive" 
        />
        <StatCard 
          title="Sản phẩm" 
          value={stats.totalProducts} 
          icon={Package} 
          color="bg-blue-500" 
        />
        <StatCard 
          title="Khách hàng" 
          value={stats.totalUsers} 
          icon={TrendingUp} 
          color="bg-accent-blue" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="text-xl font-bold mb-8">Biểu đồ doanh thu</h3>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.chartData}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0066cc" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#0066cc" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(val) => `${val/1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                  formatter={(value: any) => [formatPrice(value), 'Doanh thu']}
                />
                <Area type="monotone" dataKey="amount" stroke="#0066cc" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="text-xl font-bold mb-8">Sản phẩm bán chạy</h3>
          <div className="space-y-6">
            {stats.topProducts?.map((product: any) => (
              <div key={product.id} className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-100 rounded-xl overflow-hidden shadow-sm">
                  <SafeImage src={product.images[0]} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="flex-grow">
                  <p className="font-bold text-sm line-clamp-1">{product.name}</p>
                  <p className="text-xs text-slate-400">{product.salesCount} đã bán</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-sm text-green-600">+{Math.floor(Math.random() * 20) + 1}%</p>
                </div>
              </div>
            ))}
            {(!stats.topProducts || stats.topProducts.length === 0) && (
              <p className="text-center text-slate-400 py-8">Chưa có dữ liệu bán hàng</p>
            )}
          </div>
          <button className="w-full mt-8 py-3 text-slate-500 hover:text-slate-900 border border-slate-100 rounded-xl text-sm font-medium transition-colors">
            Xem tất cả báo cáo
          </button>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
