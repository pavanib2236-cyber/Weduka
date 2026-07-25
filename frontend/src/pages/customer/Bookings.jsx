import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { getAllBookings } from '../../services/bookingService';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { generateQuotationPDF } from '../../utils/pdfGenerator';
import { submitReview } from '../../services/reviewService';
import { Image as ImageIcon, Star } from 'lucide-react';

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [processing, setProcessing] = useState(false);
  
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewBookingId, setReviewBookingId] = useState(null);
  const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });
  const [reviewing, setReviewing] = useState(false);
  const [reviewedBookings, setReviewedBookings] = useState(new Set());

  const fetchBookings = () => {
    getAllBookings()
      .then(res => setBookings(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handlePayment = async (booking) => {
    setProcessing(true);
    try {
      const { data: orderData } = await api.post('/payment/create-order', {
        bookingId: booking.id
      });
      
      if (orderData.key.startsWith('rzp_test_dummy')) {
        // Mock the payment success for testing without real keys
        setTimeout(async () => {
          try {
            await api.post('/payment/verify', {
              razorpay_payment_id: 'mock_pay_123',
              razorpay_order_id: orderData.orderId,
              razorpay_signature: 'mock_signature',
              bookingId: booking.id
            });
            toast.success('Mock Payment successful! (Add real keys to application.properties to test the actual Razorpay overlay)');
            fetchBookings();
          } catch (err) {
            toast.error('Payment verification failed.');
          } finally {
            setProcessing(false);
          }
        }, 1000);
        return;
      }
      
      const options = {
        key: orderData.key,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Weduka',
        description: booking.vendorService.serviceName,
        order_id: orderData.orderId,
        handler: async function (response) {
          try {
            await api.post('/payment/verify', {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
              bookingId: booking.id
            });
            toast.success('Payment successful!');
            fetchBookings();
          } catch (err) {
            toast.error('Payment verification failed.');
          }
        },
        theme: {
          color: '#e11d48'
        }
      };
      
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response){
        toast.error('Payment failed: ' + response.error.description);
      });
      rzp.open();
    } catch (err) {
      console.error(err);
      toast.error('Failed to initiate payment.');
    } finally {
      setProcessing(false);
    }
  };

  const handleOpenReview = (booking) => {
    setReviewBookingId(booking.id);
    setReviewData({ rating: 5, comment: '' });
    setReviewModalOpen(true);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setReviewing(true);
    try {
      await submitReview({
        bookingId: reviewBookingId,
        rating: reviewData.rating,
        comment: reviewData.comment
      });
      toast.success('Review submitted successfully!');
      setReviewedBookings(new Set([...reviewedBookings, reviewBookingId]));
      setReviewModalOpen(false);
    } catch (err) {
      if (err.response && err.response.data) {
        toast.error(err.response.data);
      } else {
        toast.error('Failed to submit review');
      }
    } finally {
      setReviewing(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="pb-12">
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-ethereal-dark tracking-tight mb-2">My Bookings</h1>
          <p className="text-ethereal-subtext text-lg">Manage your reservations and secure your dream vendors</p>
        </div>
      </div>
      
      {bookings.length === 0 ? (
        <EmptyState title="No bookings yet" description="Find vendors and book services to see them here." icon={<Sparkles size={48} className="text-rose-200" />} action={<a href="/customer/vendors" className="btn-primary mt-4 inline-block">Find Vendors</a>} />
      ) : (
        <div className="grid gap-6">
          {bookings.map(b => (
            <div key={b.id} className="relative bg-white/70 backdrop-blur-xl border border-white/40 shadow-sm hover:shadow-xl rounded-2xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 transition-all duration-300 hover:-translate-y-1 overflow-hidden group">
              <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-gold-400 to-rose-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              
              <div className="flex items-center gap-6 w-full md:w-auto">
                {b.vendorService?.imageUrl ? (
                  <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 shadow-inner">
                    <img src={b.vendorService.imageUrl} alt={b.vendorService.serviceName} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  </div>
                ) : (
                  <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-rose-50 to-gold-50 flex items-center justify-center shrink-0 border border-rose-100">
                    <span className="text-3xl text-rose-200"><ImageIcon size={32} /></span>
                  </div>
                )}
                
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-xl font-extrabold text-ethereal-dark tracking-tight">{b.vendorService?.serviceName}</h3>
                    <StatusBadge status={b.status} />
                  </div>
                  <p className="text-ethereal-subtext font-medium flex items-center gap-2">
                    <svg className="w-4 h-4 text-gold-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                    {b.vendorService?.vendor?.businessName}
                  </p>
                  <p className="text-gray-400 text-sm mt-1 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                    {b.wedding?.title}
                  </p>
                </div>
              </div>

              <div className="text-left md:text-right w-full md:w-auto flex flex-col md:items-end border-t md:border-t-0 pt-4 md:pt-0 border-gray-100">
                <div className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-rose-600 to-gold-500">
                  ₹{b.vendorService?.price?.toLocaleString()}
                </div>
                <div className="text-xs text-gray-400 mt-1 mb-4 uppercase tracking-wider font-semibold">
                  Requested: {new Date(b.requestedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                </div>
                
                {b.status === 'ACCEPTED' && (
                  <button onClick={() => handlePayment(b)} disabled={processing} className="relative overflow-hidden px-8 py-2.5 rounded-full font-bold text-white shadow-lg bg-gradient-to-r from-gold-500 to-rose-500 hover:from-gold-400 hover:to-rose-400 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 whitespace-nowrap">
                    {processing ? 'Processing...' : 'Pay Now '}
                  </button>
                )}
                {b.status === 'PAID' && (
                  <div className="flex flex-col md:items-end gap-3 w-full md:w-auto">
                    <span className="text-green-600 bg-green-50 px-4 py-1.5 rounded-full font-bold text-xs flex items-center gap-1.5 shadow-sm border border-green-200 w-max md:ml-auto">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                      Payment Complete
                    </span>
                    <div className="flex gap-5 items-center mt-1">
                      <button onClick={() => generateQuotationPDF(b)} className="text-sm text-gray-500 hover:text-rose-600 flex items-center gap-1.5 transition-colors font-medium group">
                        <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                        Invoice
                      </button>
                      {!reviewedBookings.has(b.id) && (
                        <button onClick={() => handleOpenReview(b)} className="text-sm text-gold-600 hover:text-gold-700 font-bold flex items-center gap-1.5 transition-colors">
                           Rate Service
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      <Modal isOpen={reviewModalOpen} onClose={() => setReviewModalOpen(false)} title="Rate & Review Service">
        <form onSubmit={handleSubmitReview} className="space-y-6 pt-4">
          <div className="bg-rose-50/50 p-6 rounded-2xl border border-rose-100 text-center">
            <label className="block text-sm font-bold text-rose-900 mb-4 tracking-wider uppercase">How was your experience?</label>
            <div className="flex justify-center gap-2 text-4xl">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewData({ ...reviewData, rating: star })}
                  className={`transition-all duration-300 hover:scale-125 focus:outline-none ${star <= reviewData.rating ? "text-gold-400 drop-shadow-md" : "text-gray-200 hover:text-gold-200"}`}
                >
                  <Star size={32} className="fill-current" />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Share your thoughts</label>
            <textarea
              className="w-full bg-white border-2 border-gray-100 rounded-xl p-4 focus:ring-0 focus:border-gold-400 transition-colors resize-none shadow-sm"
              rows="4"
              value={reviewData.comment}
              onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
              placeholder="What did you love about their service?"
              required
            ></textarea>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setReviewModalOpen(false)} className="px-6 py-2.5 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-full transition-colors">Cancel</button>
            <button type="submit" disabled={reviewing} className="px-8 py-2.5 text-sm bg-gradient-to-r from-ethereal-dark to-gray-800 text-white rounded-full hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 font-bold shadow-md">
              {reviewing ? 'Submitting...' : 'Post Review'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
