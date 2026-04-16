import React, { useState } from 'react';
import ParcelForm from '../components/ParcelForm';
import { api } from '../services/api';
import { CheckCircle, AlertCircle } from 'lucide-react';

const CreateParcel = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const handleSubmit = async (parcelData) => {
    setLoading(true);
    setMessage('');

    try {
      // Transform data to match Lambda API expectations
      const lambdaPayload = {
        customer: parcelData.customerName,
        status: 'pending', // Default status for new parcels
        phone: parcelData.phone,
        email: parcelData.email,
        address: parcelData.address,
        description: parcelData.description
      };

      await api.createParcel(lambdaPayload);

      setMessage('Parcel created successfully!');
      setMessageType('success');

    } catch (error) {
      console.error('Create parcel error:', error);
      const errorMessage =
        error?.message?.includes('API error')
          ? error.message
          : 'Failed to create parcel. Please try again.';

      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Create New Parcel</h1>
        <p className="text-gray-600 mt-2">Enter the parcel details to create a new shipment.</p>
      </div>

      {message && (
        <div className={`mb-6 p-4 rounded-lg flex items-center ${
          messageType === 'success' 
            ? 'bg-green-50 text-green-700 border border-green-200' 
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {messageType === 'success' ? (
            <CheckCircle className="h-5 w-5 mr-2" />
          ) : (
            <AlertCircle className="h-5 w-5 mr-2" />
          )}
          {message}
        </div>
      )}

      <div className="bg-gray-50 rounded-lg p-6">
        <ParcelForm onSubmit={handleSubmit} />
      </div>

      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 flex items-center space-x-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span>Creating parcel...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateParcel;
