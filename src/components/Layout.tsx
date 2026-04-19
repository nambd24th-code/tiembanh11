import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Menu, X, Search, ChevronDown } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';

const Header = () => {
  const { totalItems } = useCart();
  const { user, logout, isAdmin } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 border-bottom border-black/5">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        <Link to="/" className="text-3xl font-serif font-bold text-olive tracking-tight">
          Tiệm Bánh <span className="text-gray-400 font-sans font-light">:)</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-6">
          <Link to="/" className="font-medium hover:text-olive transition-colors whitespace-nowrap">Trang chủ</Link>
          <div className="relative group">
            <button className="font-medium hover:text-olive transition-colors flex items-center gap-1">
              Bánh <ChevronDown className="w-4 h-4" />
            </button>
            <div className="absolute top-full left-0 bg-white shadow-xl rounded-2xl p-2 min-w-[200px] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all translate-y-2 group-hover:translate-y-0 border border-black/5">
              <Link to="/?category=Bánh Kem#products" className="block px-4 py-2 hover:bg-warm-bg rounded-xl transition-colors">Bánh Kem</Link>
              <Link to="/?category=Bánh Ngọt#products" className="block px-4 py-2 hover:bg-warm-bg rounded-xl transition-colors">Bánh Ngọt</Link>
              <Link to="/?category=Bánh Mì#products" className="block px-4 py-2 hover:bg-warm-bg rounded-xl transition-colors">Bánh Mì</Link>
            </div>
          </div>
          <Link to="/orders" className="font-medium hover:text-olive transition-colors whitespace-nowrap">Đơn hàng</Link>
          {isAdmin && <Link to="/admin" className="font-medium text-red-600 hover:text-red-700 transition-colors whitespace-nowrap">Quản trị</Link>}
        </nav>

        <div className="flex items-center gap-4">
          <Link to="/cart" className="relative p-2 hover:bg-black/5 rounded-full transition-colors">
            <ShoppingCart className="w-6 h-6" />
            {totalItems > 0 && (
              <span className="absolute top-0 right-0 bg-olive text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold">
                {totalItems}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline text-sm font-medium text-gray-600">{user.name}</span>
              <button 
                onClick={() => { logout(); navigate('/'); }}
                className="p-2 hover:bg-black/5 rounded-full text-gray-600 transition-colors"
                title="Đăng xuất"
              >
                <LogOut className="w-6 h-6" />
              </button>
            </div>
          ) : (
            <Link to="/login" className="flex items-center gap-2 btn-primary !py-2 !px-4">
              <User className="w-5 h-5" />
              <span className="hidden sm:inline">Đăng nhập</span>
            </Link>
          )}

          <button className="md:hidden p-2" onClick={() => setIsMenuOpen(true)}>
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            className="fixed inset-0 z-50 bg-white"
          >
            <div className="p-4 flex justify-between items-center border-b">
              <span className="text-2xl font-serif font-bold text-olive">Menu</span>
              <button onClick={() => setIsMenuOpen(false)} className="p-2">
                <X className="w-8 h-8" />
              </button>
            </div>
            <nav className="flex flex-col p-6 gap-6 text-xl">
              <Link to="/" onClick={() => setIsMenuOpen(false)}>Trang chủ</Link>
              <Link to="/#products" onClick={() => setIsMenuOpen(false)}>Sản phẩm</Link>
              <Link to="/cart" onClick={() => setIsMenuOpen(false)}>Giỏ hàng</Link>
              {user ? (
                <>
                  <Link to="/orders" onClick={() => setIsMenuOpen(false)}>Đơn hàng</Link>
                  <button onClick={() => { logout(); setIsMenuOpen(false); navigate('/'); }} className="text-left text-red-500">Đăng xuất</button>
                </>
              ) : (
                <Link to="/login" onClick={() => setIsMenuOpen(false)}>Đăng nhập</Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

const Footer = () => {
  return (
    <footer className="bg-olive text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="col-span-1 md:col-span-2">
          <h2 className="text-3xl font-serif font-bold mb-6">Tiệm Bánh :)</h2>
          <p className="text-white/70 max-w-md leading-relaxed">
            Chúng tôi mang đến những chiếc bánh tươi ngon mỗi ngày, kết hợp giữa tinh hoa làm bánh Pháp và nguyện liệu Việt Nam tươi sạch. 
            Mọi chiếc bánh đều là một tác phẩm của sự tận tâm.
          </p>
        </div>
        <div>
          <h3 className="font-bold text-lg mb-6">Liên kết</h3>
          <ul className="space-y-4 text-white/70">
            <li><Link to="/" className="hover:text-white transition-colors">Về chúng tôi</Link></li>
            <li><Link to="/" className="hover:text-white transition-colors">Cửa hàng</Link></li>
            <li><Link to="/" className="hover:text-white transition-colors">Chính sách giao hàng</Link></li>
            <li><Link to="/" className="hover:text-white transition-colors">Liên hệ</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-bold text-lg mb-6">Liên hệ</h3>
          <ul className="space-y-4 text-white/70">
            <li>123 Đường Bánh Ngọt, Quận 1, TP.HCM</li>
            <li>+84 123 456 789</li>
            <li>hello@lumierebakery.vn</li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 mt-16 pt-8 border-t border-white/10 text-center text-white/40 text-sm">
        &copy; {new Date().getFullYear()} Tiệm Bánh :). All rights reserved.
      </div>
    </footer>
  );
};

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow">
        {children}
      </main>
      <Footer />
    </div>
  );
};
