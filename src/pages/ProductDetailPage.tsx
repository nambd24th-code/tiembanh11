import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Product, Review } from '../types';
import { api } from '../utils/api';
import { formatPrice, formatDate } from '../utils';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { ShoppingCart, Star, ChevronLeft, User, MessageSquare } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { motion, AnimatePresence } from 'motion/react';

const ProductDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const { user } = useAuth();

  // Review form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const data = await api.get(`/api/products/${id}`);
        setProduct(data);
        setSelectedImage(0);
      } catch (err) {
        showToast('Không tìm thấy sản phẩm', 'error');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id, navigate, showToast]);

  const handleAddToCart = () => {
    if (product) {
      addToCart(product);
      showToast(`Đã thêm ${product.name} vào giỏ hàng`, 'success');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast('Vui lòng đăng nhập để gửi đánh giá', 'info');
      navigate('/login');
      return;
    }

    if (!comment.trim()) {
      showToast('Vui lòng nhập bình luận', 'error');
      return;
    }

    setSubmittingReview(true);
    try {
      await api.post(`/api/products/${id}/reviews`, {
        userName: user.name,
        rating,
        comment,
      });
      showToast('Cảm ơn bạn đã gửi đánh giá!', 'success');
      setComment('');
      // Reload product to show new review
      const data = await api.get(`/api/products/${id}`);
      setProduct(data);
    } catch (err) {
      showToast('Lỗi khi gửi đánh giá', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-32 animate-pulse">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="bg-white rounded-3xl aspect-square" />
            <div className="space-y-4">
              <div className="h-4 w-24 bg-gray-200 rounded" />
              <div className="h-10 w-full bg-gray-200 rounded" />
              <div className="h-6 w-32 bg-gray-200 rounded" />
              <div className="h-32 w-full bg-gray-200 rounded" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!product) return null;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-12">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-500 hover:text-olive transition-colors mb-8"
        >
          <ChevronLeft className="w-5 h-5" /> Quay lại
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-24">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <div className="bg-white rounded-[40px] overflow-hidden shadow-xl shadow-black/5 aspect-square">
              <SafeImage 
                src={product.images[selectedImage]} 
                alt={product.name} 
                className="w-full h-full object-cover"
              />
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                {product.images.map((img, idx) => (
                  <button 
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`relative w-24 h-24 rounded-2xl overflow-hidden flex-shrink-0 border-2 transition-all ${selectedImage === idx ? 'border-olive' : 'border-transparent opacity-60 hover:opacity-100'}`}
                  >
                    <SafeImage src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col justify-center"
          >
            <div className="text-sm text-olive font-bold uppercase tracking-widest mb-4">
              {product.category}
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold mb-6">{product.name}</h1>
            
            <div className="flex items-center gap-2 mb-8">
              <div className="flex text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-5 h-5 ${i < Math.round(product.rating) ? 'fill-current' : 'text-gray-200'}`} />
                ))}
              </div>
              <span className="text-sm font-medium text-gray-400">({product.reviewsCount} đánh giá)</span>
            </div>

            <p className="text-gray-500 text-lg leading-relaxed mb-8">
              {product.description}
            </p>

            <div className="flex items-baseline gap-4 mb-10">
              {product.salePrice ? (
                <>
                  <span className="text-4xl font-bold text-olive">{formatPrice(product.salePrice)}</span>
                  <span className="text-xl text-gray-400 line-through">{formatPrice(product.price)}</span>
                </>
              ) : (
                <span className="text-4xl font-bold text-olive">{formatPrice(product.price)}</span>
              )}
            </div>

            <div className="flex gap-4">
              <button 
                onClick={handleAddToCart}
                className="btn-primary flex-grow flex items-center justify-center gap-3 !py-5 text-xl"
              >
                <ShoppingCart className="w-6 h-6" /> Thêm vào giỏ hàng
              </button>
            </div>
            
            <div className="mt-8 flex items-center gap-6 text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                Còn hàng ({product.stock})
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                Đổi trả trong 24h
              </div>
            </div>
          </motion.div>
        </div>

        {/* Reviews Section */}
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-12">
            <MessageSquare className="w-8 h-8 text-olive" />
            <h2 className="text-3xl font-serif font-bold">Đánh giá khách hàng</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {/* Review Form */}
            <div className="md:col-span-1">
              <div className="bg-white p-6 rounded-3xl border border-black/5 sticky top-28">
                <h3 className="font-bold mb-4">Gửi nhận xét của bạn</h3>
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Đánh giá sao</label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map(s => (
                        <button 
                          key={s} 
                          type="button" 
                          onClick={() => setRating(s)}
                          className={`p-1 transition-colors ${s <= rating ? 'text-yellow-400' : 'text-gray-200 hover:text-yellow-200'}`}
                        >
                          <Star className={`w-6 h-6 ${s <= rating ? 'fill-current' : ''}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Bình luận</label>
                    <textarea 
                      required
                      className="input-field min-h-[100px] text-sm"
                      placeholder="Chia sẻ trải nghiệm của bạn..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    />
                  </div>
                  <button 
                    type="submit" 
                    disabled={submittingReview}
                    className="btn-primary w-full text-sm font-bold"
                  >
                    {submittingReview ? 'Đang gửi...' : 'Gửi nhận xét'}
                  </button>
                </form>
              </div>
            </div>

            {/* Review List */}
            <div className="md:col-span-2 space-y-8">
              {product.reviews && product.reviews.length > 0 ? (
                product.reviews.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(review => (
                  <motion.div 
                    key={review.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border-b border-gray-100 pb-8 last:border-0"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-warm-bg rounded-full flex items-center justify-center font-bold text-olive">
                          {review.userName[0]}
                        </div>
                        <div>
                          <div className="font-bold text-sm">{review.userName}</div>
                          <div className="text-xs text-gray-400">{formatDate(review.createdAt)}</div>
                        </div>
                      </div>
                      <div className="flex text-yellow-400">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? 'fill-current' : 'text-gray-200'}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-gray-600 leading-relaxed pl-[52px]">
                      {review.comment}
                    </p>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-12 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                  <p className="text-gray-400 italic">Chưa có nhận xét nào cho sản phẩm này.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ProductDetailPage;
