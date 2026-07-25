import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getAllWeddings } from '../../services/weddingService';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { HeartHandshake, CheckSquare, CalendarDays, CalendarX, BellOff } from 'lucide-react';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [weddings, setWeddings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await getAllWeddings();
      setWeddings(res.data);
      try {
        const notifRes = await api.get('/notification/my-notifications');
        setNotifications(notifRes.data.slice(0, 5)); // Just top 5 for dashboard
      } catch (e) {
        console.error("Failed to fetch notifications", e);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Banner Section */}
      <div className="relative rounded-2xl overflow-hidden shadow-lg border border-ethereal-border/50 h-64 md:h-80 group">
        <div className="absolute inset-0 bg-cover bg-center transform group-hover:scale-105 transition-transform duration-1000" style={{ backgroundImage: "url('/customer_dash_banner.jpg')" }}></div>
        <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/70 to-transparent"></div>
        <div className="relative h-full flex flex-col justify-center p-8 md:p-12 max-w-2xl">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-display text-gray-800 drop-shadow-sm mb-4">
            Welcome back, <span className="text-rose-600 italic">{user?.fullName?.split(' ')[0]}!</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-700 font-light">
            Your beautiful wedding journey continues here. Let's make magic happen today.
          </p>
        </div>
      </div>

      {/* Stats Grid - Glassmorphism */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10 -mt-12 px-4 md:px-0">
        <div className="bg-white/80 backdrop-blur-md border border-white/50 rounded-xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all transform hover:-translate-y-1">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 text-xl">
              <HeartHandshake size={24} />
            </div>
            <div>
              <div className="text-sm font-medium text-gray-500 uppercase tracking-widest">My Weddings</div>
              <div className="text-3xl font-display font-bold text-gray-900">{weddings.length}</div>
            </div>
          </div>
        </div>
        
        <div className="bg-white/80 backdrop-blur-md border border-white/50 rounded-xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all transform hover:-translate-y-1">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-gold-100 flex items-center justify-center text-gold-600 text-xl">
              <CheckSquare size={24} />
            </div>
            <div>
              <div className="text-sm font-medium text-gray-500 uppercase tracking-widest">Tasks</div>
              <div className="text-3xl font-display font-bold text-gray-900">12</div>
              <div className="text-xs text-gold-600 font-medium">3 due this week</div>
            </div>
          </div>
        </div>
        
        <div className="bg-white/80 backdrop-blur-md border border-white/50 rounded-xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all transform hover:-translate-y-1">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xl">
              <CalendarDays size={24} />
            </div>
            <div>
              <div className="text-sm font-medium text-gray-500 uppercase tracking-widest">Bookings</div>
              <div className="text-3xl font-display font-bold text-gray-900">4</div>
              <div className="text-xs text-blue-600 font-medium">2 pending</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
        {/* Your Events Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-ethereal-border/60 p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-display text-gray-800">Your Events</h2>
            <a href="/customer/weddings" className="text-sm text-rose-600 font-medium hover:text-rose-700 transition-colors flex items-center gap-1">
              View All <span>&rarr;</span>
            </a>
          </div>
          
          {weddings.length === 0 ? (
            <div className="text-center p-10 bg-rose-50/30 rounded-xl border border-rose-100/50">
              <div className="flex justify-center mb-4 text-rose-300"><CalendarX size={48} /></div>
              <h3 className="text-lg font-medium text-gray-800 mb-2">No weddings planned yet</h3>
              <p className="text-gray-500 text-sm mb-6">Start planning your dream day right now.</p>
              <a href="/customer/weddings" className="btn-primary inline-block px-8 rounded-full">Plan a Wedding</a>
            </div>
          ) : (
            <div className="space-y-4">
              {weddings.map(w => (
                <div key={w.id} className="group flex items-center gap-5 p-4 rounded-xl border border-transparent hover:border-rose-100 hover:bg-rose-50/20 hover:shadow-sm transition-all cursor-pointer">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-rose-200 to-rose-300 flex items-center justify-center text-rose-800 font-display text-xl flex-shrink-0 shadow-inner">
                    {w.title.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-800 truncate group-hover:text-rose-700 transition-colors">{w.title}</h3>
                    <p className="text-sm text-gray-500 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-rose-400"></span>
                      {new Date(w.weddingDate).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Budget</p>
                    <span className="text-rose-600 font-bold bg-rose-50 px-3 py-1 rounded-full text-sm shadow-sm">₹{w.totalBudget}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Recent Notifications Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-ethereal-border/60 p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-display text-gray-800">Updates</h2>
            <div className="w-8 h-8 rounded-full bg-gold-50 flex items-center justify-center text-gold-500">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
            </div>
          </div>
          
          {notifications.length === 0 ? (
            <div className="text-center p-10 bg-gray-50/50 rounded-xl">
              <div className="flex justify-center mb-3 text-gray-300"><BellOff size={40} /></div>
              <h3 className="text-gray-500 text-sm">You're all caught up! No new notifications.</h3>
            </div>
          ) : (
            <div className="space-y-4">
              {notifications.map((n, i) => (
                <div key={n.id} className="relative group">
                  {i !== notifications.length - 1 && <div className="absolute left-[19px] top-10 bottom-[-20px] w-px bg-gray-100 group-hover:bg-gold-200 transition-colors"></div>}
                  <div className="flex gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm z-10 ${!n.read ? 'bg-gold-100 text-gold-600' : 'bg-gray-100 text-gray-400'}`}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                    <div className={`flex-1 p-4 rounded-xl border transition-all ${!n.read ? 'bg-white border-gold-200 shadow-sm' : 'bg-transparent border-transparent hover:bg-gray-50'}`}>
                      <p className={`text-sm ${!n.read ? 'text-gray-900 font-medium' : 'text-gray-600'}`}>{n.message}</p>
                      <p className="text-xs text-gray-400 mt-2 font-medium tracking-wide">{new Date(n.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
