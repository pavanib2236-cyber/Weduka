import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { register } from '../../services/authService';

export default function Register() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: '',
    role: 'CUSTOMER'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login: setAuthContext } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.body.classList.add('pastel-theme');
    return () => document.body.classList.remove('pastel-theme');
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = await register(formData);
      
      const userData = {
        token: data.token,
        role: data.role,
        fullName: data.fullName,
        id: data.id
      };

      setAuthContext(userData);

      if (data.role === 'CUSTOMER') navigate('/customer/dashboard');
      else if (data.role === 'VENDOR') navigate('/vendor/dashboard');
      else if (data.role === 'ADMIN') navigate('/admin/dashboard');
      else navigate('/');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="min-h-screen flex flex-row-reverse">
      {/* Right Side: Gorgeous Image (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gray-100">
        <div className="absolute inset-0 bg-cover bg-center blur-sm" style={{ backgroundImage: "url('https://res.cloudinary.com/x06un2iz/image/upload/v1784560654/biykteqyh6jwdxqoka2k.jpg')" }}></div>
        <div className="absolute inset-0 bg-gradient-to-l from-black/40 to-transparent"></div>
        <div className="relative z-10 flex flex-col justify-end p-16 text-white h-full w-full">
          <Link to="/" className="absolute top-10 right-12 flex items-center bg-white/95 rounded-full px-4 py-2 shadow-lg hover:bg-white transition-colors backdrop-blur-sm">
            <img src="/logo.png" alt="Weduka Logo" className="h-8 object-contain" />
          </Link>
          <div className="mb-10 max-w-lg text-right ml-auto">
            <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold tracking-widest uppercase mb-4 inline-block border border-white/30">Join the Magic</span>
            <h1 className="text-5xl font-display leading-tight mb-4 drop-shadow-lg">Begin your beautiful journey.</h1>
            <p className="text-lg text-white/90 font-light drop-shadow-md">Join thousands of couples and premium vendors orchestrating unforgettable celebrations.</p>
          </div>
        </div>
      </div>

      {/* Left Side: Register Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-white p-8 relative overflow-y-auto">
        {/* Mobile Logo (Visible only on small screens) */}
        <Link to="/" className="lg:hidden absolute top-8">
          <img src="/logo.jpg" alt="Weduka Logo" className="h-10 w-auto" />
        </Link>

        <div className="max-w-md w-full space-y-8 animate-fade-in py-12">
          <div className="text-center lg:text-left">
            <div className="hidden lg:flex justify-start mb-8">
              <img src="/logo.png" alt="Weduka Logo" className="h-16 md:h-20 object-contain" />
            </div>
            <h2 className="text-4xl font-display text-gray-900 mb-2">Create Account</h2>
            <p className="text-sm text-gray-500">
              Already have an account? <Link to="/login" className="font-semibold text-rose-600 hover:text-rose-500 transition-colors">Sign in here</Link>
            </p>
          </div>
          
          <form className="mt-10 space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm border border-red-100 flex items-center gap-3">
                <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                {error}
              </div>
            )}
            
            {/* Role Selection */}
            <div className="grid grid-cols-2 gap-4">
              <label className={`cursor-pointer border-2 rounded-xl p-4 flex flex-col items-center justify-center gap-2 transition-all ${formData.role === 'CUSTOMER' ? 'border-rose-500 bg-rose-50' : 'border-gray-200 hover:border-gray-300'}`}>
                <input type="radio" name="role" value="CUSTOMER" checked={formData.role === 'CUSTOMER'} onChange={handleChange} className="hidden" />
                <span className="text-2xl"></span>
                <span className={`text-sm font-bold ${formData.role === 'CUSTOMER' ? 'text-rose-700' : 'text-gray-600'}`}>Customer</span>
              </label>
              <label className={`cursor-pointer border-2 rounded-xl p-4 flex flex-col items-center justify-center gap-2 transition-all ${formData.role === 'VENDOR' ? 'border-gold-500 bg-gold-50' : 'border-gray-200 hover:border-gray-300'}`}>
                <input type="radio" name="role" value="VENDOR" checked={formData.role === 'VENDOR'} onChange={handleChange} className="hidden" />
                <span className="text-2xl"></span>
                <span className={`text-sm font-bold ${formData.role === 'VENDOR' ? 'text-gold-700' : 'text-gray-600'}`}>Vendor</span>
              </label>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="fullName">Full Name</label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  required
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all placeholder:text-gray-400"
                  placeholder="John Doe"
                  value={formData.fullName}
                  onChange={handleChange}
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="email">Email address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all placeholder:text-gray-400"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="phone">Phone Number</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all placeholder:text-gray-400"
                  placeholder="+1 (555) 000-0000"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="password">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all placeholder:text-gray-400"
                  placeholder="Create a strong password"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-gray-900 text-white rounded-xl font-semibold tracking-wide hover:bg-gray-800 transition-all active:scale-[0.98] shadow-md disabled:opacity-70 flex justify-center items-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Creating Account...
                </>
              ) : 'Sign Up'}
            </button>
            
            <div className="text-center text-xs text-gray-400">
              By creating an account, you agree to our Terms of Service and Privacy Policy.
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
