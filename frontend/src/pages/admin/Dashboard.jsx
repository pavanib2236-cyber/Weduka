import { useState, useEffect } from 'react';
import api from '../../services/api';
import { getAllWeddingsAdmin } from '../../services/weddingService';
import { getAllVendors } from '../../services/vendorService';
import { getAllBookings } from '../../services/bookingService';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/admin/users'),
      getAllWeddingsAdmin(),
      getAllVendors(),
      getAllBookings()
    ]).then(([uRes, wRes, vRes, bRes]) => {
      setStats({
        users: uRes.data.length,
        customersCount: uRes.data.filter(u => u.role?.name === 'CUSTOMER').length,
        vendorsCount: uRes.data.filter(u => u.role?.name === 'VENDOR').length,
        adminsCount: uRes.data.filter(u => u.role?.name === 'ADMIN').length,
        weddings: wRes.data.length,
        vendors: vRes.data.length,
        bookings: bRes.data.length
      });
    }).catch(console.error)
    .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Admin Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden shadow-lg border border-ethereal-border/50 h-64 md:h-72 group">
        <div className="absolute inset-0 bg-cover bg-center transform group-hover:scale-105 transition-transform duration-1000" style={{ backgroundImage: "url('https://res.cloudinary.com/x06un2iz/image/upload/v1784560640/fkxc56pxx5wnvl7e4drc.jpg')" }}></div>
        <div className="absolute inset-0 bg-gradient-to-r from-gray-900/90 via-gray-900/70 to-transparent"></div>
        <div className="relative h-full flex flex-col justify-center p-8 md:p-12 max-w-2xl text-white">
          <span className="px-3 py-1 bg-red-500/20 text-red-300 border border-red-500/30 rounded-full text-xs font-bold tracking-widest uppercase mb-4 inline-block w-max">Command Center</span>
          <h1 className="text-4xl md:text-5xl font-display font-bold mb-4 drop-shadow-md">Admin Dashboard</h1>
          <p className="text-gray-200 text-lg md:text-xl font-light">Monitor platform metrics, manage vendors, and oversee the entire Weduka ecosystem from one centralized hub.</p>
        </div>
      </div>

      {/* Glassmorphism Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white/70 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white/50 relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <svg className="w-16 h-16 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
          </div>
          <div className="text-sm font-semibold tracking-widest uppercase text-gray-500 mb-2">Total Users</div>
          <div className="text-4xl font-display text-gray-900 mb-4">{stats?.users}</div>
          
          {/* Metadata Breakdown */}
          <div className="flex gap-2 text-xs font-bold border-t border-gray-100 pt-3">
            <span className="text-rose-600 bg-rose-50 px-2 py-0.5 rounded-sm">{stats?.customersCount} C</span>
            <span className="text-gold-600 bg-gold-50 px-2 py-0.5 rounded-sm">{stats?.vendorsCount} V</span>
            <span className="text-purple-600 bg-purple-50 px-2 py-0.5 rounded-sm">{stats?.adminsCount} A</span>
          </div>
        </div>
        
        <div className="bg-white/70 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white/50 relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <svg className="w-16 h-16 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
          </div>
          <div className="text-sm font-semibold tracking-widest uppercase text-gray-500 mb-2">Total Weddings</div>
          <div className="text-4xl font-display text-gray-900">{stats?.weddings}</div>
        </div>
        
        <div className="bg-white/70 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white/50 relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <svg className="w-16 h-16 text-gold-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m3-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
          </div>
          <div className="text-sm font-semibold tracking-widest uppercase text-gray-500 mb-2">Total Vendors</div>
          <div className="text-4xl font-display text-gray-900">{stats?.vendors}</div>
        </div>
        
        <div className="bg-white/70 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white/50 relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <svg className="w-16 h-16 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <div className="text-sm font-semibold tracking-widest uppercase text-gray-500 mb-2">Total Bookings</div>
          <div className="text-4xl font-display text-gray-900">{stats?.bookings}</div>
        </div>
      </div>
    </div>
  );
}
