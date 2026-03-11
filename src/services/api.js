const API_BASE_URL = 'http://localhost:5000/api';
 
export const api = {
  // Parcel operations
  createParcel: async (parcelData) => {
    const response = await fetch(`${API_BASE_URL}/parcels`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(parcelData),
    });
    return response.json();
  },

  getParcels: async () => {
    const response = await fetch(`${API_BASE_URL}/parcels`);
    return response.json();
  },

  updateParcelStatus: async (parcelId, status) => {
    const response = await fetch(`${API_BASE_URL}/parcels/${parcelId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });
    return response.json();
  },

  getParcelById: async (parcelId) => {
    const response = await fetch(`${API_BASE_URL}/parcels/${parcelId}`);
    return response.json();
  },

  // Pickup operations
  createPickupRequest: async (pickupData) => {
    const response = await fetch(`${API_BASE_URL}/pickups`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(pickupData),
    });
    return response.json();
  },

  getPickupRequests: async () => {
    const response = await fetch(`${API_BASE_URL}/pickups`);
    return response.json();
  },

  updatePickupStatus: async (pickupId, status) => {
    const response = await fetch(`${API_BASE_URL}/pickups/${pickupId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });
    return response.json();
  },
 
  assignAgent: async (pickupId, agentId) => {
    const response = await fetch(`${API_BASE_URL}/pickups/${pickupId}/assign`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ agentId }),
    });
    return response.json();
  },
 
  // Agent operations
  getAgents: async () => {
    const response = await fetch(`${API_BASE_URL}/agents`);
    return response.json();
  },
 
  // Dashboard stats
  getDashboardStats: async () => {
    const response = await fetch(`${API_BASE_URL}/dashboard/stats`);
    return response.json();
  },
};