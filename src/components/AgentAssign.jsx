import React, { useState, useEffect } from 'react';
import { Users, UserCheck, MapPin, Clock, CheckCircle, Search, X } from 'lucide-react';
import { api } from '../services/api';

const AgentAssign = ({ onAssign }) => {
  const [pickupRequests, setPickupRequests] = useState([]);
  const [agents, setAgents] = useState([]);
  const [selectedPickup, setSelectedPickup] = useState('');
  const [selectedAgent, setSelectedAgent] = useState('');
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  
  // Search states
  const [agentSearchTerm, setAgentSearchTerm] = useState('');
  const [pickupSearchTerm, setPickupSearchTerm] = useState('');
  const [showAgentDropdown, setShowAgentDropdown] = useState(false);
  const [showPickupDropdown, setShowPickupDropdown] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setDataLoading(true);
      
      // Fetch real pickup requests and agents
      const [pickupsData, agentsData] = await Promise.all([
        api.getPickupRequests(),
        api.getAgents()
      ]);
      
      // Handle string responses for pickups
      let parsedPickups = pickupsData;
      if (typeof pickupsData === 'string') {
        try {
          parsedPickups = JSON.parse(pickupsData);
        } catch (parseError) {
          console.error('Failed to parse pickups data:', parseError);
          parsedPickups = [];
        }
      }
      
      // Handle string responses for agents
      let parsedAgents = agentsData;
      if (typeof agentsData === 'string') {
        try {
          parsedAgents = JSON.parse(agentsData);
        } catch (parseError) {
          console.error('Failed to parse agents data:', parseError);
          parsedAgents = [];
        }
      }
      
      // Filter only pending pickups
      const pendingPickups = (parsedPickups || []).filter(pickup => pickup.status === 'pending');
      
      setPickupRequests(pendingPickups);
      setAgents(parsedAgents || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setDataLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPickup || !selectedAgent) return;

    setLoading(true);
    try {
      await onAssign(selectedPickup, selectedAgent);
      setSelectedPickup('');
      setSelectedAgent('');
      fetchData(); // Refresh data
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
          
          {/* Searchable Pickup Dropdown */}
          <div className="relative mb-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Search pickup requests..."
                value={pickupSearchTerm}
                onChange={(e) => setPickupSearchTerm(e.target.value)}
                onFocus={() => setShowPickupDropdown(true)}
                className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {showPickupDropdown && pickupSearchTerm && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                  <div className="p-2">
                    {pickupRequests
                      .filter(pickup => 
                        (pickup.pickup_id || pickup.id).toLowerCase().includes(pickupSearchTerm.toLowerCase()) ||
                        pickup.customerName.toLowerCase().includes(pickupSearchTerm.toLowerCase()) ||
                        (pickup.pickupAddress || '').toLowerCase().includes(pickupSearchTerm.toLowerCase())
                      )
                      .map((pickup) => (
                        <button
                          key={pickup.pickup_id || pickup.id}
                          onClick={() => {
                            setSelectedPickup(pickup.pickup_id || pickup.id);
                            setShowPickupDropdown(false);
                            setPickupSearchTerm('');
                          }}
                          className="w-full text-left px-4 py-2 hover:bg-gray-100 transition-colors border-b border-gray-200"
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="font-medium text-gray-900">{pickup.pickup_id || pickup.id}</div>
                              <div className="text-sm text-gray-600">{pickup.customerName}</div>
                              <div className="text-xs text-gray-500 flex items-center">
                                <MapPin className="h-3 w-3 mr-1" />
                                {pickup.pickupAddress}
                              </div>
                              <div className="text-xs text-gray-500 flex items-center">
                                <Clock className="h-3 w-3 mr-1" />
                                {pickup.pickupDate} {pickup.pickupTime}
                              </div>
                            </div>
                            <div className="ml-2">
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                {pickup.status}
                              </span>
                            </div>
                          </div>
                        </button>
                      ))}
                  </div>
                </div>
              )}
              {/* Clear button when dropdown is open */}
              {showPickupDropdown && (
                <button
                  onClick={() => {
                    setShowPickupDropdown(false);
                    setPickupSearchTerm('');
                  }}
                  className="absolute right-3 top-3 p-1 text-gray-400 hover:text-gray-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
          
          {/* Selected Pickup Display */}
          {selectedPickup && (
            <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-medium text-blue-900">Selected Pickup</h4>
                  <p className="text-sm text-blue-700">
                    {pickupRequests.find(p => (p.pickup_id || p.id) === selectedPickup)?.customerName} - {selectedPickup}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSelectedPickup('');
                    setShowPickupDropdown(false);
                  }}
                  className="text-blue-600 hover:text-blue-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
          
          
        </div>

        {/* Available Agents */}
        <div>
          <h3 className="text-lg font-semibold mb-4 text-gray-700">Available Agents</h3>
          
          {/* Searchable Agent Dropdown */}
          <div className="relative mb-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Search agents..."
                value={agentSearchTerm}
                onChange={(e) => setAgentSearchTerm(e.target.value)}
                onFocus={() => setShowAgentDropdown(true)}
                className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {showAgentDropdown && agentSearchTerm && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                  <div className="p-2">
                    {agents
                      .filter(agent => 
                        agent.id.toLowerCase().includes(agentSearchTerm.toLowerCase()) ||
                        agent.name.toLowerCase().includes(agentSearchTerm.toLowerCase()) ||
                        agent.email.toLowerCase().includes(agentSearchTerm.toLowerCase()) ||
                        agent.phone.includes(agentSearchTerm)
                      )
                      .map((agent) => (
                        <button
                          key={agent.id}
                          onClick={() => {
                            setSelectedAgent(agent.id);
                            setShowAgentDropdown(false);
                            setAgentSearchTerm('');
                          }}
                          className="w-full text-left px-4 py-2 hover:bg-gray-100 transition-colors border-b border-gray-200"
                        >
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
                        </button>
                      ))}
                  </div>
                </div>
              )}
              {/* Clear button when dropdown is open */}
              {showAgentDropdown && (
                <button
                  onClick={() => {
                    setShowAgentDropdown(false);
                    setAgentSearchTerm('');
                  }}
                  className="absolute right-3 top-3 p-1 text-gray-400 hover:text-gray-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
          
          {/* Selected Agent Display */}
          {selectedAgent && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-medium text-green-900">Selected Agent</h4>
                  <p className="text-sm text-green-700">
                    {agents.find(agent => agent.id === selectedAgent)?.name}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSelectedAgent('');
                    setShowAgentDropdown(false);
                  }}
                  className="text-green-600 hover:text-green-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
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
