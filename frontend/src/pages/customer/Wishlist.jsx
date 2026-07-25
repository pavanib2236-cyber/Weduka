import { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export default function Wishlist() {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      // Assuming you have this endpoint in WishlistController
      const res = await api.get(`/wishlist/customer/${user.id}`);
      setWishlist(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (id) => {
    try {
      await api.delete(`/wishlist/${id}`);
      setWishlist(wishlist.filter(w => w.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="page-title mb-6">My Wishlist</h1>

      {wishlist.length === 0 ? (
        <EmptyState title="Wishlist is empty" description="Save your favorite vendors here for quick access." icon={<Sparkles size={48} className="text-rose-200" />} action={<a href="/customer/vendors" className="btn-primary mt-4 inline-block">Explore Vendors</a>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map(w => (
            <div key={w.id} className="card p-5 flex flex-col group">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">{w.vendor?.businessName}</h3>
                  <p className="text-rose-600 font-medium">{w.vendor?.category}</p>
                </div>
                <button 
                  onClick={() => handleRemove(w.id)}
                  className="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Remove from wishlist"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
              <p className="text-gray-500 text-sm mb-6"> {w.vendor?.city}</p>
              
              <div className="mt-auto">
                <a href={`/customer/vendor/${w.vendor?.id}`} className="btn-secondary w-full block text-center">View Profile</a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
