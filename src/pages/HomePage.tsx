import React, { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { Layout } from '../components/Layout';
import ProductCard from '../components/ProductCard';
import { Product, Category } from '../types';
import { api } from '../utils/api';
import { Search, ChevronRight, Filter } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { motion, AnimatePresence } from 'motion/react';

const HomePage = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const cat = params.get('category');
    if (cat) {
      setSelectedCategory(cat);
      // Auto scroll to products if filtered via URL
      const productsSection = document.getElementById('products');
      if (productsSection) {
        productsSection.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location.search]);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const data = await api.get('/api/products');
        setProducts(data);
      } catch (err) {
        console.error('Failed to load products', err);
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, []);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(timer);
  }, [search]);

  const filteredProducts = useMemo(() => {
    return products
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
      .filter(p => {
        const matchSearch = p.name.toLowerCase().includes(debouncedSearch.toLowerCase()) || 
                            p.description.toLowerCase().includes(debouncedSearch.toLowerCase());
        const matchCategory = selectedCategory === 'All' || p.category === selectedCategory;
        return matchSearch && matchCategory;
      });
  }, [products, debouncedSearch, selectedCategory]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const paginatedProducts = filteredProducts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const categories = useMemo(() => {
    const list = Array.from(new Set(products.map(p => p.category)));
    return ['All', ...list];
  }, [products]);

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative h-[70vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <SafeImage 
            src="https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=1920&q=80" 
            alt="Hero Background" 
            className="w-full h-full object-cover brightness-[0.7]"
            fallback="https://images.unsplash.com/photo-1549589237-9e70b6be4da8?auto=format&fit=crop&w=1920&q=80"
          />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 text-white">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-6xl md:text-8xl font-serif font-bold mb-6 leading-tight">
              Hương vị ngọt ngào,<br />Hạnh phúc vẹn tròn.
            </h1>
            <p className="text-xl md:text-2xl text-white/80 mb-8 max-w-2xl font-light">
              Gửi gắm tình yêu vào từng ổ bánh tươi nghệ thuật mỗi ngày. Khám phá thực đơn đặc biệt của Tiệm Bánh :).
            </p>
            <div className="flex gap-4">
              <a href="#products" className="btn-primary flex items-center gap-2 !py-4 !px-8 text-lg">
                Mua ngay <ChevronRight className="w-5 h-5" />
              </a>
              <button className="btn-secondary !bg-transparent !text-white !border-white !py-4 !px-8 text-lg">
                Về chúng tôi
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Products */}
      <section id="products" className="py-24 bg-warm-bg scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
            <div>
              <h2 className="text-4xl md:text-5xl font-bold mb-4">Các loại bánh tươi</h2>
              <p className="text-gray-500 max-w-md">Lọc theo sở thích của bạn để tìm thấy hương vị hoàn hảo.</p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 flex-grow max-w-2xl">
              <div className="relative flex-grow">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input 
                  type="text" 
                  placeholder="Tìm kiếm bánh..."
                  className="input-field !pl-12"
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                />
              </div>
              <div className="relative">
                <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                <select 
                  className="input-field !pl-12 appearance-none pr-10 min-w-[180px]"
                  value={selectedCategory}
                  onChange={(e) => { setSelectedCategory(e.target.value); setCurrentPage(1); }}
                >
                  {categories.map(c => <option key={c} value={c}>{c === 'All' ? 'Tất cả' : c}</option>)}
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl aspect-[4/5] animate-pulse shadow-sm border border-black/5" />
              ))}
            </div>
          ) : (
            <>
              {paginatedProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  <AnimatePresence mode="popLayout">
                    {paginatedProducts.map(product => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300">
                  <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg">Không tìm thấy sản phẩm nào phù hợp.</p>
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-16 flex justify-center gap-2">
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setCurrentPage(i + 1);
                        window.scrollTo({ top: document.getElementById('products')?.offsetTop! - 80, behavior: 'smooth' });
                      }}
                      className={`w-12 h-12 rounded-full font-medium transition-all ${
                        currentPage === i + 1 
                        ? 'bg-olive text-white shadow-lg' 
                        : 'bg-white text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default HomePage;
