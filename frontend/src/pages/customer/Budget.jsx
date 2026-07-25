import { useState, useEffect } from 'react';
import { getAllWeddings } from '../../services/weddingService';
import api from '../../services/api'; // Direct API for budget
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export default function Budget() {
  const [weddings, setWeddings] = useState([]);
  const [selectedWeddingId, setSelectedWeddingId] = useState('');
  const [budgetSummary, setBudgetSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllWeddings().then(res => {
      setWeddings(res.data);
      if (res.data.length > 0) setSelectedWeddingId(res.data[0].id);
      setLoading(false);
    }).catch(console.error);
  }, []);

  useEffect(() => {
    if (selectedWeddingId) {
      api.get(`/budget/wedding/${selectedWeddingId}/summary`)
        .then(res => setBudgetSummary(res.data))
        .catch(console.error);
    }
  }, [selectedWeddingId]);

  if (loading) return <LoadingSpinner />;

  const currentWedding = weddings.find(w => w.id == selectedWeddingId);
  const totalBudget = currentWedding?.totalBudget || 0;
  const totalSpent = budgetSummary?.totalSpent || 0;
  const remaining = totalBudget - totalSpent;
  const percentSpent = totalBudget > 0 ? Math.min(100, (totalSpent / totalBudget) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="page-title mb-6">Budget Tracker</h1>

      {weddings.length === 0 ? (
        <EmptyState title="No weddings yet" description="Create a wedding to start tracking budget." icon={<Sparkles size={48} className="text-rose-200" />} />
      ) : (
        <>
          <div className="mb-8">
            <select className="input-field max-w-xs" value={selectedWeddingId} onChange={e => setSelectedWeddingId(e.target.value)}>
              {weddings.map(w => <option key={w.id} value={w.id}>{w.title}</option>)}
            </select>
          </div>

          <div className="card p-8 mb-8 bg-gradient-to-br from-rose-500 to-rose-700 text-white border-none">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
              <div>
                <p className="text-rose-100 font-medium mb-1">Total Budget</p>
                <p className="text-4xl font-bold">₹{totalBudget}</p>
              </div>
              <div>
                <p className="text-rose-100 font-medium mb-1">Total Spent</p>
                <p className="text-4xl font-bold">₹{totalSpent}</p>
              </div>
              <div>
                <p className="text-rose-100 font-medium mb-1">Remaining</p>
                <p className="text-4xl font-bold">₹{remaining}</p>
              </div>
            </div>
            
            <div className="mt-8">
              <div className="flex justify-between text-sm font-medium mb-2">
                <span>{percentSpent.toFixed(0)}% Spent</span>
                <span>{100 - percentSpent.toFixed(0)}% Remaining</span>
              </div>
              <div className="w-full bg-rose-900/40 rounded-full h-4 overflow-hidden">
                <div 
                  className={`h-4 rounded-full ${percentSpent > 90 ? 'bg-red-400' : 'bg-white'}`} 
                  style={{ width: `${percentSpent}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="section-title mb-4">Quick Stats</h2>
            <div className="text-gray-600">
              <p>Total Bookings: <span className="font-bold text-gray-900">{budgetSummary?.bookingsCount || 0}</span></p>
              <p className="text-sm text-gray-500 mt-2">Only "PAID" payments are counted towards the Total Spent.</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
