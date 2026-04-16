import React, { useState, useEffect } from 'react';
import { Package, CheckCircle, Clock, Truck, AlertCircle } from 'lucide-react';
import { api } from '../services/api';

const StatusUpdate = ({ onUpdate }) => {
  const [parcels, setParcels] = useState([]);
  const [selectedParcel, setSelectedParcel] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // NEW STATES
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const statuses = [
    { value: 'received', label: 'Received at Warehouse', icon: Package, color: 'blue' },
    { value: 'out-for-delivery', label: 'Out for Delivery', icon: Truck, color: 'yellow' },
    { value: 'delivered', label: 'Delivered', icon: CheckCircle, color: 'green' },
    { value: 'pending', label: 'Pending', icon: Clock, color: 'gray' },
  ];

  useEffect(() => {
    const fetchParcels = async () => {
      try {
        const parcelsData = await api.getParcels();

        let parsedData = parcelsData;
        if (typeof parcelsData === 'string') {
          try {
            parsedData = JSON.parse(parcelsData);
          } catch (parseError) {
            setError('Failed to load parcels: Invalid response format');
            return;
          }
        }

        if (Array.isArray(parsedData)) {
          setParcels(parsedData);
        } else {
          setError('Failed to load parcels: Invalid data format');
        }
      } catch (err) {
        console.error('Error fetching parcels:', err);
        setError('Failed to load parcels: ' + err.message);
      }
    };

    fetchParcels();
  }, []);

  // FILTER LOGIC
  const filteredParcels = parcels.filter(parcel =>
    parcel.delivery_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    parcel.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    parcel.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedParcel || !selectedStatus) return;

    setLoading(true);
    try {
      await onUpdate(selectedParcel, selectedStatus);
      setSelectedParcel('');
      setSelectedStatus('');
      setSearchTerm('');
    } catch (error) {
      console.error('Error updating status:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center">
        <AlertCircle className="mr-2 h-6 w-6 text-blue-600" />
        Update Parcel Status
      </h2>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* SEARCH BAR DROPDOWN */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Parcel
          </label>

          <div className="relative">
            <input
              type="text"
              placeholder="Search parcel..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            {showDropdown && searchTerm && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-md max-h-60 overflow-y-auto">
                {filteredParcels.map((parcel) => (
                  <div
                    key={parcel.delivery_id}
                    onClick={() => {
                      setSelectedParcel(parcel.delivery_id);
                      setSearchTerm(parcel.delivery_id);
                      setShowDropdown(false);
                    }}
                    className="px-4 py-2 cursor-pointer hover:bg-gray-100"
                  >
                    {parcel.delivery_id} - {parcel.customer} ({parcel.status})
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* STATUS */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            New Status
          </label>
          <div className="grid grid-cols-2 gap-3">
            {statuses.map((status) => {
              const Icon = status.icon;
              return (
                <label
                  key={status.value}
                  className={`
                    relative flex items-center p-3 border-2 rounded-lg cursor-pointer transition-all
                    ${selectedStatus === status.value
                      ? `border-${status.color}-500 bg-${status.color}-50`
                      : 'border-gray-200 hover:border-gray-300'
                    }
                  `}
                >
                  <input
                    type="radio"
                    name="status"
                    value={status.value}
                    checked={selectedStatus === status.value}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="sr-only"
                  />
                  <Icon className={`h-5 w-5 mr-2 text-${status.color}-600`} />
                  <span className="text-sm font-medium">{status.label}</span>
                </label>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !selectedParcel || !selectedStatus}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading ? 'Updating...' : 'Update Status'}
        </button>
      </form>

      {selectedParcel && selectedStatus && (
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-medium text-blue-900 mb-2">Status Preview</h3>
          <p className="text-sm text-blue-700">
            Parcel {selectedParcel} will be updated to: <strong>{selectedStatus}</strong>
          </p>
        </div>
      )}
    </div>
  );
};

export default StatusUpdate;