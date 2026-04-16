const API_BASE_URL = 'https://yaceiv26i2.execute-api.ap-south-1.amazonaws.com';

const handleResponse = async (response) => {
  const contentType = response.headers.get('Content-Type');
  let responseBody;

  if (contentType && contentType.includes('application/json')) {
    responseBody = await response.json();
  } else {
    responseBody = await response.text();
  }

  if (!response.ok) {
    const errorMessage =
      responseBody?.message ||
      responseBody?.error ||
      (typeof responseBody === 'string' ? responseBody : JSON.stringify(responseBody)) ||
      `HTTP ${response.status}`;
    const error = new Error(`API error (${response.status}): ${errorMessage}`);
    error.status = response.status;
    error.data = responseBody;
    throw error;
  }

  return responseBody;
};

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
    return handleResponse(response);
  },

  getParcels: async () => {
    const response = await fetch(`${API_BASE_URL}/parcels`);
    return handleResponse(response);
  },

  updateParcelStatus: async (parcelId, status) => {
    const response = await fetch(`${API_BASE_URL}/parcels/${parcelId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });
    return handleResponse(response);
  },

  getParcelById: async (parcelId) => {
    const response = await fetch(`${API_BASE_URL}/parcels/${parcelId}`);
    return handleResponse(response);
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
    return handleResponse(response);
  },

  getPickupRequests: async () => {
    const response = await fetch(`${API_BASE_URL}/pickups`);
    return handleResponse(response);
  },

  updatePickupStatus: async (pickupId, status) => {
    const response = await fetch(`${API_BASE_URL}/pickups/${pickupId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });
    return handleResponse(response);
  },

  assignAgent: async (pickupId, agentId) => {
    const response = await fetch(`${API_BASE_URL}/pickups/${pickupId}/assign`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ agentId }),
    });
    return handleResponse(response);
  },

  // Agent operations
  getAgents: async () => {
    const response = await fetch(`${API_BASE_URL}/agents`);
    return handleResponse(response);
  },

  createAgent: async (agentData) => {
    const response = await fetch(`${API_BASE_URL}/agents`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(agentData),
    });
    return handleResponse(response);
  },

  updateAgent: async (agentId, agentData) => {
    const response = await fetch(`${API_BASE_URL}/agents/${agentId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(agentData),
    });
    return handleResponse(response);
  },

  deleteAgent: async (agentId) => {
    const response = await fetch(`${API_BASE_URL}/agents/${agentId}`, {
      method: 'DELETE',
    });
    return handleResponse(response);
  },


  // Dashboard stats
  getDashboardStats: async () => {
    const response = await fetch(`${API_BASE_URL}/dashboard/stats`);
    return handleResponse(response);
  },
};