import React, { useState } from 'react';
import AgentAssign from '../components/AgentAssign';
import { api } from '../services/api';
import { CheckCircle, AlertCircle, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

const AssignAgentPage = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const handleAssign = async (pickupId, agentId) => {
    setLoading(true);
    setMessage('');
    
    try {
      // Call real API to assign agent
      await api.assignAgent(pickupId, agentId);
      
      setMessage(`Agent assigned successfully to pickup ${pickupId}!`);
      setMessageType('success');
    } catch (error) {
      console.error('Assignment error:', error);
      setMessage(error.message || 'Failed to assign agent. Please try again.');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Assign Field Agent</h1>
          <p className="text-gray-600 mt-2">Assign available agents to pending pickup requests.</p>
        </div>
        <Link
          to="/agent-management"
          className="bg-blue-600 text-white p-3 rounded-full hover:bg-blue-700 transition-colors flex items-center shadow-lg"
          title="Manage Agents"
        >
          <Plus className="h-5 w-5" />
        </Link>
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
        <AgentAssign onAssign={handleAssign} />
      </div>

      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 flex items-center space-x-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span>Assigning agent...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignAgentPage;
