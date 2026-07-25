import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  HeartHandshake,
  CalendarDays,
  Users,
  CheckSquare,
  Wallet,
  Search,
  Heart,
  Settings,
  Store,
  ClipboardList,
  Inbox,
  Star,
  UsersRound,
  LogOut
} from 'lucide-react';

export default function Sidebar({ isOpen, closeSidebar }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getLinks = () => {
    switch (user.role) {
      case 'CUSTOMER':
        return [
          { to: '/customer/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
          { to: '/customer/weddings', label: 'My Weddings', icon: <HeartHandshake size={18} /> },
          { to: '/customer/bookings', label: 'Bookings', icon: <CalendarDays size={18} /> },
          { to: '/customer/guests', label: 'Guests', icon: <Users size={18} /> },
          { to: '/customer/checklist', label: 'Checklist', icon: <CheckSquare size={18} /> },
          { to: '/customer/budget', label: 'Budget', icon: <Wallet size={18} /> },
          { to: '/customer/vendors', label: 'Find Vendors', icon: <Search size={18} /> },
          { to: '/customer/wishlist', label: 'Wishlist', icon: <Heart size={18} /> },
          { to: '/customer/settings', label: 'Settings', icon: <Settings size={18} /> },
        ];
      case 'VENDOR':
        return [
          { to: '/vendor/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
          { to: '/vendor/services', label: 'My Services', icon: <ClipboardList size={18} /> },
          { to: '/vendor/requests', label: 'Booking Requests', icon: <Inbox size={18} /> },
          { to: '/vendor/reviews', label: 'Reviews', icon: <Star size={18} /> },
          { to: '/vendor/settings', label: 'Settings', icon: <Settings size={18} /> },
        ];
      case 'ADMIN':
        return [
          { to: '/admin/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
          { to: '/admin/users', label: 'Manage Users', icon: <UsersRound size={18} /> },
          { to: '/admin/settings', label: 'Settings', icon: <Settings size={18} /> },
        ];
      default:
        return [];
    }
  };

  const links = getLinks();

  return (
    <>
      {isOpen && (
        <div 
          className="md:hidden fixed inset-0 z-40 bg-gray-900/40 backdrop-blur-sm transition-opacity"
          onClick={closeSidebar}
        />
      )}
      <aside className={`
        fixed md:relative top-20 md:top-0 h-[calc(100vh-5rem)] md:h-full
        bg-[#BD4F66]/90 md:bg-[#BD4F66]/95 backdrop-blur-lg border-r border-[#BD4F66]/30 
        shadow-xl md:shadow-sm z-50 flex flex-col
        transition-all duration-300 ease-in-out shrink-0
        ${isOpen ? 'translate-x-0 w-64' : '-translate-x-full w-0 overflow-hidden'}
      `}>
        <div className="p-6 flex flex-col gap-1 w-64 flex-1 overflow-y-auto">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-4 px-4 py-3 rounded-none font-bold transition-all duration-300 border-l-4 ${
                  isActive
                    ? 'bg-ethereal-bg border-gold-500 text-ethereal-dark shadow-sm'
                    : 'border-transparent text-white/90 hover:bg-white/20 hover:text-white'
                }`
              }
            >
              {link.icon}
              <span className="text-xs uppercase tracking-widest">{link.label}</span>
            </NavLink>
          ))}
          <button
            onClick={handleLogout}
            className="flex items-center gap-4 px-4 py-3 rounded-none font-bold transition-all duration-300 border-l-4 border-transparent text-white/90 hover:bg-white/20 hover:text-white text-left w-full mt-auto"
          >
            <LogOut size={18} />
            <span className="text-xs uppercase tracking-widest">Logout</span>
          </button>
        </div>
        
        {/* User Profile */}
        <div className="p-6 border-t border-[#BD4F66]/30 w-64 shrink-0 bg-black/10 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-white font-bold mb-1 truncate max-w-[150px]">
              {user.fullName}
            </p>
            <p className="text-[10px] tracking-widest uppercase text-white/80">
              {user.role}
            </p>
          </div>
          {user.role === 'VENDOR' && (
            <button onClick={() => navigate('/vendor/profile')} className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white/90 hover:text-white transition-colors" title="Vendor Profile">
              <Store size={16} />
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
