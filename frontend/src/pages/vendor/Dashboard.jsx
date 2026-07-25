import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getVendorByUserId } from '../../services/vendorService';
import { getBookingsByVendorId } from '../../services/bookingService';
import api from '../../services/api';
import { getVendorReviews } from '../../services/reviewService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { AlertCircle, Inbox, CalendarCheck, Wallet, Star } from 'lucide-react';

export default function VendorDashboard() {
  const { user } = useAuth();
  const [vendor, setVendor] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const vRes = await getVendorByUserId(user.id);
        setVendor(vRes.data);
        if (vRes.data) {
          const bRes = await getBookingsByVendorId(vRes.data.id);
          setBookings(bRes.data);
          
          try {
            const rRes = await getVendorReviews(vRes.data.id);
            setReviews(rRes.data);
          } catch (e) {
            console.error("Failed to fetch reviews", e);
          }
        }
        try {
          const notifRes = await api.get('/notification/my-notifications');
          setNotifications(notifRes.data.slice(0, 5));
        } catch (e) {
          console.error("Failed to fetch notifications", e);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.id]);

  if (loading) return <LoadingSpinner />;

  const pendingRequests = bookings.filter(b => b.status === 'REQUESTED').length;
  const confirmedBookings = bookings.filter(b => b.status === 'CONFIRMED' || b.status === 'ACCEPTED').length;
  const revenue = bookings.filter(b => b.status === 'COMPLETED').reduce((sum, b) => sum + (b.vendorService?.price || 0), 0);

  const getBannerImage = () => {
    if (!vendor) return '/vendor_dash_banner.jpg';
    switch (vendor.category) {
      case 'Photography': return 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560811/hzv2seriazdj5fxqg8vw.jpg';
      case 'Videography': return 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560816/hxdmbms8otykzwv10p2w.jpg';
      case 'Catering': return 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560792/jlbnzf3d0pznor6n6gtp.jpg';
      case 'Decoration': return 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560794/fnmyu3wxgxfqbsfeocbq.jpg';
      case 'Lighting': return 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560802/yp0kcvdflrfukwbjw3vs.jpg';
      case 'DJ & Entertainment': return 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560797/zhghrd9ktjhlzaehezas.jpg';
      case 'Makeup': return 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560803/me4pk1ndt6rpedcl8edc.jpg';
      case 'Invitations': return 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560799/dj7betgzrfhmawez9rz7.jpg';
      default: return '/vendor_dash_banner.jpg';
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Professional Hero Banner */}
      <div className="relative rounded-2xl overflow-hidden shadow-lg border border-ethereal-border/50 h-64 md:h-72 group">
        <div className="absolute inset-0 bg-cover bg-center transform group-hover:scale-105 transition-transform duration-1000" style={{ backgroundImage: `url('${getBannerImage()}')` }}></div>
        <div className="absolute inset-0 bg-gradient-to-r from-gray-900/90 via-gray-900/60 to-transparent"></div>
        <div className="relative h-full flex flex-col justify-center p-8 md:p-12 max-w-2xl text-white">
          <span className="px-3 py-1 bg-gold-500/20 text-gold-300 border border-gold-500/30 rounded-full text-xs font-bold tracking-widest uppercase mb-4 inline-block w-max">Vendor Portal</span>
          <h1 className="text-4xl md:text-5xl font-display drop-shadow-md mb-2">
            Welcome back, <span className="text-gold-400">{vendor?.businessName || user.fullName}</span>
          </h1>
          <p className="text-gray-300 font-light max-w-md">
            Manage your bookings, review your revenue, and help create unforgettable experiences.
          </p>
        </div>
      </div>

      {!vendor ? (
        <div className="bg-yellow-50 border-l-4 border-gold-500 p-6 rounded-r-xl shadow-sm flex items-start gap-4">
          <div className="text-gold-500 text-3xl"><AlertCircle size={32} /></div>
          <div>
            <h3 className="text-lg font-semibold text-yellow-800 mb-1">Complete Your Profile</h3>
            <p className="text-sm text-yellow-700 mb-3">
              You haven't set up your vendor profile yet. You need a profile to list services and receive bookings.
            </p>
            <a href="/vendor/profile" className="inline-block bg-gold-500 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-gold-600 transition-colors shadow-sm">
              Setup Profile Now
            </a>
          </div>
        </div>
      ) : (
        <>
          {/* Elite Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10 -mt-12 px-4 md:px-0">
            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 hover:border-gold-200 transition-colors group">
              <div className="flex justify-between items-start mb-4">
                <div className="text-sm font-bold text-gray-400 uppercase tracking-widest">Pending Requests</div>
                <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center text-orange-500 group-hover:scale-110 transition-transform">
                  <Inbox size={20} />
                </div>
              </div>
              <div className="flex items-end gap-3">
                <div className="text-4xl font-display font-bold text-gray-800">{pendingRequests}</div>
                {pendingRequests > 0 && <div className="text-xs text-orange-500 font-medium mb-1 animate-pulse">Action required</div>}
              </div>
            </div>
            
            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 hover:border-green-200 transition-colors group">
              <div className="flex justify-between items-start mb-4">
                <div className="text-sm font-bold text-gray-400 uppercase tracking-widest">Confirmed Events</div>
                <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-500 group-hover:scale-110 transition-transform">
                  <CalendarCheck size={20} />
                </div>
              </div>
              <div className="text-4xl font-display font-bold text-gray-800">{confirmedBookings}</div>
            </div>
            
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-6 shadow-lg border border-gray-700 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gold-500/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
              <div className="flex justify-between items-start mb-4 relative z-10">
                <div className="text-sm font-bold text-gray-400 uppercase tracking-widest">Total Revenue</div>
                <div className="w-10 h-10 rounded-full bg-gold-500/20 border border-gold-500/30 flex items-center justify-center text-gold-400 group-hover:scale-110 transition-transform">
                  <Wallet size={20} />
                </div>
              </div>
              <div className="text-4xl font-display font-bold text-white relative z-10">₹{revenue}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
            {/* Elegant Requests Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-display text-gray-800 flex items-center gap-2">
                  Recent Inquiries
                  {pendingRequests > 0 && <span className="bg-rose-100 text-rose-600 text-xs px-2 py-0.5 rounded-full font-bold">{pendingRequests} New</span>}
                </h2>
                <a href="/vendor/requests" className="text-sm text-gold-600 font-medium hover:text-gold-700 transition-colors">Manage All &rarr;</a>
              </div>
              
              {pendingRequests === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 px-4 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
                  <div className="text-4xl mb-3 opacity-50"><Inbox size={48} /></div>
                  <p className="text-gray-500 text-sm font-medium">Inbox is clear!</p>
                  <p className="text-gray-400 text-xs mt-1 text-center">New booking inquiries will appear here.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookings.filter(b => b.status === 'REQUESTED').slice(0, 4).map(b => (
                    <div key={b.id} className="relative overflow-hidden p-5 border border-gray-100 rounded-xl hover:border-gold-200 hover:shadow-md transition-all group cursor-pointer bg-white">
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gold-400"></div>
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-bold text-gray-800 mb-1">{b.vendorService?.serviceName}</h3>
                          <p className="text-sm text-gray-500 flex items-center gap-2">
                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                            {b.wedding?.title}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="inline-block bg-orange-100 text-orange-700 text-[10px] uppercase tracking-widest px-2 py-1 rounded-sm font-bold mb-2">Needs Action</span>
                          <p className="text-sm font-bold text-gray-800">₹{b.vendorService?.price}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Elegant Notifications Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
              <h2 className="text-2xl font-display text-gray-800 mb-6">Activity Log</h2>
              {notifications.length === 0 ? (
                <div className="text-center p-8 bg-gray-50 rounded-xl text-gray-400 text-sm italic">
                  No recent activity to show.
                </div>
              ) : (
                <div className="space-y-0">
                  {notifications.map((n, i) => (
                    <div key={n.id} className="relative pl-6 py-4 border-b border-gray-50 last:border-0 group">
                      <div className={`absolute left-0 top-[26px] w-2 h-2 rounded-full transform -translate-y-1/2 transition-all ${!n.read ? 'bg-gold-500 scale-125' : 'bg-gray-300 group-hover:bg-gray-400'}`}></div>
                      <p className={`text-sm ${!n.read ? 'text-gray-900 font-semibold' : 'text-gray-600'}`}>{n.message}</p>
                      <p className="text-[11px] text-gray-400 mt-1 uppercase tracking-wider">{new Date(n.createdAt).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Reviews Section */}
          <div className="mt-8 bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-display text-gray-800 flex items-center gap-2">
                Recent Reviews
              </h2>
              <div className="flex items-center gap-2 bg-yellow-50 text-yellow-700 px-3 py-1 rounded-full text-sm font-bold">
                <Star size={16} className="text-yellow-500 fill-current" /> 
                {vendor.rating ? vendor.rating.toFixed(1) : "0.0"} Rating
              </div>
            </div>
            {reviews.length === 0 ? (
              <p className="text-gray-500 italic text-center p-8 bg-gray-50 rounded-xl">No reviews received yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {reviews.slice(0, 4).map(review => (
                  <div key={review.id} className="p-6 border border-gray-100 rounded-xl hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="flex text-yellow-400">
                          {[1, 2, 3, 4, 5].map(star => (
                            <Star key={star} size={16} className={star <= review.rating ? "fill-current" : "text-gray-300"} />
                          ))}
                        </div>
                        <span className="text-sm font-semibold text-gray-800">{review.rating}/5</span>
                      </div>
                    </div>
                    <p className="text-gray-700 italic border-l-2 border-gray-200 pl-3 mb-3">"{review.comment}"</p>
                    <div className="pt-3 border-t border-gray-50 flex justify-between items-end">
                      <div>
                        <div className="text-[10px] text-gray-400 uppercase tracking-widest mb-0.5">Reviewed By</div>
                        <div className="text-sm font-semibold text-gray-700">{review.booking?.wedding?.customer?.fullName || 'Anonymous'}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] text-gray-400 uppercase tracking-widest mb-0.5">Service</div>
                        <div className="text-xs font-medium text-ethereal-dark">{review.booking?.vendorService?.serviceName || 'General'}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
