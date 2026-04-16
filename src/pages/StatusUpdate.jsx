import React, { useState, useEffect } from 'react';
import StatusUpdate from '../components/StatusUpdate';
import { api } from '../services/api';
import { CheckCircle, AlertCircle, Search, X } from 'lucide-react';

const StatusUpdatePage = () => {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedParcel, setSelectedParcel] = useState('');

  // Fetch parcels when component mounts
  useEffect(() => {
    const fetchParcels = async () => {
      try {
        const parcelsData = await api.getParcels();
        
        // Handle string response
        let parsedData = parcelsData;
        if (typeof parcelsData === 'string') {
          try {
            parsedData = JSON.parse(parcelsData);
          } catch (parseError) {
            console.error('Failed to parse parcels data:', parseError);
            parsedData = [];
          }
        }
        
        setParcels(parsedData || []);
      } catch (error) {
        console.error('Error fetching parcels:', error);
      }
    };

    fetchParcels();
  }, []);

  const handleUpdate = async (parcelId, status) => {
    setLoading(true);
    setMessage('');
    setSelectedParcel('');
    setShowDropdown(false);
    setSearchTerm('');
    
    try {
      // Call real API to update status
      await api.updateParcelStatus(parcelId, status);
      
      setMessage(`Parcel ${parcelId} status updated successfully!`);
      setMessageType('success');
    } catch (error) {
      console.error('Status update error:', error);
      setMessage(error.message || 'Failed to update status. Please try again.');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Update Parcel Status</h1>
        <p className="text-gray-600 mt-2">Update the delivery status of parcels in the system.</p>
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
        <StatusUpdate onUpdate={handleUpdate} />
      </div>

      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 flex items-center space-x-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span>Updating status...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default StatusUpdatePage;
