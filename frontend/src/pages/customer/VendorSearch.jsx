import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllVendors, searchByCategoryAndCity } from '../../services/vendorService';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { getAllWeddings } from '../../services/weddingService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Star } from 'lucide-react';

export default function VendorSearch() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState({ category: '', city: '' });
  const [addingToWishlist, setAddingToWishlist] = useState(null);
  const [selectedVendor, setSelectedVendor] = useState(null); // For booking modal
  const [weddings, setWeddings] = useState([]);
  const [vendorServices, setVendorServices] = useState([]);
  const [bookingData, setBookingData] = useState({ weddingId: '', vendorServiceId: '', requestedAt: '', message: '' });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [filters, setFilters] = useState({ price: '', rating: '' });
  const [activeDropdown, setActiveDropdown] = useState('');

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendorsWithServices = async (vendorsData) => {
    return await Promise.all(vendorsData.map(async (v) => {
      const stablePrice = Math.floor(Math.random() * 5000 + 3000);
      const stableRating = parseFloat((Math.random() * (5.0 - 4.0) + 4.0).toFixed(1));
      try {
        const sRes = await api.get(`/vendor/${v.id}/services`);
        return { ...v, services: sRes.data, displayPrice: stablePrice, displayRating: stableRating };
      } catch (e) {
        return { ...v, services: [], displayPrice: stablePrice, displayRating: stableRating };
      }
    }));
  };

  const fetchVendors = async () => {
    try {
      const res = await getAllVendors();
      const enrichedVendors = await fetchVendorsWithServices(res.data);
      setVendors(enrichedVendors);
      if (user) {
        const wedRes = await getAllWeddings();
        setWeddings(wedRes.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openBookingModal = async (vendor, index) => {
    setSelectedVendor({...vendor, fallbackIndex: index});
    try {
      const res = await api.get(`/vendor/${vendor.id}/services`);
      setVendorServices(res.data);
    } catch (err) {
      console.error('Failed to fetch services');
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await searchByCategoryAndCity(search.category, search.city);
      const enrichedVendors = await fetchVendorsWithServices(res.data);
      setVendors(enrichedVendors);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addToWishlist = async (vendorId) => {
    setAddingToWishlist(vendorId);
    try {
      await api.post('/wishlist', {
        customer: { id: user.id },
        vendor: { id: vendorId }
      });
      toast.success('Added to wishlist!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Already in wishlist');
    } finally {
      setAddingToWishlist(null);
    }
  };

  const handleBookVenue = async () => {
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
      toast.success("Booking request sent successfully! The vendor will review it shortly.");
      setSelectedVendor(null);
      setBookingData({ weddingId: '', vendorServiceId: '', requestedAt: '', message: '' });
    } catch (err) {
      toast.error("Failed to send booking request. Please try again.");
    } finally {
      setBookingLoading(false);
    }
  }

  const getFallbackImage = (cat, index = 0) => {
    if (cat === 'Venue') return '/wedding-bg.jpg';
    if (cat === 'Photography') return 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560811/hzv2seriazdj5fxqg8vw.jpg';
    if (cat === 'Videography') return 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560816/hxdmbms8otykzwv10p2w.jpg';
    if (cat === 'Decoration') return 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560794/fnmyu3wxgxfqbsfeocbq.jpg';
    if (cat === 'Catering') return 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560792/jlbnzf3d0pznor6n6gtp.jpg';
    if (cat === 'Lighting') return 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560802/yp0kcvdflrfukwbjw3vs.jpg';
    if (cat === 'DJ & Entertainment') return 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560797/zhghrd9ktjhlzaehezas.jpg';
    if (cat === 'Makeup') return 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560803/me4pk1ndt6rpedcl8edc.jpg';
    if (cat === 'Invitations') return 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560799/dj7betgzrfhmawez9rz7.jpg';
    return '/wedding-bg.jpg';
  };

  return (
    <div className="pb-24 max-w-4xl mx-auto">
      {/* Search & Filters */}
      <div className="mb-8">
        <form onSubmit={handleSearch} className="relative mb-4">
          <svg className="w-5 h-5 absolute left-4 top-3.5 text-ethereal-subtext" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input 
            type="text" 
            placeholder="Search venues, photographers, florists..." 
            className="w-full pl-12 pr-4 py-3 bg-white border border-ethereal-border rounded-full text-sm focus:outline-none focus:border-ethereal-dark transition-colors shadow-sm"
            value={search.category} 
            onChange={e => setSearch({...search, category: e.target.value})}
          />
        </form>

        <div className="flex flex-wrap gap-3">

          <div className="relative">
            <button 
              onClick={() => setActiveDropdown(activeDropdown === 'price' ? '' : 'price')}
              className={`px-4 py-2 border rounded-full text-xs shadow-sm flex items-center gap-1 transition-colors ${
                filters.price ? 'bg-ethereal-dark text-white border-ethereal-dark' : 'bg-white border-ethereal-border text-ethereal-text hover:bg-gray-50'
              }`}
            >
              {filters.price || 'Price'}
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
            </button>
            {activeDropdown === 'price' && (
              <div className="absolute top-full mt-2 left-0 w-48 bg-white border border-ethereal-border rounded-xl shadow-lg overflow-hidden z-20">
                <div className="p-2 flex flex-col">
                  {['Any', 'Under ₹4000', '₹4000 - ₹6000', 'Over ₹6000'].map(opt => (
                    <button 
                      key={opt}
                      onClick={() => { setFilters({ ...filters, price: opt === 'Any' ? '' : opt }); setActiveDropdown(''); }}
                      className="text-left px-4 py-2 text-sm text-ethereal-text hover:bg-ethereal-bg rounded-lg"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button 
              onClick={() => setActiveDropdown(activeDropdown === 'rating' ? '' : 'rating')}
              className={`px-4 py-2 border rounded-full text-xs shadow-sm flex items-center gap-1 transition-colors ${
                filters.rating ? 'bg-ethereal-dark text-white border-ethereal-dark' : 'bg-white border-ethereal-border text-ethereal-text hover:bg-gray-50'
              }`}
            >
              {filters.rating ? `${filters.rating} & up` : 'Rating'}
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
            </button>
            {activeDropdown === 'rating' && (
              <div className="absolute top-full mt-2 left-0 w-40 bg-white border border-ethereal-border rounded-xl shadow-lg overflow-hidden z-20">
                <div className="p-2 flex flex-col">
                  {['Any', '4.8', '4.5', '4.0'].map(opt => (
                    <button 
                      key={opt}
                      onClick={() => { setFilters({ ...filters, rating: opt === 'Any' ? '' : opt }); setActiveDropdown(''); }}
                      className="text-left px-4 py-2 text-sm text-ethereal-text hover:bg-ethereal-bg rounded-lg"
                    >
                      {opt === 'Any' ? 'Any Rating' : `${opt} & up`}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>


        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2 mt-4">
          {['All', 'Photography', 'Videography', 'Catering', 'Venue', 'Decoration', 'Lighting', 'DJ & Entertainment', 'Makeup', 'Invitations'].map(cat => (
            <button 
              key={cat}
              onClick={() => {
                const newCategory = cat === 'All' ? '' : cat;
                setSearch({ ...search, category: newCategory });
                setLoading(true);
                searchByCategoryAndCity(newCategory, search.city)
                  .then(async (res) => {
                    const enriched = await fetchVendorsWithServices(res.data);
                    setVendors(enriched);
                  })
                  .catch(err => console.error(err))
                  .finally(() => setLoading(false));
              }}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                (search.category === cat) || (cat === 'All' && !search.category)
                  ? 'bg-ethereal-dark text-white' 
                  : 'bg-white border border-ethereal-border text-ethereal-subtext hover:bg-gray-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vendors.filter(v => {
            if (filters.price) {
              if (filters.price === 'Under ₹4000' && v.displayPrice >= 4000) return false;
              if (filters.price === '₹4000 - ₹6000' && (v.displayPrice < 4000 || v.displayPrice > 6000)) return false;
              if (filters.price === 'Over ₹6000' && v.displayPrice <= 6000) return false;
            }
            if (filters.rating) {
              if (v.displayRating < parseFloat(filters.rating)) return false;
            }
            return true;
          }).map((v, index) => (
            <div key={v.id} className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-ethereal-border/60 transition-transform duration-300 hover:shadow-md group cursor-pointer flex flex-col" onClick={() => navigate('/customer/vendor/' + v.id)}>
              <div className="relative h-60 w-full shrink-0">
                <img 
                  src={v.businessName?.toUpperCase().includes('MANDAPAM') ? 'https://res.cloudinary.com/x06un2iz/image/upload/v1784560806/hrxdvutfptxwbnt2ss4s.jpg' : (v.imageUrl || (v.services && v.services.find(s => s.imageUrl)?.imageUrl) || getFallbackImage(v.category, index))} 
                  alt={v.businessName} 
                  className="w-full h-full object-cover" 
                  onError={(e) => {
                    e.target.onerror = null; // prevent infinite loop
                    e.target.src = getFallbackImage(v.category, index);
                  }}
                />
                
                {/* Wishlist Button */}
                <button 
                  onClick={(e) => { e.stopPropagation(); addToWishlist(v.id); }}
                  disabled={addingToWishlist === v.id}
                  className="absolute top-4 right-4 p-2.5 bg-white/30 backdrop-blur-md rounded-full text-white hover:bg-white/50 transition-colors z-10"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </button>

                {/* Badges */}
                <div className="absolute bottom-4 left-4 flex gap-2">
                  <span className="px-4 py-1.5 bg-white/90 backdrop-blur-sm rounded-full text-xs font-semibold text-ethereal-text">
                    {v.category === 'Venue' ? 'Premier Venue' : 'Elite Selection'}
                  </span>
                </div>
              </div>
              
              {/* Info Section */}
              <div className="p-6 flex flex-col flex-1">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-xl font-display text-ethereal-text mb-1">{v.businessName}</h3>
                    <p className="text-ethereal-subtext text-xs flex items-center gap-1 uppercase tracking-wider">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {v.city}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-sm font-semibold text-ethereal-text">
                    <Star size={16} className="text-gold-500 fill-current" /> {v.displayRating || v.rating || '4.9'}
                  </div>
                </div>
                
                
                <div className="mt-auto pt-6 flex justify-between items-center">
                  <p className="text-ethereal-subtext text-sm">
                    From <span className="text-ethereal-text font-medium text-lg">₹{(v.displayPrice || 3500).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</span>
                  </p>
                  <span className="px-3 py-1 bg-ethereal-bg text-ethereal-subtext rounded-md text-[10px] uppercase tracking-widest border border-ethereal-border">
                    {v.category === 'Venue' ? 'Available' : 'Limited'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
