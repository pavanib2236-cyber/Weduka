import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Users as UsersIcon, User, Store, Shield, X, CheckCircle, MapPin, Phone, Mail, Globe } from 'lucide-react';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterRole, setFilterRole] = useState('ALL');
  const [selectedVendor, setSelectedVendor] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const [uRes, vRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/vendor')
      ]);
      setUsers(uRes.data);
      setVendors(vRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveVendor = async (vendorId) => {
    if (window.confirm('Approve this vendor? They will be granted full access to the platform.')) {
      try {
        await api.put(`/vendor/${vendorId}/approve`);
        fetchUsers();
        if (selectedVendor && selectedVendor.id === vendorId) {
          setSelectedVendor(null);
        }
      } catch (err) {
        toast.error('Failed to approve vendor');
      }
    }
  };

  const handleRevokeVendor = async (vendorId) => {
    if (window.confirm('Revoke access for this vendor? They will be locked out of their dashboard.')) {
      try {
        await api.put(`/vendor/${vendorId}/revoke`);
        fetchUsers();
        if (selectedVendor && selectedVendor.id === vendorId) {
          setSelectedVendor(null);
        }
      } catch (err) {
        toast.error('Failed to revoke vendor');
      }
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this user? This will cascade and delete all their associated data.')) {
      try {
        await api.delete(`/users/${id}`);
        fetchUsers();
      } catch (err) {
        toast.error('Failed to delete user');
      }
    }
  };

  if (loading) return <LoadingSpinner />;

  // Derived Metadata
  const customersCount = users.filter(u => u.role?.name === 'CUSTOMER').length;
  const vendorsCount = users.filter(u => u.role?.name === 'VENDOR').length;
  const adminsCount = users.filter(u => u.role?.name === 'ADMIN').length;
  
  const filteredUsers = filterRole === 'ALL' 
    ? users 
    : users.filter(u => u.role?.name === filterRole);

  return (
    <div className="space-y-8 animate-fade-in max-w-7xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-ethereal-dark tracking-tight mb-2">User Directory</h1>
          <p className="text-ethereal-subtext text-lg">Manage platform access, roles, and user metadata</p>
        </div>
      </div>

      {/* Metadata Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white/70 backdrop-blur-md p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Total Users</p>
            <p className="text-3xl font-display font-bold text-gray-800">{users.length}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500"><UsersIcon size={20} /></div>
        </div>
        <div className="bg-white/70 backdrop-blur-md p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Customers</p>
            <p className="text-3xl font-display font-bold text-rose-600">{customersCount}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center text-rose-500"><User size={20} /></div>
        </div>
        <div className="bg-white/70 backdrop-blur-md p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Vendors</p>
            <p className="text-3xl font-display font-bold text-gold-600">{vendorsCount}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-gold-50 flex items-center justify-center text-gold-500"><Store size={20} /></div>
        </div>
        <div className="bg-white/70 backdrop-blur-md p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Admins</p>
            <p className="text-3xl font-display font-bold text-purple-600">{adminsCount}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-purple-500"><Shield size={20} /></div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {['ALL', 'CUSTOMER', 'VENDOR', 'ADMIN'].map(role => (
          <button 
            key={role}
            onClick={() => setFilterRole(role)}
            className={`px-5 py-2 rounded-full text-sm font-bold transition-all duration-300 ${
              filterRole === role 
                ? 'bg-ethereal-dark text-white shadow-md' 
                : 'bg-white/80 text-gray-500 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {role === 'ALL' ? 'All Users' : role + 'S'}
          </button>
        ))}
      </div>

      <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-widest">User ID</th>
                <th className="py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-widest">Profile</th>
                <th className="py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-widest">Role</th>
                <th className="py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-widest">Status</th>
                <th className="py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-gray-500 italic">No users found for this role.</td>
                </tr>
              ) : (
                filteredUsers.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="py-4 px-6 text-sm text-gray-400 font-mono">#{u.id.toString().padStart(4, '0')}</td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center font-bold text-gray-600 shadow-inner">
                          {u.fullName?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">{u.fullName}</p>
                          <p className="text-xs text-gray-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1 text-[10px] uppercase tracking-widest rounded-full font-bold border ${
                        u.role?.name === 'ADMIN' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                        u.role?.name === 'VENDOR' ? 'bg-gold-50 text-gold-700 border-gold-200' :
                        'bg-rose-50 text-rose-700 border-rose-200'
                      }`}>
                        {u.role?.name}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-1.5">
                        {u.role?.name === 'VENDOR' ? (
                          (() => {
                            const v = vendors.find(ven => ven.user?.id === u.id);
                            if (!v) {
                              return <><span className="w-2 h-2 rounded-full bg-gray-400"></span><span className="text-xs font-medium text-gray-500">No Profile</span></>;
                            }
                            if (v.verified) {
                              return <><span className="w-2 h-2 rounded-full bg-green-500"></span><span className="text-xs font-medium text-gray-600">Active</span></>;
                            }
                            return <><span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span><span className="text-xs font-medium text-amber-600">Pending</span></>;
                          })()
                        ) : (
                          <><span className="w-2 h-2 rounded-full bg-green-500"></span><span className="text-xs font-medium text-gray-600">Active</span></>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex justify-end gap-2 items-center">
                        {u.role?.name === 'VENDOR' && (() => {
                          const v = vendors.find(ven => ven.user?.id === u.id);
                          if (v) {
                            return (
                              <button onClick={() => setSelectedVendor(v)} className="bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors">
                                View Profile
                              </button>
                            );
                          }
                          return null;
                        })()}
                        {u.role?.name === 'VENDOR' && (() => {
                          const v = vendors.find(ven => ven.user?.id === u.id);
                          if (v && !v.verified) {
                            return (
                              <button onClick={() => handleApproveVendor(v.id)} className="bg-green-50 text-green-600 hover:bg-green-100 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors">
                                Approve
                              </button>
                            );
                          }
                          if (v && v.verified) {
                            return (
                              <button onClick={() => handleRevokeVendor(v.id)} className="bg-orange-50 text-orange-600 hover:bg-orange-100 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors">
                                Revoke
                              </button>
                            );
                          }
                          return null;
                        })()}
                        <button 
                          onClick={() => handleDelete(u.id)} 
                          className="opacity-0 group-hover:opacity-100 transition-opacity bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg text-xs font-bold"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Vendor Profile Modal */}
      {selectedVendor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gray-50/50">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gray-100 flex-shrink-0 shadow-sm border border-gray-200">
                  {selectedVendor.imageUrl ? (
                    <img src={selectedVendor.imageUrl} alt={selectedVendor.businessName} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 font-bold text-2xl">
                      {selectedVendor.businessName?.charAt(0)}
                    </div>
                  )}
                </div>
                <div>
                  <h2 className="text-2xl font-display font-bold text-gray-900">{selectedVendor.businessName}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="px-2 py-0.5 bg-gray-200 text-gray-700 text-[10px] font-bold uppercase tracking-widest rounded-full">
                      {selectedVendor.category || 'Vendor'}
                    </span>
                    {!selectedVendor.verified && (
                      <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-[10px] font-bold uppercase tracking-widest rounded-full animate-pulse">
                        Pending Approval
                      </span>
                    )}
                    {selectedVendor.verified && (
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-bold uppercase tracking-widest rounded-full">
                        Verified Active
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setSelectedVendor(null)}
                className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-900 hover:bg-gray-50 transition-colors shadow-sm"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* Description */}
              <div>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">About Business</h3>
                <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
                  {selectedVendor.description || <span className="text-gray-400 italic">No description provided</span>}
                </p>
              </div>

              {/* Grid Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-5 bg-gray-50 rounded-xl border border-gray-100">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-500"><MapPin size={16} /></div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Location</p>
                      <p className="text-sm font-medium text-gray-900">{selectedVendor.city || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-500"><Phone size={16} /></div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Contact Phone</p>
                      <p className="text-sm font-medium text-gray-900">{selectedVendor.contactPhone || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-500"><Mail size={16} /></div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Contact Email</p>
                      <p className="text-sm font-medium text-gray-900 break-all">{selectedVendor.contactEmail || 'N/A'}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-500"><Store size={16} /></div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Experience</p>
                      <p className="text-sm font-medium text-gray-900">{selectedVendor.yearsOfExperience ? `${selectedVendor.yearsOfExperience} Years` : 'N/A'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-pink-500"><Globe size={16} /></div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Instagram</p>
                      {selectedVendor.instagramUrl ? (
                        <a href={selectedVendor.instagramUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-blue-600 hover:underline break-all">Link</a>
                      ) : (
                        <p className="text-sm font-medium text-gray-900">N/A</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-blue-600"><Globe size={16} /></div>
                    <div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Facebook</p>
                      {selectedVendor.facebookUrl ? (
                        <a href={selectedVendor.facebookUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-blue-600 hover:underline break-all">Link</a>
                      ) : (
                        <p className="text-sm font-medium text-gray-900">N/A</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Address */}
              {selectedVendor.address && (
                <div>
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Full Address</h3>
                  <p className="text-gray-700 text-sm">{selectedVendor.address}</p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-gray-100 bg-white flex items-center justify-end gap-3">
              <button 
                onClick={() => setSelectedVendor(null)}
                className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-100 transition-colors"
              >
                Close
              </button>
              {!selectedVendor.verified && (
                <button 
                  onClick={() => handleApproveVendor(selectedVendor.id)}
                  className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-green-500/20 transition-all transform hover:-translate-y-0.5"
                >
                  <CheckCircle size={18} />
                  Approve Vendor
                </button>
              )}
              {selectedVendor.verified && (
                <button 
                  onClick={() => handleRevokeVendor(selectedVendor.id)}
                  className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-orange-500/20 transition-all transform hover:-translate-y-0.5"
                >
                  <X size={18} />
                  Revoke Access
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
