import React, { useState } from 'react';
import { Layout } from '../components/Layout';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../utils/api';
import { formatPrice } from '../utils';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ChevronLeft, CreditCard } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';

const CheckoutPage = () => {
  const { cart, totalAmount, clearCart } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  const [formData, setFormData] = useState({
    customerName: user?.name || '',
    address: '',
    phoneNumber: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.customerName.trim()) newErrors.customerName = 'Họ và tên là bắt buộc';
    if (!formData.address.trim()) newErrors.address = 'Địa chỉ là bắt buộc';
    if (!/^(0[3|5|7|8|9])+([0-9]{8})$/.test(formData.phoneNumber)) {
      newErrors.phoneNumber = 'Số điện thoại không hợp lệ (VD: 0912345678)';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await api.post('/api/orders', {
        ...formData,
        items: cart,
        totalAmount,
      });
      showToast('Đặt hàng thành công!', 'success');
      clearCart();
      setOrderSuccess(true);
    } catch (err) {
      showToast('Có lỗi xảy ra, vui lòng thử lại', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (orderSuccess) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-32 text-center">
          <div className="bg-white p-16 rounded-3xl shadow-sm inline-block mb-8">
            <CheckCircle2 className="w-24 h-24 text-green-500 mx-auto" />
          </div>
          <h2 className="text-4xl font-serif font-bold mb-4">Cảm ơn bạn đã đặt bánh!</h2>
          <p className="text-gray-500 mb-12 max-w-md mx-auto text-lg">Đơn hàng của bạn đã được tiếp nhận và sẽ sớm được chuẩn bị. Chúng tôi sẽ gọi điện xác nhận trong ít phút.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={() => navigate('/')} className="btn-primary">Quay lại trang chủ</button>
            {user && <button onClick={() => navigate('/orders')} className="btn-secondary">Xem lịch sử đơn hàng</button>}
          </div>
        </div>
      </Layout>
    );
  }

  if (cart.length === 0) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-32 text-center">
          <h2 className="text-2xl font-bold mb-4">Bạn chưa chọn sản phẩm để thanh toán</h2>
          <button onClick={() => navigate('/')} className="btn-primary">Mua hàng ngay</button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-16">
        <button 
          onClick={() => navigate('/cart')} 
          className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors mb-8"
        >
          <ChevronLeft className="w-5 h-5" /> Quay lại giỏ hàng
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          <div>
            <h1 className="text-4xl font-serif font-bold mb-8">Thông tin giao hàng</h1>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Họ và tên người nhận</label>
                <input 
                  type="text" 
                  className={`input-field ${errors.customerName ? 'border-red-500 focus:ring-red-200' : ''}`}
                  placeholder="VD: Nguyễn Văn A"
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                />
                {errors.customerName && <p className="text-red-500 text-xs mt-1">{errors.customerName}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Địa chỉ giao hàng</label>
                <textarea 
                  className={`input-field min-h-[120px] ${errors.address ? 'border-red-500 focus:ring-red-200' : ''}`}
                  placeholder="Số nhà, tên đường, phường/xã, quận/huyện..."
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
                {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Số điện thoại</label>
                <input 
                  type="tel" 
                  className={`input-field ${errors.phoneNumber ? 'border-red-500 focus:ring-red-200' : ''}`}
                  placeholder="09xxx xxxxx"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                />
                {errors.phoneNumber && <p className="text-red-500 text-xs mt-1">{errors.phoneNumber}</p>}
              </div>

              <div className="p-4 bg-warm-bg rounded-2xl border border-black/5">
                <div className="flex items-center gap-3 font-medium mb-2">
                  <CreditCard className="w-5 h-5 text-olive" /> Phương thức thanh toán
                </div>
                <div className="flex items-center gap-2 p-3 bg-white rounded-xl border-2 border-olive">
                  <div className="w-5 h-5 rounded-full border-4 border-olive flex-shrink-0" />
                  <span className="font-medium">Thanh toán khi nhận hàng (COD)</span>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="btn-primary w-full !py-4 text-lg shadow-xl shadow-olive/10"
              >
                {loading ? 'Đang xử lý...' : 'Xác nhận mua hàng'}
              </button>
            </form>
          </div>

          <div className="bg-white p-10 rounded-3xl shadow-sm border border-black/5 h-fit">
            <h2 className="text-2xl font-serif font-bold mb-8">Tóm tắt đơn hàng</h2>
            <div className="space-y-6 mb-8 max-h-[400px] overflow-y-auto pr-2">
              {cart.map(item => (
                <div key={item.id} className="flex justify-between items-center gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
                      <SafeImage src={item.images[0]} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm leading-tight">{item.name}</h4>
                      <p className="text-xs text-gray-400">x{item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-bold text-olive">{formatPrice((item.salePrice || item.price) * item.quantity)}</span>
                </div>
              ))}
            </div>
            
            <div className="pt-6 border-t border-dashed space-y-4 font-sans">
              <div className="flex justify-between text-gray-500">
                <span>Tạm tính</span>
                <span>{formatPrice(totalAmount)}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Phí giao hàng</span>
                <span className="text-green-600">Miễn phí</span>
              </div>
              <div className="flex justify-between items-end pt-2">
                <span className="font-bold text-xl font-serif">Tổng cộng</span>
                <span className="font-bold text-3xl text-olive">{formatPrice(totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CheckoutPage;
