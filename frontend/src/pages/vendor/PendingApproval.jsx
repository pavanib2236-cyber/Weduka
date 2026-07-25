import { Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function PendingApproval() {
  const { user, logout } = useAuth();

  return (
    <div className="max-w-3xl mx-auto mt-12 text-center animate-fade-in">
      <div className="bg-white rounded-[2rem] p-12 shadow-sm border border-ethereal-border flex flex-col items-center">
        <div className="w-24 h-24 rounded-full bg-amber-50 flex items-center justify-center text-amber-500 mb-8 shadow-inner">
          <Lock size={40} />
        </div>
        
        <h1 className="text-4xl font-display font-bold text-gray-900 mb-4 tracking-tight">Account Under Review</h1>
        
        <p className="text-lg text-gray-500 mb-8 max-w-lg">
          Thank you for setting up your business profile, {user?.fullName}! 
          Our administrative team is currently reviewing your application to ensure quality across the Wedplan platform. 
          You will be granted full dashboard access once approved.
        </p>

        <div className="bg-gray-50 rounded-xl p-6 w-full max-w-md border border-gray-100 mb-8 text-left">
          <h3 className="font-bold text-sm text-gray-800 uppercase tracking-widest mb-4 border-b pb-2">Status Checklist</h3>
          <ul className="space-y-3">
            <li className="flex items-center gap-3 text-sm text-gray-600">
              <span className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center">✓</span>
              Account Registered
            </li>
            <li className="flex items-center gap-3 text-sm text-gray-600">
              <span className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center">✓</span>
              Business Profile Submitted
            </li>
            <li className="flex items-center gap-3 text-sm font-bold text-amber-600">
              <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center animate-pulse">●</span>
              Pending Admin Approval
            </li>
          </ul>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <button onClick={() => window.location.reload()} className="btn-gold shadow-md">
            Refresh Status
          </button>
          <button onClick={logout} className="text-gray-500 hover:text-gray-900 transition-colors font-medium underline underline-offset-4">
            Log out for now
          </button>
        </div>
      </div>
    </div>
  );
}
