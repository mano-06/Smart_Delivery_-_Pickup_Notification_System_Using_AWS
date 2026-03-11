import React, { useState, useEffect } from 'react';
import { Users, UserCheck, MapPin, Clock, CheckCircle } from 'lucide-react';

const AgentAssign = ({ onAssign }) => {
  const [pickupRequests, setPickupRequests] = useState([]);
  const [agents, setAgents] = useState([]);
  const [selectedPickup, setSelectedPickup] = useState('');
  const [selectedAgent, setSelectedAgent] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Mock data for demonstration
    setPickupRequests([
      {
        id: 'PU001',
        customerName: 'John Doe',
        pickupAddress: '123 Main St, City, State',
        pickupTime: '2024-01-15 10:00 AM',
        status: 'pending'
      },
      {
        id: 'PU002',
        customerName: 'Jane Smith',
        pickupAddress: '456 Oak Ave, City, State',
        pickupTime: '2024-01-15 2:00 PM',
        status: 'pending'
      },
      {
        id: 'PU003',
        customerName: 'Bob Johnson',
        pickupAddress: '789 Pine Rd, City, State',
        pickupTime: '2024-01-16 9:00 AM',
        status: 'pending'
      },
    ]);

    setAgents([
      { id: 'AG001', name: 'Mike Wilson', phone: '+1234567890', status: 'available', currentAssignments: 2 },
      { id: 'AG002', name: 'Sarah Davis', phone: '+1234567891', status: 'available', currentAssignments: 1 },
      { id: 'AG003', name: 'Tom Brown', phone: '+1234567892', status: 'busy', currentAssignments: 5 },
      { id: 'AG004', name: 'Lisa Anderson', phone: '+1234567893', status: 'available', currentAssignments: 0 },
    ]);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPickup || !selectedAgent) return;

    setLoading(true);
    try {
      await onAssign(selectedPickup, selectedAgent);
      setSelectedPickup('');
      setSelectedAgent('');
    } catch (error) {
      console.error('Error assigning agent:', error);
    } finally {
      setLoading(false);
    }
  };

  const getAgentStatusColor = (status) => {
    switch (status) {
      case 'available':
        return 'text-green-600 bg-green-100';
      case 'busy':
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center">
        <UserCheck className="mr-2 h-6 w-6 text-blue-600" />
        Assign Field Agent
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pickup Requests */}
        <div>
          <h3 className="text-lg font-semibold mb-4 text-gray-700">Pending Pickup Requests</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {pickupRequests.map((pickup) => (
              <label
                key={pickup.id}
                className={`
                  block p-4 border-2 rounded-lg cursor-pointer transition-all
                  ${selectedPickup === pickup.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                  }
                `}
              >
                <input
                  type="radio"
                  name="pickup"
                  value={pickup.id}
                  checked={selectedPickup === pickup.id}
                  onChange={(e) => setSelectedPickup(e.target.value)}
                  className="sr-only"
                />
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{pickup.id}</div>
                    <div className="text-sm text-gray-600">{pickup.customerName}</div>
                    <div className="flex items-center mt-1 text-xs text-gray-500">
                      <MapPin className="h-3 w-3 mr-1" />
                      {pickup.pickupAddress}
                    </div>
                    <div className="flex items-center mt-1 text-xs text-gray-500">
                      <Clock className="h-3 w-3 mr-1" />
                      {pickup.pickupTime}
                    </div>
                  </div>
                  <div className="ml-2">
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      {pickup.status}
                    </span>
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Available Agents */}
        <div>
          <h3 className="text-lg font-semibold mb-4 text-gray-700">Available Agents</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {agents.map((agent) => (
              <label
                key={agent.id}
                className={`
                  block p-4 border-2 rounded-lg cursor-pointer transition-all
                  ${selectedAgent === agent.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                  }
                `}
              >
                <input
                  type="radio"
                  name="agent"
                  value={agent.id}
                  checked={selectedAgent === agent.id}
                  onChange={(e) => setSelectedAgent(e.target.value)}
                  className="sr-only"
                />
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Users className="h-5 w-5 text-gray-400 mr-3" />
                    <div>
                      <div className="font-medium text-gray-900">{agent.name}</div>
                      <div className="text-sm text-gray-600">{agent.phone}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getAgentStatusColor(agent.status)}`}>
                      {agent.status}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {agent.currentAssignments} assignments
                    </div>
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6">
        <button
          type="submit"
          disabled={loading || !selectedPickup || !selectedAgent}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading ? 'Assigning...' : 'Assign Agent'}
        </button>
      </form>

      {selectedPickup && selectedAgent && (
        <div className="mt-6 p-4 bg-green-50 rounded-lg">
          <h3 className="font-medium text-green-900 mb-2 flex items-center">
            <CheckCircle className="h-4 w-4 mr-2" />
            Assignment Preview
          </h3>
          <p className="text-sm text-green-700">
            Agent {agents.find(a => a.id === selectedAgent)?.name} will be assigned to pickup {selectedPickup}
          </p>
        </div>
      )}
    </div>
  );
};

export default AgentAssign;
