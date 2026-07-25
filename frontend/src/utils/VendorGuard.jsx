import { useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getVendorByUserId } from '../services/vendorService';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function VendorGuard({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [hasProfile, setHasProfile] = useState(false);
  const [vendorData, setVendorData] = useState(null);

  useEffect(() => {
    if (user?.role === 'VENDOR') {
      getVendorByUserId(user.id)
        .then((res) => {
          setHasProfile(true);
          setVendorData(res.data);
        })
        .catch(() => setHasProfile(false))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  if (loading) return <LoadingSpinner />;

  // Force users without a profile to the profile setup page
  if (!hasProfile && location.pathname !== '/vendor/profile') {
    return <Navigate to="/vendor/profile" replace state={{ message: 'Please complete your business profile before accessing the dashboard.' }} />;
  }

  // Force unverified users to the pending approval screen
  if (hasProfile && vendorData && !vendorData.verified && location.pathname !== '/vendor/pending-approval' && location.pathname !== '/vendor/profile') {
    return <Navigate to="/vendor/pending-approval" replace />;
  }

  // If they are verified but stuck on the pending screen, send them to the dashboard
  if (hasProfile && vendorData && vendorData.verified && location.pathname === '/vendor/pending-approval') {
    return <Navigate to="/vendor/dashboard" replace />;
  }

  return children;
}
