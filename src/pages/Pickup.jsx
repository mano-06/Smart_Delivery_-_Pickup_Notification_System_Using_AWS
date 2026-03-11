import React, { useState } from 'react';
import PickupForm from '../components/PickupForm';
import { api } from '../services/api';
import { CheckCircle, AlertCircle, List } from 'lucide-react';
 
const Pickup = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [showRequests, setShowRequests] = useState(false);
 
  const handleSubmit = async (pickupData) => {
    setLoading(true);
    setMessage('');
 
    try {
      // In a real app, this would call the API
      // await api.createPickupRequest(pickupData);
 
      // Mock successful creation
      await new Promise(resolve => setTimeout(resolve, 1500));
 
      setMessage('Pickup request scheduled successfully!');
      setMessageType('success');
    } catch (error) {
      setMessage('Failed to schedule pickup. Please try again.');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };
 
  const mockPickupRequests = [
    {
      id: 'PU001',
      customerName: 'John Doe',
      pickupAddress: '123 Main St, City, State',
      pickupTime: '2024-01-15 10:00 AM',
      status: 'pending',
      agent: 'Not Assigned'
    },
    {
      id: 'PU002',
      customerName: 'Jane Smith',
      pickupAddress: '456 Oak Ave, City, State',
      pickupTime: '2024-01-15 2:00 PM',
      status: 'assigned',
      agent: 'Mike Wilson'
    },
    {
      id: 'PU003',
      customerName: 'Bob Johnson',
      pickupAddress: '789 Pine Rd, City, State',
      pickupTime: '2024-01-16 9:00 AM',
      status: 'completed',
      agent: 'Sarah Davis'
    },
  ];
 
  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 bg-green-100';
      case 'assigned':
        return 'text-blue-600 bg-blue-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };
 
  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Pickup Management</h1>
        <p className="text-gray-600 mt-2">Schedule and manage pickup requests.</p>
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
 
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pickup Form */}
        <div className="lg:col-span-2">
          <div className="bg-gray-50 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Schedule New Pickup</h2>
            <PickupForm onSubmit={handleSubmit} />
          </div>
        </div>
 
        {/* Recent Pickup Requests */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center">
                <List className="h-5 w-5 mr-2 text-blue-600" />
                Recent Requests
              </h2>
              <button
                onClick={() => setShowRequests(!showRequests)}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                {showRequests ? 'Hide' : 'Show'}
              </button>
            </div>
 
            {showRequests && (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {mockPickupRequests.map((request) => (
                  <div key={request.id} className="border border-gray-200 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-900">{request.id}</span>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                        {request.status}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600">
                      <div className="font-medium">{request.customerName}</div>
                      <div className="text-xs text-gray-500 mt-1">{request.pickupAddress}</div>
                      <div className="text-xs text-gray-500 mt-1">{request.pickupTime}</div>
                      <div className="text-xs text-gray-500 mt-1">Agent: {request.agent}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
 
      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 flex items-center space-x-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span>Scheduling pickup...</span>
          </div>
        </div>
      )}
    </div>
  );
};
 
export default Pickup;