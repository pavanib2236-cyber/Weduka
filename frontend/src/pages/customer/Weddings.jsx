import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { getAllWeddings, createWedding, updateWedding, deleteWedding } from '../../services/weddingService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import QuotationModal from '../../components/common/QuotationModal';
import { Palmtree, TreePine, Building, Flower2 } from 'lucide-react';

export default function Weddings() {
  const [weddings, setWeddings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedQuotationWedding, setSelectedQuotationWedding] = useState(null);
  const [editingId, setEditingId] = useState(null);
  
  const [formData, setFormData] = useState({ 
    title: '', weddingDate: '', totalBudget: '', 
    venue: '', expectedGuests: '', theme: 'Traditional', story: '', status: 'Just Started' 
  });

  useEffect(() => {
    fetchWeddings();
  }, []);

  const fetchWeddings = async () => {
    try {
      const { data } = await getAllWeddings();
      setWeddings(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateWedding(editingId, formData);
      } else {
        await createWedding(formData);
      }
      handleCloseModal();
      fetchWeddings();
    } catch (err) {
      toast.error(editingId ? 'Failed to update wedding' : 'Failed to create wedding');
    }
  };

  const handleEdit = (wedding) => {
    setFormData({
      title: wedding.title || '',
      weddingDate: wedding.weddingDate || '',
      totalBudget: wedding.totalBudget || '',
      venue: wedding.venue || '',
      expectedGuests: wedding.expectedGuests || '',
      theme: wedding.theme || 'Traditional',
      story: wedding.story || '',
      status: wedding.status || 'Just Started'
    });
    setEditingId(wedding.id);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ 
      title: '', weddingDate: '', totalBudget: '', 
      venue: '', expectedGuests: '', theme: 'Traditional', story: '', status: 'Just Started' 
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this wedding?')) {
      try {
        await deleteWedding(id);
        fetchWeddings();
      } catch (err) {
        toast.error('Failed to delete');
      }
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="page-title">My Weddings</h1>
          <p className="text-gray-500 text-sm mt-1">Manage your wedding events</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="btn-primary">
          + Add Wedding
        </button>
      </div>

      {weddings.length === 0 ? (
        <EmptyState 
          title="No weddings planned yet"
          description="Start planning your dream wedding today!"
          icon={<Sparkles size={48} className="text-rose-200" />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {weddings.map(w => (
            <div key={w.id} className="bg-white p-8 rounded-3xl border border-ethereal-border shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group">
              {/* Background Theme Icon */}
              <div className="absolute top-0 right-0 p-8 opacity-5 text-8xl transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform duration-500">
                {w.theme === 'Beach' ? <Palmtree size={96} /> : w.theme === 'Rustic' ? <TreePine size={96} /> : w.theme === 'Modern' ? <Building size={96} /> : <Flower2 size={96} />}
              </div>
              
              <div className="relative z-10">
                {/* Header Row */}
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-2xl font-display text-ethereal-text mb-1">{w.title}</h3>
                    <p className="text-sm font-medium text-ethereal-subtext uppercase tracking-widest">{w.theme || 'Traditional'} Theme</p>
                  </div>
                  <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                    w.status === 'Completed' ? 'bg-green-100 text-green-700' :
                    w.status === 'Finalizing' ? 'bg-blue-100 text-blue-700' :
                    w.status === 'In Progress' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {w.status || 'Planning'}
                  </span>
                </div>

                {/* Story Section */}
                {w.story && (
                  <p className="text-gray-600 text-sm italic leading-relaxed mb-6 border-l-2 border-gold-300 pl-4">
                    "{w.story}"
                  </p>
                )}

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-y-6 gap-x-4 mb-8">
                  <div>
                    <div className="text-[10px] text-gray-400 uppercase tracking-widest mb-1 font-semibold flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg> Date
                    </div>
                    <div className="text-sm font-bold text-ethereal-text">{new Date(w.weddingDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-400 uppercase tracking-widest mb-1 font-semibold flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg> Venue
                    </div>
                    <div className="text-sm font-bold text-ethereal-text truncate" title={w.venue}>{w.venue || 'TBD'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-400 uppercase tracking-widest mb-1 font-semibold flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg> Guests
                    </div>
                    <div className="text-sm font-bold text-ethereal-text">{w.expectedGuests || 0} Expected</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-400 uppercase tracking-widest mb-1 font-semibold flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> Budget
                    </div>
                    <div className="text-sm font-bold text-rose-600">₹{parseFloat(w.totalBudget).toLocaleString()}</div>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="flex justify-between items-center border-t border-gray-100 pt-5">
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setSelectedQuotationWedding(w)}
                      className="text-gold-600 hover:text-gold-700 text-sm font-bold tracking-wide flex items-center gap-2 transition-colors bg-gold-50 hover:bg-gold-100 px-4 py-2 rounded-xl"
                      title="View Quotations"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                      Quotations
                    </button>
                    <button 
                      onClick={() => handleEdit(w)}
                      className="text-blue-500 hover:text-blue-700 hover:bg-blue-50 p-2 rounded-full transition-colors"
                      title="Edit Wedding"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                  </div>
                  <button 
                    onClick={() => handleDelete(w.id)}
                    className="text-red-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-full transition-colors"
                    title="Delete Wedding"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingId ? "Edit Wedding" : "Add New Wedding"}>
        <form onSubmit={handleSubmit} className="space-y-6 max-h-[70vh] overflow-y-auto p-1">
          {/* Section 1: Basic */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Wedding Title <span className="text-red-500">*</span></label>
              <input required type="text" className="input-field" placeholder="e.g. John & Jane's Wedding" 
                value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
            </div>
            <div>
              <label className="label">Wedding Date <span className="text-red-500">*</span></label>
              <input required type="date" className="input-field" 
                value={formData.weddingDate} onChange={e => setFormData({...formData, weddingDate: e.target.value})} />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Total Budget (₹) <span className="text-red-500">*</span></label>
              <input required type="number" min="0" step="0.01" className="input-field" placeholder="e.g. 15000"
                value={formData.totalBudget} onChange={e => setFormData({...formData, totalBudget: e.target.value})} />
            </div>
            <div>
              <label className="label">Expected Guests</label>
              <input type="number" min="0" className="input-field" placeholder="e.g. 150"
                value={formData.expectedGuests} onChange={e => setFormData({...formData, expectedGuests: e.target.value})} />
            </div>
          </div>

          {/* Section 2: Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Theme / Style</label>
              <select className="input-field" value={formData.theme} onChange={e => setFormData({...formData, theme: e.target.value})}>
                <option value="Traditional">Traditional</option>
                <option value="Modern">Modern</option>
                <option value="Rustic">Rustic</option>
                <option value="Beach">Beach / Destination</option>
                <option value="Vintage">Vintage</option>
                <option value="Boho">Bohemian (Boho)</option>
                <option value="Glamorous">Glamorous / Luxury</option>
              </select>
            </div>
            <div>
              <label className="label">Planning Status</label>
              <select className="input-field" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                <option value="Just Started">Just Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Finalizing">Finalizing Details</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Target Venue / Location</label>
            <input type="text" className="input-field" placeholder="e.g. The Grand Plaza, NY" 
              value={formData.venue} onChange={e => setFormData({...formData, venue: e.target.value})} />
          </div>

          <div>
            <label className="label">Your Vision / Love Story</label>
            <textarea rows="3" className="input-field" placeholder="Describe how you envision your big day..."
              value={formData.story} onChange={e => setFormData({...formData, story: e.target.value})}></textarea>
          </div>

          <div className="pt-4 flex justify-end gap-3 sticky bottom-0 bg-white p-2 border-t mt-4">
            <button type="button" onClick={handleCloseModal} className="btn-secondary px-6">Cancel</button>
            <button type="submit" className="btn-primary px-8">{editingId ? 'Update Wedding' : 'Save Wedding'}</button>
          </div>
        </form>
      </Modal>

      <QuotationModal 
        isOpen={!!selectedQuotationWedding} 
        onClose={() => setSelectedQuotationWedding(null)} 
        wedding={selectedQuotationWedding} 
      />
    </div>
  );
}
