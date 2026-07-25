import { Link } from 'react-router-dom';
import { useEffect } from 'react';

export default function Landing() {
  useEffect(() => {
    document.body.classList.add('pastel-theme');
    return () => document.body.classList.remove('pastel-theme');
  }, []);
  return (
    <div className="min-h-screen bg-[#FFFDF9] font-sans overflow-x-hidden selection:bg-ethereal-dark selection:text-white relative">
      
      
      {/* Sleek Navigation Bar */}
      <nav className="absolute top-0 w-full z-50 px-6 py-6 flex justify-between items-center">
        <div className="flex items-center bg-white/95 rounded-full px-4 py-2 shadow-lg backdrop-blur-sm">
          <img src="/logo.png" alt="Weduka Logo" className="h-8 object-contain" />
        </div>
        <div className="flex gap-6 items-center">
          <Link to="/login" className="text-white hover:text-white/80 transition-colors font-medium text-sm tracking-wide drop-shadow-md">
            LOG IN
          </Link>
          <Link to="/register" className="px-6 py-2.5 bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/40 text-white rounded-full transition-all duration-300 font-medium text-sm tracking-wide hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]">
            BECOME A MEMBER
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative h-screen w-full flex items-center justify-center">
        {/* Background Image with Parallax feel */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://res.cloudinary.com/x06un2iz/image/upload/v1784560774/vo4pw8typy2s9uyrcfio.png" 
            alt="Traditional Hindu Wedding Ritual" 
            className="w-full h-full object-cover animate-image-pan opacity-100 select-none pointer-events-none"
            draggable="false"
          />
          {/* Light gradient to blend with the page below, no dark overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/20 to-[#FFFDF9]"></div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto mt-20">
          <span className="text-sm tracking-[0.3em] uppercase text-white mb-4 block font-bold animate-fade-in-up drop-shadow-lg" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>Elevated Hindu Traditions</span>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-display text-white mb-6 drop-shadow-2xl leading-tight animate-fade-in-up font-normal" style={{ textShadow: '0 4px 15px rgba(0,0,0,0.7)' }}>
            Your Sacred Kalyanam,<br/>
            <span className="italic">Curated to Perfection</span>
          </h1>
          <p className="text-lg md:text-xl text-white font-semibold max-w-2xl mx-auto mb-12 drop-shadow-2xl tracking-wide animate-fade-in-up" style={{ animationDelay: '200ms', textShadow: '0 2px 10px rgba(0,0,0,0.8)' }}>
            Experience the seamless orchestration of your Hindu South Indian wedding. From securing the perfect Kalyana Mandapam to managing your Muhurtham rituals.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-fade-in-up" style={{ animationDelay: '400ms' }}>
            <Link to="/register" className="px-8 py-4 bg-white text-[#2D1B13] rounded-full font-bold tracking-widest text-sm hover:bg-gray-100 transition-all duration-300 hover:scale-105 shadow-xl w-full sm:w-auto">
              START PLANNING
            </Link>
            <Link to="/login" className="px-8 py-4 bg-black/20 border-2 border-white text-white backdrop-blur-sm rounded-full font-bold tracking-widest text-sm hover:bg-black/40 transition-all duration-300 w-full sm:w-auto shadow-xl drop-shadow-md">
              VENDOR PORTAL
            </Link>
          </div>
        </div>
        
        {/* Scroll Indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center animate-bounce opacity-70">
          <span className="text-white text-xs tracking-widest uppercase mb-2">Explore</span>
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-32 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="text-center mb-24">
          <h2 className="text-4xl md:text-5xl font-display text-gray-800 mb-4">The Art of Celebration</h2>
          <div className="w-24 h-px bg-gray-300 mx-auto mb-6"></div>
          <p className="text-gray-600 max-w-2xl mx-auto tracking-wide">
            We've reimagined wedding management. Everything you need to orchestrate a flawless event is at your fingertips.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Feature 1 */}
          <div className="group cursor-pointer relative z-10">
            <div className="relative h-96 w-full rounded-[2rem] overflow-hidden mb-6 shadow-md border-4 border-white">
              <img src="https://res.cloudinary.com/x06un2iz/image/upload/v1784560784/gguz4qufd9xt4dgjs7ai.jpg" alt="Heritage Temples" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors duration-500"></div>
            </div>
            <h3 className="text-2xl font-display text-gray-800 mb-2">Sacred Temples & Kalyana Mandapams</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Browse breathtaking venues perfect for your traditional Hindu ceremonies, from historic temple corridors to grand Kalyana Mandapams.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="group cursor-pointer md:mt-12 relative z-10">
            <div className="relative h-96 w-full rounded-[2rem] overflow-hidden mb-6 shadow-md border-4 border-white">
              <img src="https://res.cloudinary.com/x06un2iz/image/upload/v1784560780/yyzm6yajyqcrk7lptz98.png" alt="Traditional Artisans" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors duration-500"></div>
            </div>
            <h3 className="text-2xl font-display text-gray-800 mb-2">Vibrant Haldi & Mehendi Setups</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Discover stunning, vibrant decoration themes for your pre-wedding celebrations. Perfect for capturing those unforgettable cultural moments.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="group cursor-pointer md:mt-24 relative z-10">
            <div className="relative h-96 w-full rounded-[2rem] overflow-hidden mb-6 shadow-md border-4 border-white">
              <img src="https://res.cloudinary.com/x06un2iz/image/upload/v1784560776/cylxask1lribgg6capid.png" alt="Seamless Ritual Planning" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors duration-500"></div>
            </div>
            <h3 className="text-2xl font-display text-gray-800 mb-2">Elegant Invitations & Planning</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Design beautiful, traditional invitations and track every detail—from your guest list to the budget—all in one seamless dashboard.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-ethereal-dark text-white py-12 border-t border-ethereal-border/20">
        <div className="max-w-6xl mx-auto px-4 text-center flex flex-col items-center">
          <div className="bg-white/95 rounded-full px-6 py-3 mb-6 shadow-lg inline-block">
            <img src="/logo.png" alt="Weduka Logo" className="h-10" />
          </div>
          <p className="text-sm font-light tracking-widest uppercase opacity-70">© 2026 Elegant Events. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
