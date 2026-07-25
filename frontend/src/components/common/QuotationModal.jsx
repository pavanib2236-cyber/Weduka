import { useState, useEffect } from 'react';
import api from '../../services/api';
import Modal from './Modal';
import LoadingSpinner from './LoadingSpinner';

export default function QuotationModal({ isOpen, onClose, wedding }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && wedding) {
      api.get(`/booking/wedding/${wedding.id}`)
        .then(res => {
          setBookings(res.data.filter(b => b.status === 'PAID' || b.status === 'ACCEPTED'));
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [isOpen, wedding]);

  const handlePrint = () => {
    const printContent = document.getElementById('quotation-print-area').innerHTML;
    const originalContent = document.body.innerHTML;
    document.body.innerHTML = printContent;
    window.print();
    document.body.innerHTML = originalContent;
    window.location.reload();
  };

  if (!isOpen) return null;

  const totalAmount = bookings.reduce((sum, b) => sum + (b.vendorService?.price || 0), 0);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Wedding Quotation">
      {loading ? <LoadingSpinner /> : (
        <div className="p-4">
          <div id="quotation-print-area" className="bg-white p-6 rounded border border-gray-200 text-gray-800">
            <div className="text-center border-b pb-4 mb-4">
              <h2 className="text-2xl font-display text-ethereal-dark">Quotation & Invoice</h2>
              <p className="text-sm text-gray-500">For {wedding.title}</p>
              <p className="text-sm text-gray-500">Event Date: {new Date(wedding.weddingDate).toLocaleDateString()}</p>
            </div>
            
            <div className="mb-6">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-gray-300">
                    <th className="py-2 font-semibold">Service</th>
                    <th className="py-2 font-semibold">Vendor</th>
                    <th className="py-2 font-semibold">Status</th>
                    <th className="py-2 font-semibold text-right">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(b => (
                    <tr key={b.id} className="border-b border-gray-100">
                      <td className="py-3">{b.vendorService?.serviceName}</td>
                      <td className="py-3">{b.vendorService?.vendor?.businessName}</td>
                      <td className="py-3 text-xs uppercase font-medium">{b.status}</td>
                      <td className="py-3 text-right">${b.vendorService?.price}</td>
                    </tr>
                  ))}
                  {bookings.length === 0 && (
                    <tr>
                      <td colSpan="4" className="py-4 text-center text-gray-500">No accepted or paid bookings yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            
            <div className="flex justify-end pt-4 border-t border-gray-300">
              <div className="text-right">
                <p className="text-gray-500 text-sm mb-1">Total Amount</p>
                <p className="text-2xl font-bold text-ethereal-dark">${totalAmount.toFixed(2)}</p>
              </div>
            </div>
          </div>
          
          <div className="mt-6 flex justify-end">
            <button onClick={handlePrint} className="btn-gold flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
              Download PDF / Print
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
