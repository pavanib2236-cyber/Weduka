import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { getAllWeddings } from '../../services/weddingService';
import { getVendorReviews } from '../../services/reviewService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

export default function VendorProfileView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [vendor, setVendor] = useState(null);
  const [services, setServices] = useState([]);
  const [weddings, setWeddings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  
  const [bookingData, setBookingData] = useState({ weddingId: '', vendorServiceId: '', requestedAt: '', message: '' });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookedDates, setBookedDates] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const vRes = await api.get(`/vendor/${id}`);
        setVendor(vRes.data);
        const sRes = await api.get(`/vendor/${id}/services`);
        setServices(sRes.data);
        if (user) {
          const wRes = await getAllWeddings();
          setWeddings(wRes.data);
        }
        try {
          const rRes = await getVendorReviews(id);
          setReviews(rRes.data);
        } catch (err) {
          console.error("Failed to load reviews", err);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, user]);

  useEffect(() => {
    const fetchBookedDates = async () => {
      if (bookingData.vendorServiceId) {
        try {
          const res = await api.get(`/booking/service/${bookingData.vendorServiceId}/booked-dates`);
          // Ensure we adjust for local timezone when parsing so it disables the correct visual day
          const dates = res.data.map(d => {
            if (Array.isArray(d)) {
              return new Date(d[0], d[1] - 1, d[2]);
            } else if (typeof d === 'string') {
              const [year, month, day] = d.split('-');
              return new Date(year, month - 1, day);
            }
            return new Date(d);
          });
          setBookedDates(dates);
        } catch (err) {
          console.error("Failed to fetch booked dates", err);
        }
      } else {
        setBookedDates([]);
      }
    };
    fetchBookedDates();
  }, [bookingData.vendorServiceId]);

  const handleBookService = async (e) => {
    e.preventDefault();
    if (!bookingData.weddingId || !bookingData.vendorServiceId || !bookingData.requestedAt) {
      toast.error("Please select a wedding, a service, and a date.");
      return;
    }
    setBookingLoading(true);
    try {
      await api.post('/booking', {
        wedding: { id: bookingData.weddingId },
        vendorService: { id: bookingData.vendorServiceId },
        requestedAt: new Date(bookingData.requestedAt).toISOString(),
        status: 'REQUESTED'
      });
      toast.success("Booking request sent successfully!");
      navigate('/customer/bookings');
    } catch (err) {
      toast.error("Failed to send booking request. Please try again.");
    } finally {
      setBookingLoading(false);
    }
  };

  const getFallbackImage = (cat) => {
    if (cat === 'Venue') return 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560787/egtewunbtaskpg6wd7gj.jpg';
    if (cat === 'Photography') return 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560749/p9qi6gqgwlthedmtmxhz.jpg';
    if (cat === 'Videography') return 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560816/hxdmbms8otykzwv10p2w.jpg';
    if (cat === 'Decoration') return 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560662/mfgxnxmtjh319qtuj6dk.png';
    if (cat === 'Lighting') return 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560802/yp0kcvdflrfukwbjw3vs.jpg';
    if (cat === 'Invitations') return 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560799/dj7betgzrfhmawez9rz7.jpg';
    return 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560761/jramvsfeeeawoorstj90.jpg';
  };

  if (loading) return <LoadingSpinner />;
  if (!vendor) return <div className="text-center py-20 text-gray-500">Vendor not found.</div>;

  const selectedService = services.find(s => s.id.toString() === bookingData.vendorServiceId);
  const headerImage = vendor.businessName?.toUpperCase().includes('MANDAPAM') ? 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560806/hrxdvutfptxwbnt2ss4s.jpg' : (selectedService?.imageUrl || vendor.portfolioUrl || vendor.imageUrl || getFallbackImage(vendor.category));

  return (
    <div className="pb-24 max-w-5xl mx-auto">
      <button onClick={() => navigate(-1)} className="mb-6 text-ethereal-subtext hover:text-ethereal-text flex items-center gap-2">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        Back
      </button>

      <div className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-ethereal-border/60 mb-8">
        <div className="h-64 md:h-96 w-full relative">
          <img src={headerImage} alt={vendor.businessName} className="w-full h-full object-cover transition-all duration-500" onError={(e) => { e.target.onerror = null; e.target.src = getFallbackImage(vendor.category); }} />
          <div className="absolute bottom-4 left-4 flex gap-2">
            <span className="px-4 py-1.5 bg-white/90 backdrop-blur-sm rounded-full text-sm font-semibold text-ethereal-text shadow">
              {vendor.category}
            </span>
            <span className="px-4 py-1.5 bg-ethereal-dark text-white rounded-full text-sm font-semibold shadow">
               {vendor.city}
            </span>
          </div>
        </div>
        <div className="p-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 border-b border-gray-100 pb-8">
            <div>
              <h1 className="text-4xl md:text-5xl font-display text-ethereal-text mb-3">{vendor.businessName}</h1>
              <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-ethereal-subtext uppercase tracking-widest">
                <span className="flex items-center gap-1.5"><svg className="w-4 h-4 text-gold-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> {vendor.yearsOfExperience || 1}+ Years Exp.</span>
                <span>•</span>
                <span className="flex items-center gap-1.5"><svg className="w-4 h-4 text-gold-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> Verified Vendor</span>
                <span>•</span>
                <span className="flex items-center gap-1 text-gold-500 font-bold"> {vendor.rating || '4.9'}</span>
              </div>
            </div>
            
            <div className="flex gap-3">
              {vendor.instagramUrl && (
                <a href={vendor.instagramUrl} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-pink-50 text-pink-600 flex items-center justify-center hover:bg-pink-100 transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
                </a>
              )}
              {vendor.facebookUrl && (
                <a href={vendor.facebookUrl} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100 transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                </a>
              )}
              {vendor.portfolioUrl && (
                <a href={vendor.portfolioUrl} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-gray-50 text-gray-600 flex items-center justify-center hover:bg-gray-100 transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>
                </a>
              )}
            </div>
          </div>
          
          <div className="grid md:grid-cols-3 gap-10">
            <div className="md:col-span-2">
              <h3 className="text-xl font-display text-ethereal-text mb-4">About the Business</h3>
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                {vendor.description || "A premier vendor ready to make your wedding day special. They bring years of expertise and a passion for creating unforgettable moments for couples."}
              </p>
            </div>
            
            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
              <h3 className="text-sm font-semibold uppercase tracking-widest text-ethereal-subtext mb-5">Contact Details</h3>
              <div className="space-y-4">
                {vendor.contactPhone && (
                  <div className="flex items-center gap-3 text-gray-700">
                    <svg className="w-5 h-5 text-gold-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                    {vendor.contactPhone}
                  </div>
                )}
                <div className="flex items-center gap-3 text-gray-700">
                  <svg className="w-5 h-5 text-gold-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                  {vendor.contactEmail || "Contact via booking"}
                </div>
                <div className="flex items-start gap-3 text-gray-700">
                  <svg className="w-5 h-5 text-gold-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  <span>{vendor.address ? `${vendor.address}, ${vendor.city}` : vendor.city}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-2xl font-display text-ethereal-text mb-6">Available Services</h2>
          {services.length === 0 ? (
            <p className="text-gray-500">This vendor hasn't added any services yet.</p>
          ) : (
            <div className="space-y-4">
              {services.map(s => (
                <div key={s.id} className="bg-white p-4 rounded-xl border border-ethereal-border flex gap-4">
                  {s.imageUrl ? (
                    <img 
                      src={s.imageUrl} 
                      className="w-20 h-20 rounded-lg object-cover cursor-pointer hover:opacity-80 transition-opacity ring-2 ring-transparent hover:ring-gold-500" 
                      alt="" 
                      onClick={() => setSelectedImage(s.imageUrl)}
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-lg bg-gray-100 flex flex-col items-center justify-center text-gray-400 text-xs border border-dashed border-gray-300 shrink-0">
                      <svg className="w-6 h-6 mb-1 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      No Image
                    </div>
                  )}
                  <div>
                    <h4 className="font-bold text-gray-800">{s.serviceName}</h4>
                    <p className="text-sm text-gray-500 my-1">{s.description}</p>
                    <p className="text-gold-600 font-bold">₹{s.price}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white p-8 rounded-2xl border border-ethereal-border shadow-sm">
          <h2 className="text-2xl font-display text-ethereal-text mb-6">Book this Vendor</h2>
          <form onSubmit={handleBookService} className="space-y-4">
            <div>
              <label className="label">Select Wedding</label>
              <select className="input-field py-2 border rounded-md" value={bookingData.weddingId} onChange={e => setBookingData({...bookingData, weddingId: e.target.value})}>
                <option value="">-- Choose Wedding --</option>
                {weddings.map(w => (
                  <option key={w.id} value={w.id}>{w.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Select Service</label>
              <select className="input-field py-2 border rounded-md" value={bookingData.vendorServiceId} onChange={e => setBookingData({...bookingData, vendorServiceId: e.target.value})}>
                <option value="">-- Choose Service --</option>
                {services.map(vs => (
                  <option key={vs.id} value={vs.id}>{vs.serviceName} - ₹{vs.price}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Event Date</label>
              <div className="w-full">
                <DatePicker 
                  selected={bookingData.requestedAt ? new Date(bookingData.requestedAt) : null} 
                  onChange={date => {
                    if (date) {
                      // Format date as YYYY-MM-DD avoiding timezone shift
                      const y = date.getFullYear();
                      const m = String(date.getMonth() + 1).padStart(2, '0');
                      const d = String(date.getDate()).padStart(2, '0');
                      setBookingData({...bookingData, requestedAt: `${y}-${m}-${d}`});
                    } else {
                      setBookingData({...bookingData, requestedAt: ''});
                    }
                  }} 
                  excludeDates={bookedDates}
                  minDate={new Date()}
                  className="input-field py-2 border rounded-md w-full"
                  placeholderText="Select an available date"
                  dateFormat="MMMM d, yyyy"
                />
              </div>
            </div>
            <div>
              <label className="label">Message to Vendor (Optional)</label>
              <textarea className="input-field py-2 border rounded-md min-h-[80px]" placeholder="Hi! I'm interested..." value={bookingData.message} onChange={e => setBookingData({...bookingData, message: e.target.value})}></textarea>
            </div>
            <button type="submit" disabled={bookingLoading} className="w-full btn-dark py-3 mt-4">
              {bookingLoading ? "Sending..." : "Request Booking"}
            </button>
          </form>
        </div>
      </div>

      {/* Location Map Section */}
      <div className="mb-12 bg-white rounded-2xl overflow-hidden shadow-sm border border-ethereal-border">
        <div className="p-8 border-b border-gray-100">
          <h2 className="text-2xl font-display text-ethereal-text">Location</h2>
          <p className="text-gray-500 mt-1">{vendor.address ? `${vendor.address}, ${vendor.city}` : vendor.city}</p>
        </div>
        <div className="h-[400px] w-full bg-gray-100">
          <iframe 
            width="100%" 
            height="100%" 
            style={{ border: 0 }} 
            loading="lazy" 
            allowFullScreen 
            referrerPolicy="no-referrer-when-downgrade" 
            src={`https://www.google.com/maps?q=${encodeURIComponent((vendor.address ? vendor.address + ', ' : '') + vendor.city)}&output=embed`}
          ></iframe>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-12 bg-white p-8 rounded-2xl border border-ethereal-border shadow-sm">
        <h2 className="text-2xl font-display text-ethereal-text mb-6">Customer Reviews</h2>
        {reviews.length === 0 ? (
          <p className="text-gray-500 italic">No reviews yet for this vendor.</p>
        ) : (
          <div className="space-y-6">
            {reviews.map(review => (
              <div key={review.id} className="border-b border-gray-100 pb-6 last:border-0 last:pb-0">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="flex text-yellow-400">
                      {[1, 2, 3, 4, 5].map(star => (
                        <span key={star} className={star <= review.rating ? "" : "text-gray-300"}></span>
                      ))}
                    </div>
                    <span className="text-sm font-semibold text-gray-800">
                      {review.rating}/5
                    </span>
                  </div>
                  <div className="text-right text-xs text-gray-500">
                    <div className="font-medium text-gray-700">{review.booking?.wedding?.customer?.fullName || 'Anonymous Customer'}</div>
                    <div className="text-[10px] uppercase tracking-wider mt-0.5">Service: {review.booking?.vendorService?.serviceName || 'General'}</div>
                  </div>
                </div>
                <p className="text-gray-700 italic border-l-2 border-gray-200 pl-3">"{review.comment}"</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Image Lightbox */}
      {selectedImage && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-fade-in" 
          onClick={() => setSelectedImage(null)}
        >
          <button 
            className="absolute top-6 right-6 p-2 text-white/70 hover:text-white bg-black/50 hover:bg-black/80 rounded-full transition-all" 
            onClick={() => setSelectedImage(null)}
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <img 
            src={selectedImage} 
            className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl ring-1 ring-white/20" 
            alt="Expanded view" 
            onClick={e => e.stopPropagation()} 
          />
        </div>
      )}
    </div>
  );
}
