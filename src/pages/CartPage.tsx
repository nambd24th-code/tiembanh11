import React from 'react';
import { Layout } from '../components/Layout';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';

const CartPage = () => {
  const { cart, removeFromCart, updateQuantity, totalAmount, totalItems } = useCart();

  if (cart.length === 0) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-32 text-center">
          <div className="bg-white p-12 rounded-3xl shadow-sm inline-block mb-8">
            <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto" />
          </div>
          <h2 className="text-3xl font-bold mb-4">Giỏ hàng của bạn đang trống</h2>
          <p className="text-gray-500 mb-8 max-w-md mx-auto">Có vẻ như bạn chưa chọn được chiếc bánh nào. Hãy quay lại cửa hàng để khám phá nhé!</p>
          <Link to="/" className="btn-primary">Quay lại cửa hàng</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold mb-12">Giỏ hàng ({totalItems})</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-6">
            <AnimatePresence mode="popLayout">
              {cart.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-white p-4 rounded-2xl shadow-sm border border-black/5 flex gap-4 md:gap-6 items-center"
                >
                  <div className="w-24 h-24 md:w-32 md:h-32 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100">
                    <SafeImage
                      src={item.images[0]}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <div className="flex-grow">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-lg md:text-xl font-serif">{item.name}</h3>
                      <button 
                        onClick={() => removeFromCart(item.id)}
                        className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                    <p className="text-sm text-gray-400 mb-4">{item.category}</p>
                    
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3 bg-warm-bg rounded-lg p-1">
                        <button 
                          onClick={() => updateQuantity(item.id, -1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-white rounded-md transition-colors shadow-sm"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-8 text-center font-bold">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.id, 1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-white rounded-md transition-colors shadow-sm"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-lg text-olive">
                          {formatPrice((item.salePrice || item.price) * item.quantity)}
                        </div>
                        <div className="text-xs text-gray-400">
                          {formatPrice(item.salePrice || item.price)} / sản phẩm
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-black/5 sticky top-28">
              <h2 className="text-2xl font-bold mb-6">Tạm tính</h2>
              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-gray-600">
                  <span>Số lượng sản phẩm:</span>
                  <span>{totalItems}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Phí vận chuyển:</span>
                  <span className="text-green-600 font-medium font-sans">Miễn phí</span>
                </div>
                <div className="pt-4 border-t border-dashed flex justify-between items-end">
                  <span className="font-bold text-lg">Tổng cộng:</span>
                  <span className="font-bold text-3xl text-olive">{formatPrice(totalAmount)}</span>
                </div>
              </div>
              <Link to="/checkout" className="btn-primary w-full flex items-center justify-center gap-2 !py-4 text-lg">
                Tiếp tục thanh toán <ArrowRight className="w-5 h-5" />
              </Link>
              <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-400 text-center">
                <p>Mọi chiếc bánh đều được làm thủ công bằng cả trái tim.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CartPage;
