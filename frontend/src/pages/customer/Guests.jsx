import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { getAllGuests, createGuest, updateGuest, deleteGuest } from '../../services/guestService';
import { getAllWeddings } from '../../services/weddingService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';

export default function Guests() {
  const [guests, setGuests] = useState([]);
  const [weddings, setWeddings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const [formData, setFormData] = useState({ name: '', contact: '', rsvpStatus: 'PENDING', wedding: { id: '' } });

  useEffect(() => {
    Promise.all([getAllGuests(), getAllWeddings()])
      .then(([gRes, wRes]) => {
        setGuests(gRes.data);
        setWeddings(wRes.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateGuest(editingId, formData);
      } else {
        await createGuest(formData);
      }
      handleCloseModal();
      const res = await getAllGuests();
      setGuests(res.data);
    } catch (err) {
      toast.error(editingId ? 'Failed to update guest' : 'Failed to add guest');
    }
  };

  const handleEdit = (guest) => {
    setFormData({
      name: guest.name || '',
      contact: guest.contact || '',
      rsvpStatus: guest.rsvpStatus || 'PENDING',
      wedding: { id: guest.wedding?.id || '' }
    });
    setEditingId(guest.id);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormData({ name: '', contact: '', rsvpStatus: 'PENDING', wedding: { id: '' } });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this guest?')) {
      try {
        await deleteGuest(id);
        const res = await getAllGuests();
        setGuests(res.data);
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
          <h1 className="page-title">Guest List</h1>
          <p className="text-gray-500 text-sm mt-1">Manage your wedding invitations and RSVPs</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="btn-primary" disabled={weddings.length === 0}>
          + Add Guest
        </button>
      </div>

      {weddings.length === 0 && (
        <div className="bg-yellow-50 text-yellow-800 p-4 rounded-lg mb-6 text-sm">
          You need to create a wedding first before you can add guests.
        </div>
      )}

      {guests.length === 0 ? (
        <EmptyState title="No guests added" description="Start building your guest list!" icon={<Sparkles size={48} className="text-rose-200" />} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {guests.map(g => (
            <div key={g.id} className="bg-white rounded-2xl p-6 shadow-sm border border-ethereal-border hover:shadow-md transition-shadow relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-1 h-full bg-ethereal-dark opacity-0 group-hover:opacity-100 transition-opacity"></div>
              
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-ethereal-light/30 flex items-center justify-center text-ethereal-dark font-display text-lg">
                    {g.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg">{g.name}</h3>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">{g.wedding?.title}</p>
                  </div>
                </div>
                <StatusBadge status={g.rsvpStatus} />
              </div>
              
              <div className="mb-6 space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                  {g.contact}
                </div>
              </div>
              
              <div className="flex justify-end gap-2 border-t pt-4">
                <button 
                  onClick={() => handleEdit(g)}
                  className="text-blue-500 hover:text-blue-700 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors text-sm font-medium flex items-center gap-1"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                  Edit
                </button>
                <button 
                  onClick={() => handleDelete(g.id)}
                  className="text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors text-sm font-medium flex items-center gap-1"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingId ? "Edit Guest" : "Add Guest"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Wedding</label>
            <select required className="input-field" value={formData.wedding.id} 
              onChange={e => setFormData({...formData, wedding: { id: e.target.value }})}>
              <option value="">Select Wedding...</option>
              {weddings.map(w => <option key={w.id} value={w.id}>{w.title}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Guest Name</label>
            <input required type="text" className="input-field" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
          <div>
            <label className="label">Guest Contact (Email/Phone)</label>
            <input required type="text" className="input-field" value={formData.contact} onChange={e => setFormData({...formData, contact: e.target.value})} />
          </div>
          <div>
            <label className="label">RSVP Status</label>
            <select required className="input-field" value={formData.rsvpStatus} onChange={e => setFormData({...formData, rsvpStatus: e.target.value})}>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="DECLINED">Declined</option>
            </select>
          </div>
          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={handleCloseModal} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{editingId ? 'Update Guest' : 'Save Guest'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
