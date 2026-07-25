import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getVendorByUserId, createVendor, updateVendor } from '../../services/vendorService';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function VendorProfile() {
  const { user } = useAuth();
  const location = useLocation();
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(true);
  const [formData, setFormData] = useState({
    businessName: '', category: '', city: '', portfolioUrl: '', imageUrl: '',
    description: '', yearsOfExperience: '', contactPhone: '', contactEmail: '', 
    instagramUrl: '', facebookUrl: '', address: ''
  });
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    getVendorByUserId(user.id)
      .then(res => {
        setVendor(res.data);
        if (res.data) {
          setFormData({
            businessName: res.data.businessName || '',
            category: res.data.category || '',
          city: res.data.city || '',
          portfolioUrl: res.data.portfolioUrl || '',
          imageUrl: res.data.imageUrl || '',
          description: res.data.description || '',
          yearsOfExperience: res.data.yearsOfExperience || '',
          contactPhone: res.data.contactPhone || '',
          contactEmail: res.data.contactEmail || '',
          instagramUrl: res.data.instagramUrl || '',
          facebookUrl: res.data.facebookUrl || '',
          address: res.data.address || ''
        });
          setIsEditing(false);
        }
      })
      .catch(() => { setIsEditing(true); })
      .finally(() => setLoading(false));
  }, [user.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let currentImageUrl = formData.imageUrl;
      if (imageFile) {
        const uploadData = new FormData();
        uploadData.append('file', imageFile);
        const res = await api.post('/upload', uploadData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        currentImageUrl = res.data;
      }
      
      const payload = { ...formData, imageUrl: currentImageUrl };
      
      if (vendor) {
        const res = await updateVendor(vendor.id, payload);
        setVendor(res.data);
        setFormData({ ...formData, imageUrl: currentImageUrl });
        toast.success('Profile updated successfully!');
        setIsEditing(false);
      } else {
        const res = await createVendor({ ...payload, user: { id: user.id }, verified: false });
        toast.success('Profile created! Your account is now pending admin approval.');
        window.location.href = '/vendor/pending-approval';
        return; // Prevent further state updates on unmounted component
      }
    } catch (err) {
      toast.error('Error saving profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-4xl mx-auto pb-12">
      {location.state?.message && (
        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 mb-6 rounded-r">
          <p className="text-amber-800 text-sm font-medium">{location.state.message}</p>
        </div>
      )}
      
      <div className="flex justify-between items-center mb-8">
        <h1 className="page-title mb-0">{vendor ? 'Business Profile' : 'Set Up Business Profile'}</h1>
        {vendor && !isEditing && (
          <button type="button" onClick={() => setIsEditing(true)} className="btn-dark px-6 py-2 shadow-sm bg-gold-600 hover:bg-gold-700">
            Edit Profile
          </button>
        )}
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Section 1: Basic Information */}
        <div className="bg-white rounded-2xl p-8 border border-ethereal-border shadow-sm">
          <h2 className="text-xl font-display text-ethereal-text mb-6 pb-2 border-b border-gray-100">Basic Information</h2>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="label">Business Name <span className="text-red-500">*</span></label>
                <input disabled={!isEditing} required type="text" className="input-field disabled:opacity-60 disabled:bg-gray-50" value={formData.businessName} onChange={e => setFormData({...formData, businessName: e.target.value})} />
              </div>
              <div>
                <label className="label">Years of Experience</label>
                <input disabled={!isEditing} type="number" min="0" placeholder="e.g. 5" className="input-field disabled:opacity-60 disabled:bg-gray-50" value={formData.yearsOfExperience} onChange={e => setFormData({...formData, yearsOfExperience: e.target.value})} />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="label">Profile / Cover Image</label>
                <div className="flex items-center gap-4">
                  {formData.imageUrl && (
                    <img src={formData.imageUrl} alt="Profile" className="h-14 w-14 object-cover rounded-xl border shadow-sm" />
                  )}
                  {isEditing && (
                    <input type="file" accept="image/*" className="input-field py-2" onChange={e => setImageFile(e.target.files[0])} />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: About Business */}
        <div className="bg-white rounded-2xl p-8 border border-ethereal-border shadow-sm">
          <h2 className="text-xl font-display text-ethereal-text mb-6 pb-2 border-b border-gray-100">About the Business</h2>
          <div>
            <label className="label">Business Description & Biography</label>
            <textarea disabled={!isEditing} rows="5" className="input-field disabled:opacity-60 disabled:bg-gray-50" placeholder="Tell couples about your style, approach, and what makes your service special..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
            {isEditing && <p className="text-xs text-gray-500 mt-2">This is the first thing couples will read when they visit your profile.</p>}
          </div>
        </div>

        {/* Section 3: Contact & Location */}
        <div className="bg-white rounded-2xl p-8 border border-ethereal-border shadow-sm">
          <h2 className="text-xl font-display text-ethereal-text mb-6 pb-2 border-b border-gray-100">Contact & Location</h2>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="label">Contact Phone</label>
                <input disabled={!isEditing} type="tel" className="input-field disabled:opacity-60 disabled:bg-gray-50" placeholder="+1 (555) 000-0000" value={formData.contactPhone} onChange={e => setFormData({...formData, contactPhone: e.target.value})} />
              </div>
              <div>
                <label className="label">Business Email</label>
                <input disabled={!isEditing} type="email" className="input-field disabled:opacity-60 disabled:bg-gray-50" placeholder="contact@business.com" value={formData.contactEmail} onChange={e => setFormData({...formData, contactEmail: e.target.value})} />
              </div>
            </div>
            <div>
              <label className="label">Full Address / Studio Location</label>
              <input disabled={!isEditing} type="text" className="input-field mb-3 disabled:opacity-60 disabled:bg-gray-50" placeholder="123 Wedding Blvd, Suite 400" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
            </div>
            <div>
              <label className="label">City <span className="text-red-500">*</span></label>
              <input disabled={!isEditing} required type="text" className="input-field md:w-1/2 disabled:opacity-60 disabled:bg-gray-50" placeholder="e.g. New York, NY" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
            </div>
          </div>
        </div>

        {/* Section 4: Online Presence */}
        <div className="bg-white rounded-2xl p-8 border border-ethereal-border shadow-sm">
          <h2 className="text-xl font-display text-ethereal-text mb-6 pb-2 border-b border-gray-100">Online Presence</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="label">Website / Portfolio</label>
              <input disabled={!isEditing} type="url" className="input-field disabled:opacity-60 disabled:bg-gray-50" placeholder="https://yourwebsite.com" value={formData.portfolioUrl} onChange={e => setFormData({...formData, portfolioUrl: e.target.value})} />
            </div>
            <div>
              <label className="label">Instagram URL</label>
              <input disabled={!isEditing} type="url" className="input-field disabled:opacity-60 disabled:bg-gray-50" placeholder="https://instagram.com/yourhandle" value={formData.instagramUrl} onChange={e => setFormData({...formData, instagramUrl: e.target.value})} />
            </div>
            <div>
              <label className="label">Facebook URL</label>
              <input disabled={!isEditing} type="url" className="input-field disabled:opacity-60 disabled:bg-gray-50" placeholder="https://facebook.com/yourpage" value={formData.facebookUrl} onChange={e => setFormData({...formData, facebookUrl: e.target.value})} />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4 pb-12 gap-4">
          {!isEditing ? (
            <button type="button" onClick={() => setIsEditing(true)} className="btn-dark px-12 py-4 text-lg w-full md:w-auto shadow-lg shadow-black/10">
              Edit Profile
            </button>
          ) : (
            <button type="submit" disabled={saving} className="btn-dark px-12 py-4 text-lg w-full md:w-auto shadow-lg shadow-black/10 bg-gold-600 hover:bg-gold-700">
              {saving ? 'Saving Profile...' : 'Save Profile Details'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
