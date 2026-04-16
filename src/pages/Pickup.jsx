import React, { useState, useEffect } from 'react';
import PickupForm from '../components/PickupForm';
import { api } from '../services/api';
import { CheckCircle, AlertCircle, List } from 'lucide-react';

const Pickup = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [showRequests, setShowRequests] = useState(false);
  const [pickupRequests, setPickupRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(false);

  // Fetch real pickup requests
  useEffect(() => {
    const fetchPickupRequests = async () => {
      try {
        setRequestsLoading(true);
        const requestsData = await api.getPickupRequests();
        
        // Handle string response
        let parsedData = requestsData;
        if (typeof requestsData === 'string') {
          try {
            parsedData = JSON.parse(requestsData);
          } catch (parseError) {
            console.error('Failed to parse pickup requests:', parseError);
            parsedData = [];
          }
        }
        
        setPickupRequests(parsedData || []);
      } catch (error) {
        console.error('Error fetching pickup requests:', error);
      } finally {
        setRequestsLoading(false);
      }
    };

    fetchPickupRequests();
  }, []);

  const handleSubmit = async (pickupData) => {
    setLoading(true);
    setMessage('');

    try {
      console.log(' Submitting pickup data:', pickupData);
      
      // Call real API to create pickup request
      const response = await api.createPickupRequest(pickupData);
      console.log(' Pickup creation response:', response);
      
      setMessage('Pickup request scheduled successfully!');
      setMessageType('success');
      
      // Refresh pickup requests list
      const requestsData = await api.getPickupRequests();
      let parsedData = requestsData;
      if (typeof requestsData === 'string') {
        try {
          parsedData = JSON.parse(requestsData);
        } catch (parseError) {
          parsedData = [];
        }
      }
      setPickupRequests(parsedData || []);
      
    } catch (error) {
      console.error(' Pickup creation error:', error);
      console.error(' Error details:', error.message);
      
      // Show more specific error message
      let errorMessage = 'Failed to schedule pickup. Please try again.';
      if (error.message) {
        if (error.message.includes('400')) {
          errorMessage = 'Invalid pickup data. Please check all fields.';
        } else if (error.message.includes('500')) {
          errorMessage = 'Server error. Please try again later.';
        } else {
          errorMessage = error.message;
        }
      }
      
      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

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
                {requestsLoading ? (
                  <div className="flex items-center justify-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                    <span className="ml-2 text-sm text-gray-500">Loading requests...</span>
                  </div>
                ) : pickupRequests.length === 0 ? (
                  <div className="text-center py-4 text-gray-500">
                    <div className="text-sm">No pickup requests found</div>
                  </div>
                ) : (
                  pickupRequests.map((request) => (
                    <div key={request.id || request.pickup_id} className="border border-gray-200 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-900">{request.id || request.pickup_id}</span>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                          {request.status}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600">
                        <div className="font-medium">{request.customerName || request.customer}</div>
                        <div className="text-xs text-gray-500 mt-1">{request.pickupAddress || request.address}</div>
                        <div className="text-xs text-gray-500 mt-1">{request.pickupDate} {request.pickupTime}</div>
                        <div className="text-xs text-gray-500 mt-1">Agent: {request.agent || 'Not Assigned'}</div>
                      </div>
                    </div>
                  ))
                )}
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