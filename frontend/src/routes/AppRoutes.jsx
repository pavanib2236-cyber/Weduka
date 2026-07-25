import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from '../utils/ProtectedRoute';
import VendorGuard from '../utils/VendorGuard';
import DashboardLayout from '../components/common/DashboardLayout';

// Public
import Landing from '../pages/public/Landing';

// Auth
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';

// Customer Pages
import CustomerDashboard from '../pages/customer/Dashboard';
import Weddings from '../pages/customer/Weddings';
import Guests from '../pages/customer/Guests';
import Checklist from '../pages/customer/Checklist';
import Bookings from '../pages/customer/Bookings';
import Budget from '../pages/customer/Budget';
import VendorSearch from '../pages/customer/VendorSearch';
import Wishlist from '../pages/customer/Wishlist';
import VendorProfileView from '../pages/customer/VendorProfileView';

// Vendor Pages
import VendorDashboard from '../pages/vendor/Dashboard';
import VendorProfile from '../pages/vendor/Profile';
import VendorServices from '../pages/vendor/Services';
import BookingRequests from '../pages/vendor/BookingRequests';
import Reviews from '../pages/vendor/Reviews';
import PendingApproval from '../pages/vendor/PendingApproval';

// Admin Pages
import AdminDashboard from '../pages/admin/Dashboard';
import Users from '../pages/admin/Users';

// Common Pages
import Settings from '../pages/common/Settings';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Customer Routes */}
      <Route path="/customer/*" element={
        <ProtectedRoute allowedRoles={['CUSTOMER']}>
          <DashboardLayout>
            <Routes>
              <Route path="dashboard" element={<CustomerDashboard />} />
              <Route path="weddings" element={<Weddings />} />
              <Route path="guests" element={<Guests />} />
              <Route path="checklist" element={<Checklist />} />
              <Route path="bookings" element={<Bookings />} />
              <Route path="budget" element={<Budget />} />
              <Route path="vendors" element={<VendorSearch />} />
              <Route path="vendor/:id" element={<VendorProfileView />} />
              <Route path="wishlist" element={<Wishlist />} />
              <Route path="settings" element={<Settings />} />
            </Routes>
          </DashboardLayout>
        </ProtectedRoute>
      } />

      {/* Vendor Routes */}
      <Route path="/vendor/*" element={
        <ProtectedRoute allowedRoles={['VENDOR']}>
          <VendorGuard>
            <DashboardLayout>
              <Routes>
                <Route path="dashboard" element={<VendorDashboard />} />
                <Route path="profile" element={<VendorProfile />} />
                <Route path="services" element={<VendorServices />} />
                <Route path="requests" element={<BookingRequests />} />
                <Route path="reviews" element={<Reviews />} />
                <Route path="settings" element={<Settings />} />
                <Route path="pending-approval" element={<PendingApproval />} />
              </Routes>
            </DashboardLayout>
          </VendorGuard>
        </ProtectedRoute>
      } />

      {/* Admin Routes */}
      <Route path="/admin/*" element={
        <ProtectedRoute allowedRoles={['ADMIN']}>
          <DashboardLayout>
            <Routes>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="users" element={<Users />} />
              <Route path="settings" element={<Settings />} />
            </Routes>
          </DashboardLayout>
        </ProtectedRoute>
      } />
    </Routes>
  );
}
