import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword } from '../../services/authService';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [message, setMessage] = useState('');

  useEffect(() => {
    document.body.classList.add('pastel-theme');
    return () => document.body.classList.remove('pastel-theme');
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    setMessage('');
    
    try {
      await forgotPassword({ email });
      setStatus('success');
      setMessage('If an account exists with that email, a temporary password has been sent.');
      // Give them a few seconds to read the message, then redirect to login so they can log in
      setTimeout(() => {
        window.location.href = '/login';
      }, 4000);
    } catch (err) {
      setStatus('error');
      setMessage('Something went wrong. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-ethereal-light flex">
      {/* Left side - Form */}
      <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-sm lg:w-96 space-y-8 animate-fade-in py-12">
          
          <div className="text-center lg:text-left">
            <div className="hidden lg:flex justify-start mb-8">
              <img src="/logo.png" alt="Weduka Logo" className="h-16 md:h-20 object-contain" />
            </div>
            <h2 className="text-4xl font-display text-gray-900 mb-2">Reset Password</h2>
            <p className="text-sm text-gray-500">
              Enter your email address and we'll send you a temporary password to regain access to your account.
            </p>
          </div>

          <div className="bg-white/60 backdrop-blur-xl rounded-2xl shadow-xl shadow-gray-200/50 p-8 border border-white">
            {status === 'success' ? (
              <div className="text-center space-y-6">
                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100">
                  <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="text-sm font-medium text-gray-900">{message}</p>
                <Link to="/login" className="block w-full py-3 px-4 border border-transparent rounded-lg text-white bg-gray-900 hover:bg-gray-800 font-medium transition-colors">
                  Return to Login
                </Link>
              </div>
            ) : (
              <form className="space-y-6" onSubmit={handleSubmit}>
                {status === 'error' && (
                  <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
                    {message}
                  </div>
                )}
                
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full px-4 py-3 bg-white border border-gray-200 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-all"
                    placeholder="Enter your email"
                  />
                </div>

                <div>
                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gray-900 hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 disabled:opacity-70 transition-colors"
                  >
                    {status === 'loading' ? 'Sending...' : 'Send Temporary Password'}
                  </button>
                </div>
              </form>
            )}

            <div className="mt-8 text-center">
              <p className="text-sm text-gray-600">
                Remembered your password?{' '}
                <Link to="/login" className="font-semibold text-gray-900 hover:text-gray-700 transition-colors">
                  Back to Login
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Image */}
      <div className="hidden lg:block relative w-0 flex-1">
        <div className="absolute inset-0 bg-cover bg-center blur-sm" style={{ backgroundImage: "url('https://res.cloudinary.com/x06un2iz/image/upload/v1784560654/biykteqyh6jwdxqoka2k.jpg')" }}></div>
        <div className="absolute inset-0 bg-gradient-to-l from-black/40 to-transparent"></div>
        <div className="relative z-10 flex flex-col justify-end p-16 text-white h-full w-full">
          <Link to="/" className="absolute top-10 right-12 flex items-center bg-white/95 rounded-full px-4 py-2 shadow-lg hover:bg-white transition-colors backdrop-blur-sm">
            <img src="/logo.png" alt="Weduka Logo" className="h-8 object-contain" />
          </Link>
          <div className="mb-10 max-w-lg text-right ml-auto">
            <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold tracking-widest uppercase mb-4 inline-block border border-white/30">Secure Recovery</span>
            <h1 className="text-5xl font-display font-light mb-6 leading-tight">Regain Access<br/><span className="font-semibold">Instantly</span></h1>
            <p className="text-lg font-light text-white/80">We'll securely generate a temporary password for you so you can get back to planning your perfect day.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
