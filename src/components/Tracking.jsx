import React, { useState } from 'react';
import { Search, Package, CheckCircle, Truck, Clock, MapPin, User, Calendar } from 'lucide-react';
import { api } from '../services/api';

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
      // Fetch real tracking data from API
      const parcelData = await api.getParcelById(parcelId);
      console.log('🔍 Raw API Response:', parcelData);
      console.log('🔍 Type of parcelData:', typeof parcelData);
      
      // Parse if it's a string
      let parsedData = parcelData;
      if (typeof parcelData === 'string') {
        console.log('🔧 Parsing string data...');
        try {
          parsedData = JSON.parse(parcelData);
          console.log('🔧 Successfully parsed:', parsedData);
        } catch (parseError) {
          console.error('❌ Failed to parse parcel data:', parseError);
          setError('Failed to parse parcel data. Please try again.');
          return;
        }
      }
      
      console.log('🔍 Final parsedData:', parsedData);
      console.log('🔍 parsedData.customer:', parsedData?.customer);
      
      if (!parsedData) {
        setError('Parcel not found. Please check the parcel ID and try again.');
        return;
      }

      // Transform API data to tracking format
      const trackingData = {
        id: parsedData.delivery_id || parcelId,
        customerName: parsedData.customer || 'Unknown',
        email: parsedData.email || '',
        phone: parsedData.phone || '',
        deliveryAddress: parsedData.address || '',
        description: parsedData.description || '',
        currentStatus: parsedData.status || 'pending',
        createdAt: parsedData.createdAt || new Date().toISOString(),
        timeline: generateTimeline(parsedData.status || 'pending', parsedData.createdAt || new Date().toISOString())
      };

      console.log('🔄 Transformed trackingData:', trackingData);
      setTrackingData(trackingData);
    } catch (err) {
      console.error('Tracking error:', err);
      setError(err.message || 'Unable to track parcel. Please check the parcel ID and try again.');
    } finally {
      setLoading(false);
    }
  };

  // Generate timeline based on status
  const generateTimeline = (status, createdAt) => {
    const timeline = [];
    
    // Order placed
    timeline.push({
      timestamp: new Date(createdAt).toLocaleString(),
      status: 'Order Placed',
      description: 'Package order has been received',
      icon: Package,
      color: 'blue',
      completed: true
    });

    // Received at warehouse
    if (['received', 'out-for-delivery', 'delivered'].includes(status)) {
      timeline.push({
        timestamp: new Date(new Date(createdAt).getTime() + 2 * 60 * 60 * 1000).toLocaleString(),
        status: 'Received at Warehouse',
        description: 'Package has been received at our warehouse facility',
        icon: Package,
        color: 'blue',
        completed: true
      });
    }

    // Out for delivery
    if (['out-for-delivery', 'delivered'].includes(status)) {
      timeline.push({
        timestamp: new Date(new Date(createdAt).getTime() + 24 * 60 * 60 * 1000).toLocaleString(),
        status: 'Out for Delivery',
        description: 'Package is out for delivery',
        icon: Truck,
        color: 'yellow',
        completed: true
      });
    }

    // Delivered
    if (status === 'delivered') {
      timeline.push({
        timestamp: new Date(new Date(createdAt).getTime() + 48 * 60 * 60 * 1000).toLocaleString(),
        status: 'Delivered',
        description: 'Package has been successfully delivered',
        icon: CheckCircle,
        color: 'green',
        completed: true
      });
    } else if (status === 'out-for-delivery') {
      timeline.push({
        timestamp: 'Expected within 24 hours',
        status: 'Estimated Delivery',
        description: 'Package expected to be delivered within 24 hours',
        icon: Clock,
        color: 'gray',
        completed: false
      });
    } else {
      timeline.push({
        timestamp: 'To be scheduled',
        status: 'Pending',
        description: 'Package is pending processing',
        icon: Clock,
        color: 'gray',
        completed: false
      });
    }

    return timeline;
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
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(trackingData.currentStatus || 'pending')}`}>
                    {(trackingData.currentStatus || 'pending').replace('-', ' ').toUpperCase()}
                  </span>
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Customer</div>
                <div className="font-medium">{trackingData.customerName}</div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Estimated Delivery</div>
                <div className="font-medium">{trackingData.estimatedDelivery || 'To be scheduled'}</div>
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
                const getColorClasses = (color) => {
                  switch (color) {
                    case 'blue': return 'bg-blue-100 text-blue-600';
                    case 'yellow': return 'bg-yellow-100 text-yellow-600';
                    case 'green': return 'bg-green-100 text-green-600';
                    case 'gray': return 'bg-gray-100 text-gray-600';
                    default: return 'bg-gray-100 text-gray-600';
                  }
                };
                
                return (
                  <div key={index} className={`flex items-start space-x-3 ${!event.completed ? 'opacity-50' : ''}`}>
                    <div className={`flex-shrink-0 p-2 rounded-full ${getColorClasses(event.color)}`}>
                      <Icon className="h-5 w-5" />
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
