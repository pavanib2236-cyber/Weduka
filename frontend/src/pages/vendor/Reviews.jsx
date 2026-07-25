import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getVendorByUserId } from '../../services/vendorService';
import { getVendorReviews } from '../../services/reviewService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { Sparkles } from 'lucide-react';

export default function Reviews() {
  const { user } = useAuth();
  const [vendor, setVendor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const vRes = await getVendorByUserId(user.id);
        setVendor(vRes.data);
        if (vRes.data) {
          try {
            const rRes = await getVendorReviews(vRes.data.id);
            setReviews(rRes.data);
          } catch (e) {
            console.error("Failed to load reviews", e);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, [user.id]);

  if (loading) return <LoadingSpinner />;
  if (!vendor) return <EmptyState title="Profile Required" description="Set up profile first." />

  const averageRating = reviews.length ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1) : 0;

  return (
    <div>
      <h1 className="page-title mb-2">Customer Reviews</h1>
      <p className="text-gray-500 mb-6">See what couples are saying about your services.</p>

      {reviews.length > 0 && (
        <div className="mb-10 flex items-center gap-6 bg-white p-8 rounded-2xl border border-ethereal-border shadow-sm w-fit">
          <div className="text-6xl font-display font-bold text-ethereal-text">{averageRating}</div>
          <div>
            <div className="flex text-yellow-400 text-2xl mb-1">
              {[1, 2, 3, 4, 5].map(star => (
                <span key={star} className={star <= Math.round(averageRating) ? "drop-shadow-sm" : "text-gray-200"}></span>
              ))}
            </div>
            <p className="text-sm text-ethereal-subtext font-medium uppercase tracking-widest">Based on {reviews.length} reviews</p>
          </div>
        </div>
      )}

      {reviews.length === 0 ? (
        <EmptyState title="No reviews yet" description="Complete bookings to get reviews from couples." icon={<Sparkles size={48} className="text-rose-200" />} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {reviews.map(r => (
            <div key={r.id} className="bg-white p-8 rounded-2xl border border-ethereal-border shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-5 text-8xl font-serif leading-none transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform duration-500">
                "
              </div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <div className="flex text-yellow-400 text-lg">
                      {[1, 2, 3, 4, 5].map(star => (
                        <span key={star} className={star <= r.rating ? "drop-shadow-sm" : "text-gray-200"}></span>
                      ))}
                    </div>
                    <span className="text-sm font-bold text-gray-800 bg-gray-50 px-2 py-0.5 rounded-md">{r.rating}.0</span>
                  </div>
                </div>
                <p className="text-gray-700 text-lg italic leading-relaxed mb-8">"{r.comment}"</p>
                <div className="pt-6 border-t border-gray-100 flex justify-between items-end">
                  <div>
                    <div className="text-[10px] text-gray-400 uppercase tracking-widest mb-1 font-semibold">Reviewed By</div>
                    <div className="text-base font-bold text-ethereal-text">{r.booking?.wedding?.customer?.fullName || 'Anonymous'}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-gray-400 uppercase tracking-widest mb-1 font-semibold">Service</div>
                    <div className="text-sm font-medium text-ethereal-dark">{r.booking?.vendorService?.serviceName || 'General'}</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
