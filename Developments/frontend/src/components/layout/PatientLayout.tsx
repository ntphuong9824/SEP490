import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Activity, Calendar, FileText, Sparkles, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const PatientLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, username } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Tổng quan', path: '/dashboard', icon: <Home className="w-5 h-5" /> },
    { name: 'Khảo sát AI', path: '/screening/wizard', icon: <Sparkles className="w-5 h-5" /> },
    { name: 'Đặt lịch khám', path: '/booking', icon: <Calendar className="w-5 h-5" /> },
    { name: 'Chỉ số', path: '/tracking', icon: <Activity className="w-5 h-5" /> },
    { name: 'Hành trình', path: '/baby-care', icon: <FileText className="w-5 h-5" /> },
  ];

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-gray-50">
      {/* Mobile Header */}
      <header className="md:hidden bg-white shadow-sm px-4 py-3 flex justify-between items-center sticky top-0 z-10">
        <Link to="/" className="text-xl font-bold text-pink-600 hover:opacity-85 transition-opacity">
          CareBridge
        </Link>
        <button 
          onClick={handleLogout} 
          className="flex items-center space-x-1 text-sm font-medium text-gray-500 hover:text-red-500 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Đăng xuất</span>
        </button>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex flex-col w-64 bg-white shadow-md">
          <div className="p-6">
            <Link to="/" className="text-2xl font-bold text-pink-600 hover:opacity-85 transition-opacity">
              CareBridge
            </Link>
          </div>
          <nav className="flex-1 px-4 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  location.pathname === item.path
                    ? 'bg-pink-50 text-pink-600 font-medium'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-pink-500'
                }`}
              >
                {item.icon}
                <span>{item.name}</span>
              </Link>
            ))}
          </nav>
          <div className="p-4 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center text-pink-600 font-bold">
                  M
                </div>
                <div>
                  <p className="text-sm font-medium">{username || "Mẹ bầu"}</p>
                  <p className="text-xs text-gray-500">Thai kỳ tuần 20</p>
                </div>
              </div>
              <button 
                onClick={handleLogout} 
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                title="Đăng xuất"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
          <div className="p-4 md:p-8 max-w-5xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white shadow-[0_-2px_10px_rgba(0,0,0,0.05)] border-t flex justify-around px-2 py-2 z-20">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex flex-col items-center p-2 rounded-lg ${
              location.pathname === item.path
                ? 'text-pink-600'
                : 'text-gray-500 hover:text-pink-500'
            }`}
          >
            {item.icon}
            <span className="text-[10px] mt-1 font-medium">{item.name}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
};

export default PatientLayout;
