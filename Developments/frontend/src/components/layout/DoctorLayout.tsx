import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Calendar, Activity, ShieldAlert, LogOut } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const DoctorLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, username } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Tổng quan', path: '/doctor/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { name: 'Lịch hẹn khám', path: '/doctor/appointments', icon: <Calendar className="w-5 h-5" /> },
    { name: 'Theo dõi chỉ số mẹ', path: '/doctor/tracking', icon: <Activity className="w-5 h-5" /> },
    { name: 'Cảnh báo AI Triage', path: '/doctor/screening', icon: <ShieldAlert className="w-5 h-5" /> },
  ];

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-50 text-slate-800">
      {/* Mobile Header */}
      <header className="md:hidden bg-white shadow-sm px-4 py-3 flex justify-between items-center sticky top-0 z-10 border-b border-slate-100">
        <h1 className="text-xl font-bold text-teal-600">CareBridge Bác sĩ</h1>
        <button 
          onClick={handleLogout}
          className="p-1 text-slate-500 hover:text-red-500 transition-colors"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex flex-col w-64 bg-white shadow-md border-r border-slate-100">
          <div className="p-6 border-b border-slate-50">
            <h1 className="text-2xl font-bold text-teal-600">CareBridge</h1>
            <p className="text-[10px] text-teal-500 font-semibold tracking-wider uppercase mt-1">Cổng thông tin Bác sĩ</p>
          </div>
          <nav className="flex-1 px-4 py-6 space-y-1.5">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  location.pathname === item.path
                    ? 'bg-teal-50 text-teal-700 font-semibold shadow-sm'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-teal-600'
                }`}
              >
                {item.icon}
                <span>{item.name}</span>
              </Link>
            ))}
          </nav>
          
          <div className="p-4 border-t border-slate-100 space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center text-teal-700 font-bold border border-teal-200 shadow-sm">
                DR
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-800 truncate">Bác sĩ CareBridge</p>
                <p className="text-xs text-teal-600 font-medium truncate">@{username || 'doctor'}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-all duration-200"
            >
              <LogOut className="w-4 h-4" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
          <div className="p-4 md:p-8 max-w-6xl mx-auto">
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
                ? 'text-teal-600 font-semibold'
                : 'text-slate-500 hover:text-teal-600'
            }`}
          >
            {item.icon}
            <span className="text-[10px] mt-1">{item.name}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
};

export default DoctorLayout;
