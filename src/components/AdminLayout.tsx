import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, ShoppingBag, ClipboardList, LogOut, Home, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const navItems = [
    { label: 'Thống kê', icon: LayoutDashboard, path: '/admin' },
    { label: 'Sản phẩm', icon: ShoppingBag, path: '/admin/products' },
    { label: 'Đơn hàng', icon: ClipboardList, path: '/admin/orders' },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-200 text-slate-600 fixed h-full z-10 hidden md:block">
        <div className="p-8">
          <Link to="/" className="text-2xl font-serif font-bold tracking-tight block mb-12 text-olive">
            Tiệm Bánh <span className="text-accent-blue font-sans font-light">:)</span>
          </Link>

          <nav className="space-y-2">
            {navItems.map(item => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  location.pathname === item.path 
                  ? 'bg-olive text-white font-bold shadow-lg shadow-olive/20' 
                  : 'text-slate-500 hover:text-olive hover:bg-slate-100'
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-8 border-t border-slate-100">
          <Link to="/" className="flex items-center gap-3 text-slate-500 hover:text-olive mb-6 transition-colors">
            <Home className="w-5 h-5" />
            Về trang chủ
          </Link>
          <button 
            onClick={() => { logout(); navigate('/'); }}
            className="flex items-center gap-3 text-red-500 hover:text-red-600 transition-colors w-full"
          >
            <LogOut className="w-5 h-5" />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow md:ml-64 min-h-screen">
        <header className="bg-white border-b h-20 flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span>Admin</span>
            <ChevronRight className="w-4 h-4" />
            <span className="font-bold text-slate-900">
              {navItems.find(i => i.path === location.pathname)?.label || 'Bảng điều khiển'}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-slate-900">{user?.name || 'Quản trị viên'}</p>
              <p className="text-xs text-slate-400">{user?.email || 'admin@gmail.com'}</p>
            </div>
            <div className="w-10 h-10 bg-olive rounded-full flex items-center justify-center text-white font-bold">
              {user?.name?.[0] || 'A'}
            </div>
          </div>
        </header>

        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
