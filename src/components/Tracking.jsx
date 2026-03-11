import React, { useState } from 'react';
import { Search, Package, CheckCircle, Truck, Clock, MapPin, User, Calendar } from 'lucide-react';

const Tracking = () => {
  const [parcelId, setParcelId] = useState('');
  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!parcelId) return;

    setLoading(true);
    setError('');
    
    try {
      // Mock tracking data for demonstration
      const mockData = {
        id: parcelId,
        customerName: 'John Doe',
        email: 'john.doe@example.com',
        phone: '+1234567890',
        deliveryAddress: '123 Main St, City, State 12345',
        description: 'Electronics Package',
        currentStatus: 'out-for-delivery',
        estimatedDelivery: '2024-01-16 3:00 PM',
        timeline: [
          {
            timestamp: '2024-01-14 09:00 AM',
            status: 'Order Placed',
            description: 'Package order has been received',
            icon: Package,
            color: 'blue'
          },
          {
            timestamp: '2024-01-14 2:30 PM',
            status: 'Received at Warehouse',
            description: 'Package has been received at our warehouse facility',
            icon: Package,
            color: 'blue'
          },
          {
            timestamp: '2024-01-15 10:00 AM',
            status: 'Out for Delivery',
            description: 'Package is out for delivery with agent Mike Wilson',
            icon: Truck,
            color: 'yellow'
          },
          {
            timestamp: '2024-01-16 3:00 PM',
            status: 'Estimated Delivery',
            description: 'Package expected to be delivered',
            icon: Clock,
            color: 'gray'
          }
        ]
      };

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setTrackingData(mockData);
    } catch (err) {
      setError('Unable to track parcel. Please check the parcel ID and try again.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered':
        return 'text-green-600 bg-green-100';
      case 'out-for-delivery':
        return 'text-yellow-600 bg-yellow-100';
      case 'received':
        return 'text-blue-600 bg-blue-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Search Form */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center">
          <Package className="mr-2 h-6 w-6 text-blue-600" />
          Track Your Parcel
        </h2>
        
        <form onSubmit={handleTrack} className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={parcelId}
              onChange={(e) => setParcelId(e.target.value)}
              className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter parcel ID (e.g., PAR001)"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? 'Tracking...' : 'Track Parcel'}
          </button>
        </form>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}
      </div>

      {/* Tracking Results */}
      {trackingData && (
        <div className="space-y-6">
          {/* Parcel Details */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Parcel Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-500">Parcel ID</div>
                <div className="font-medium">{trackingData.id}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Current Status</div>
                <div className="mt-1">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(trackingData.currentStatus)}`}>
                    {trackingData.currentStatus.replace('-', ' ').toUpperCase()}
                  </span>
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Customer</div>
                <div className="font-medium">{trackingData.customerName}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Estimated Delivery</div>
                <div className="font-medium">{trackingData.estimatedDelivery}</div>
              </div>
              <div className="md:col-span-2">
                <div className="text-sm text-gray-500">Delivery Address</div>
                <div className="font-medium flex items-start">
                  <MapPin className="h-4 w-4 mr-1 mt-0.5 text-gray-400" />
                  {trackingData.deliveryAddress}
                </div>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Delivery Timeline</h3>
            <div className="space-y-4">
              {trackingData.timeline.map((event, index) => {
                const Icon = event.icon;
                return (
                  <div key={index} className="flex items-start space-x-3">
                    <div className={`flex-shrink-0 p-2 rounded-full bg-${event.color}-100`}>
                      <Icon className={`h-5 w-5 text-${event.color}-600`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div className="font-medium text-gray-900">{event.status}</div>
                        <div className="text-sm text-gray-500">{event.timestamp}</div>
                      </div>
                      <div className="text-sm text-gray-600 mt-1">{event.description}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tracking;
