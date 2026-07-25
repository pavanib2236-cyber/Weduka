import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getVendorByUserId } from '../../services/vendorService';
import { getBookingsByVendorId, updateBookingStatus } from '../../services/bookingService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import { Sparkles } from 'lucide-react';

export default function BookingRequests() {
  const { user } = useAuth();
  const [vendor, setVendor] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [user.id]);

  const fetchData = async () => {
    try {
      const vRes = await getVendorByUserId(user.id);
      setVendor(vRes.data);
      if (vRes.data) {
        const bRes = await getBookingsByVendorId(vRes.data.id);
        setBookings(bRes.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await updateBookingStatus(id, status);
      fetchData(); // refresh list
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!vendor) return <EmptyState title="Profile Required" description="Set up profile first." />

  return (
    <div className="pb-12">
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-ethereal-dark tracking-tight mb-2">Booking Requests</h1>
          <p className="text-ethereal-subtext text-lg">Review and manage your incoming event reservations</p>
        </div>
      </div>
      
      {bookings.length === 0 ? (
        <EmptyState title="No booking requests yet" description="When customers book your services, they will appear here." icon={<Sparkles size={48} className="text-rose-200" />} />
      ) : (
        <div className="grid gap-6">
          {bookings.map(b => (
            <div key={b.id} className="relative bg-white/70 backdrop-blur-xl border border-white/40 shadow-sm hover:shadow-xl rounded-2xl p-6 flex flex-col md:flex-row justify-between gap-6 transition-all duration-300 hover:-translate-y-1 overflow-hidden group">
              <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-rose-400 to-gold-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

              <div className="flex-1">
                <div className="flex items-center gap-3 mb-4">
                  <h3 className="text-2xl font-extrabold text-ethereal-dark tracking-tight">{b.vendorService?.serviceName}</h3>
                  <StatusBadge status={b.status} />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white/50 p-4 rounded-xl border border-rose-50/50">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-500 shrink-0">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wider text-rose-400 font-bold mb-1">Customer</p>
                      <p className="font-bold text-gray-800">{b.wedding?.customer?.fullName}</p>
                      <p className="text-gray-500 text-sm">{b.wedding?.customer?.email}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-gold-100 flex items-center justify-center text-gold-600 shrink-0">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wider text-gold-500 font-bold mb-1">Event</p>
                      <p className="font-bold text-gray-800">{b.wedding?.title}</p>
                      <p className="text-gray-500 text-sm">{new Date(b.wedding?.weddingDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })}</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col justify-center gap-3 min-w-[160px] border-t md:border-t-0 pt-4 md:pt-0 border-gray-100">
                <div className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-rose-600 to-gold-500 text-left md:text-right mb-2">
                  ₹{b.vendorService?.price?.toLocaleString()}
                </div>
                
                {b.status === 'REQUESTED' && (
                  <>
                    <button onClick={() => handleUpdateStatus(b.id, 'ACCEPTED')} className="bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-500 hover:to-emerald-600 text-white font-bold py-2.5 rounded-full shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 w-full">
                      Accept Request
                    </button>
                    <button onClick={() => handleUpdateStatus(b.id, 'REJECTED')} className="bg-white border-2 border-rose-100 text-rose-500 hover:bg-rose-50 hover:border-rose-200 font-bold py-2 rounded-full transition-all w-full">
                      Decline
                    </button>
                  </>
                )}
                {b.status === 'ACCEPTED' && (
                  <button onClick={() => handleUpdateStatus(b.id, 'CONFIRMED')} className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-bold py-2.5 rounded-full shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 w-full">
                    Confirm Booking
                  </button>
                )}
                {b.status === 'CONFIRMED' && (
                  <button onClick={() => handleUpdateStatus(b.id, 'COMPLETED')} className="bg-gradient-to-r from-gray-700 to-black hover:from-black hover:to-gray-900 text-white font-bold py-2.5 rounded-full shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 w-full">
                    Mark Completed
                  </button>
                )}
                {b.status === 'PAID' && (
                  <div className="text-center w-full bg-green-50 text-green-600 font-bold py-2 rounded-full border border-green-200">
                    Payment Received
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
