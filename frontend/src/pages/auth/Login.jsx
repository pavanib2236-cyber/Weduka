import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { login } from '../../services/authService';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
      const { data } = await login({ email, password });
      
      const userData = {
        token: data.token,
        role: data.role,
        fullName: data.fullName,
        id: data.id // assuming backend returns this
      };

      setAuthContext(userData);

      // Redirect based on role
      if (data.role === 'CUSTOMER') navigate('/customer/dashboard');
      else if (data.role === 'VENDOR') navigate('/vendor/dashboard');
      else if (data.role === 'ADMIN') navigate('/admin/dashboard');
      else navigate('/');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to login. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side: Gorgeous Image (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gray-100">
        <div className="absolute inset-0 bg-cover bg-center blur-sm" style={{ backgroundImage: "url('https://res.cloudinary.com/x06un2iz/image/upload/v1784560654/biykteqyh6jwdxqoka2k.jpg')" }}></div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent"></div>
        <div className="relative z-10 flex flex-col justify-end p-16 text-white h-full w-full">
          <Link to="/" className="absolute top-10 left-12 flex items-center bg-white/95 rounded-full px-4 py-2 shadow-lg hover:bg-white transition-colors backdrop-blur-sm">
            <img src="/logo.png" alt="Weduka Logo" className="h-8 object-contain" />
          </Link>
          <div className="mb-10 max-w-lg">
            <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold tracking-widest uppercase mb-4 inline-block border border-white/30">Welcome Back</span>
            <h1 className="text-5xl font-display leading-tight mb-4 drop-shadow-lg">Where timeless traditions meet seamless planning.</h1>
            <p className="text-lg text-white/90 font-light drop-shadow-md">Sign in to continue orchestrating your perfect celebration.</p>
          </div>
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-white p-8 relative">
        {/* Mobile Logo (Visible only on small screens) */}
        <Link to="/" className="lg:hidden absolute top-8">
          <img src="/logo.jpg" alt="Weduka Logo" className="h-10 object-contain mix-blend-multiply" />
        </Link>

        <div className="max-w-md w-full space-y-8 animate-fade-in">
          <div className="flex justify-center mb-8">
            <img src="/logo.png" alt="Weduka Logo" className="h-16 md:h-20 object-contain" />
          </div>
          <div className="text-center lg:text-left">
            <h2 className="text-4xl font-display text-gray-900 mb-2">Sign In</h2>
            <p className="text-sm text-gray-500">
              Don't have an account? <Link to="/register" className="font-semibold text-rose-600 hover:text-rose-500 transition-colors">Create one now</Link>
            </p>
          </div>
          
          <form className="mt-10 space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm border border-red-100 flex items-center gap-3">
                <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                {error}
              </div>
            )}
            
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1" htmlFor="email">Email address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all placeholder:text-gray-400"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-semibold text-gray-700" htmlFor="password">Password</label>
                  <Link to="/forgot-password" className="text-xs font-semibold text-rose-600 hover:text-rose-500 transition-colors">Forgot password?</Link>
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all placeholder:text-gray-400"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
                  Authenticating...
                </>
              ) : 'Sign In'}
            </button>
            
            <div className="mt-8 text-center text-xs text-gray-400">
              By signing in, you agree to our Terms of Service and Privacy Policy.
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
