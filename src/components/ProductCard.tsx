import React from 'react';
import { Product } from '../types';
import { Star, ShoppingCart } from 'lucide-react';
import { SafeImage } from './SafeImage';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPrice } from '../utils';
import { motion } from 'motion/react';

import { Link } from 'react-router-dom';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { showToast } = useToast();

  if (!product.images || product.images.length === 0 || !product.images[0]) {
    return null;
  }

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
    showToast(`Đã thêm ${product.name} vào giỏ hàng`, 'success');
  };

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card group"
    >
      <Link to={`/product/${product.id}`} className="block">
        <div className="relative aspect-square overflow-hidden bg-gray-100">
          <SafeImage
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
          {product.salePrice && (
            <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
              Giảm {Math.round((1 - product.salePrice / product.price) * 100)}%
            </div>
          )}
          <button 
            onClick={handleAddToCart}
            className="absolute bottom-4 right-4 bg-white p-3 rounded-full shadow-lg opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:bg-olive hover:text-white"
          >
            <ShoppingCart className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          <div className="text-xs text-olive font-bold mb-2 uppercase tracking-wider">{product.category}</div>
          <h3 className="font-serif text-xl font-bold mb-2 group-hover:text-olive transition-colors line-clamp-1">
            {product.name}
          </h3>
          
          <div className="flex items-center gap-1 mb-3">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className={`w-3.5 h-3.5 ${i < Math.round(product.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
            ))}
            <span className="text-xs text-gray-400 ml-1">({product.reviewsCount})</span>
          </div>

          <div className="flex items-baseline gap-2">
            {product.salePrice ? (
              <>
                <span className="font-bold text-xl text-olive">{formatPrice(product.salePrice)}</span>
                <span className="text-sm text-gray-400 line-through">{formatPrice(product.price)}</span>
              </>
            ) : (
              <span className="font-bold text-xl text-olive">{formatPrice(product.price)}</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;
