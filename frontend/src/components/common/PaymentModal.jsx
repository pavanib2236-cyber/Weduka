import React, { useState } from 'react';
import api from '../../services/api';

const PaymentModal = ({ booking, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePay = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/payment/mock', {
        bookingId: booking.id,
        amount: booking.vendorService.price
      });
      onSuccess(res.data);
    } catch (err) {
      console.error(err);
      setError('Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!booking) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
        <h2 className="text-2xl font-semibold mb-4 text-gray-800">Complete Payment</h2>
        
        <div className="mb-4 bg-gray-50 p-4 rounded text-gray-700">
          <p><strong>Service:</strong> {booking.vendorService.serviceName}</p>
          <p><strong>Vendor:</strong> {booking.vendorService.vendor.businessName}</p>
          <p className="text-xl font-bold mt-2 text-rose-600">Total: ₹{booking.vendorService.price}</p>
        </div>

        {error && <p className="text-red-500 mb-4">{error}</p>}

        <form onSubmit={handlePay} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Card Number (Mock)</label>
            <input type="text" required placeholder="XXXX XXXX XXXX XXXX" className="mt-1 block w-full px-3 py-2 border rounded-md" />
          </div>
          <div className="flex space-x-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700">Expiry Date</label>
              <input type="text" required placeholder="MM/YY" className="mt-1 block w-full px-3 py-2 border rounded-md" />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700">CVV</label>
              <input type="text" required placeholder="123" className="mt-1 block w-full px-3 py-2 border rounded-md" />
            </div>
          </div>
          
          <div className="flex justify-end space-x-2 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 border rounded-md text-gray-600 hover:bg-gray-100">Cancel</button>
            <button type="submit" disabled={loading} className="px-4 py-2 bg-rose-600 text-white rounded-md hover:bg-rose-700 disabled:opacity-50">
              {loading ? 'Processing...' : 'Pay Now'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PaymentModal;
