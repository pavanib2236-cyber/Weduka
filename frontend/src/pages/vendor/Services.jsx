import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getVendorByUserId, getVendorServices, addVendorService, editVendorService, deleteVendorService } from '../../services/vendorService';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { Sparkles } from 'lucide-react';

export default function Services() {
  const { user } = useAuth();
  const [vendor, setVendor] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState(null);
  
  const [formData, setFormData] = useState({ serviceName: '', category: '', price: '', description: '', imageUrl: '' });
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    getVendorByUserId(user.id)
      .then(res => {
        setVendor(res.data);
        if (res.data) return getVendorServices(res.data.id);
      })
      .then(res => { if (res) setServices(res.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let currentImageUrl = formData.imageUrl;
      if (imageFile) {
        const uploadData = new FormData();
        uploadData.append('file', imageFile);
        const uploadRes = await api.post('/upload', uploadData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        currentImageUrl = uploadRes.data;
      }

      if (editingServiceId) {
        const res = await editVendorService(editingServiceId, { ...formData, imageUrl: currentImageUrl });
        setServices(services.map(s => s.id === editingServiceId ? res.data : s));
      } else {
        const res = await addVendorService({ ...formData, imageUrl: currentImageUrl, vendor: { id: vendor.id } });
        setServices([...services, res.data]);
      }
      
      closeModal();
    } catch (err) {
      toast.error('Failed to save service');
    }
  };

  const openEditModal = (service) => {
    setEditingServiceId(service.id);
    setFormData({ 
      serviceName: service.serviceName, 
      category: service.category || '',
      price: service.price, 
      description: service.description, 
      imageUrl: service.imageUrl || '' 
    });
    setImageFile(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingServiceId(null);
    setFormData({ serviceName: '', category: '', price: '', description: '', imageUrl: '' });
    setImageFile(null);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this service?')) {
      try {
        await deleteVendorService(id);
        setServices(services.filter(s => s.id !== id));
      } catch (err) {
        if (err.response && err.response.status === 409) {
          toast.error('Cannot delete this service because it has already been booked by a customer.');
        } else {
          toast.error('Failed to delete service. Please try again.');
        }
      }
    }
  };

  if (loading) return <LoadingSpinner />;
  
  if (!vendor) {
    return (
      <EmptyState 
        title="Profile Required" 
        description="You must set up your vendor profile before adding services."
        action={<a href="/vendor/profile" className="btn-gold mt-4 inline-block">Setup Profile</a>}
      />
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="page-title">My Services</h1>
        <button onClick={() => {
          setEditingServiceId(null);
          setFormData({ serviceName: '', category: '', price: '', description: '', imageUrl: '' });
          setImageFile(null);
          setIsModalOpen(true);
        }} className="btn-gold">
          + Add Service
        </button>
      </div>

      {services.length === 0 ? (
        <EmptyState title="No services listed" description="Add your first service offering to start getting bookings." icon={<Sparkles size={48} className="text-rose-200" />} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map(s => (
            <div key={s.id} className="card p-6 flex flex-col">
              {s.imageUrl && (
                <img src={s.imageUrl} alt={s.serviceName} className="w-full h-48 object-cover rounded-xl mb-4 border border-ethereal-border/50" />
              )}
              <h3 className="text-xl font-bold text-gray-800 mb-2">{s.serviceName}</h3>
              <p className="text-2xl font-bold text-gold-600 mb-4">₹{s.price}</p>
              <p className="text-gray-600 text-sm mb-6 flex-1">{s.description}</p>
              <div className="flex justify-end gap-4 pt-4 border-t border-gray-100">
                <button onClick={() => openEditModal(s)} className="text-gray-400 hover:text-gold-600 font-medium text-sm">Edit</button>
                <button onClick={() => handleDelete(s.id)} className="text-red-400 hover:text-red-600 font-medium text-sm">Remove</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingServiceId ? "Edit Service" : "Add New Service"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Service Name</label>
            <input required type="text" className="input-field" placeholder="e.g. Premium Photography Package"
              value={formData.serviceName} onChange={e => setFormData({...formData, serviceName: e.target.value})} />
          </div>
          <div>
            <label className="label">Category</label>
            <select required className="input-field" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
              <option value="">Select Category</option>
              <option value="Photography">Photography</option>
              <option value="Videography">Videography</option>
              <option value="Catering">Catering</option>
              <option value="Venue">Venue</option>
              <option value="Decoration">Decoration</option>
              <option value="Lighting">Lighting</option>
              <option value="DJ & Entertainment">DJ & Entertainment</option>
              <option value="Makeup">Makeup</option>
              <option value="Invitations">Invitations</option>
            </select>
          </div>
          <div>
            <label className="label">Price (₹)</label>
            <input required type="number" min="0" step="0.01" className="input-field"
              value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea required className="input-field min-h-[100px]" placeholder="Describe what's included..."
              value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
          </div>
          <div>
            <label className="label">Service Image</label>
            {formData.imageUrl && !imageFile && (
              <div className="mb-2">
                <img src={formData.imageUrl} alt="Current" className="w-16 h-16 rounded-md object-cover border" />
                <p className="text-xs text-gray-500 mt-1">Upload a new image to replace the current one.</p>
              </div>
            )}
            <input type="file" accept="image/*" className="input-field py-2 border rounded-md"
              onChange={e => setImageFile(e.target.files[0])} />
          </div>
          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={closeModal} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-gold">Save Service</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
