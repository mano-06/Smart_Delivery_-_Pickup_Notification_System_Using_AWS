import React, { useState, useEffect } from 'react';
import { Package, Truck, CheckCircle, Users, TrendingUp, AlertCircle, UserPlus, Calendar } from 'lucide-react';
import { api } from '../services/api';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalParcels: 0,
    outForDelivery: 0,
    delivered: 0,
    pickupRequests: 0,
    totalAgents: 0,
    activeAgents: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch all data in parallel
        const [parcelsData, pickupsData, agentsData] = await Promise.all([
          api.getParcels(),
          api.getPickupRequests(),
          api.getAgents()
        ]);
        
        // Handle parcels data
        let parsedParcels = parcelsData;
        if (typeof parcelsData === 'string') {
          try {
            parsedParcels = JSON.parse(parcelsData);
          } catch (parseError) {
            console.error('Failed to parse parcels data:', parseError);
            parsedParcels = [];
          }
        }
        
        // Handle pickups data
        let parsedPickups = pickupsData;
        if (typeof pickupsData === 'string') {
          try {
            parsedPickups = JSON.parse(pickupsData);
          } catch (parseError) {
            console.error('Failed to parse pickups data:', parseError);
            parsedPickups = [];
          }
        }
        
        // Handle agents data
        let parsedAgents = agentsData;
        if (typeof agentsData === 'string') {
          try {
            parsedAgents = JSON.parse(agentsData);
          } catch (parseError) {
            console.error('Failed to parse agents data:', parseError);
            parsedAgents = [];
          }
        }
        
        // Calculate real stats from all data
        const realStats = {
          totalParcels: parsedParcels.length || 0,
          outForDelivery: parsedParcels.filter(p => p.status === 'out-for-delivery').length || 0,
          delivered: parsedParcels.filter(p => p.status === 'delivered').length || 0,
          pending: parsedParcels.filter(p => p.status === 'pending').length || 0,
          received: parsedParcels.filter(p => p.status === 'received').length || 0,
          pickupRequests: parsedPickups.filter(p => p.status === 'pending').length || 0,
          totalPickups: parsedPickups.length || 0,
          totalAgents: parsedAgents.length || 0,
          activeAgents: parsedAgents.filter(a => a.status === 'available').length || 0,
        };
        
        setStats(realStats);
        
        // Create comprehensive recent activity from all data sources
        const activity = [
          // Parcel activities
          ...parsedParcels.slice(-3).map((parcel, index) => ({
            id: `parcel_${index}`,
            type: 'parcel_created',
            message: `New parcel ${parcel.delivery_id} created for ${parcel.customer}`,
            timestamp: new Date(parcel.createdAt || Date.now()).toLocaleString(),
            icon: Package,
            color: 'blue'
          })),
          ...parsedParcels.filter(p => p.status === 'out-for-delivery').slice(-2).map((parcel, index) => ({
            id: `delivery_${index}`,
            type: 'status_update',
            message: `Parcel ${parcel.delivery_id} status updated to Out for Delivery`,
            timestamp: new Date(parcel.updatedAt || parcel.createdAt || Date.now()).toLocaleString(),
            icon: Truck,
            color: 'yellow'
          })),
          ...parsedParcels.filter(p => p.status === 'delivered').slice(-2).map((parcel, index) => ({
            id: `delivered_${index}`,
            type: 'delivery_complete',
            message: `Parcel ${parcel.delivery_id} delivered successfully`,
            timestamp: new Date(parcel.updatedAt || parcel.createdAt || Date.now()).toLocaleString(),
            icon: CheckCircle,
            color: 'green'
          })),
          
          // Pickup activities
          ...parsedPickups.slice(-3).map((pickup, index) => ({
            id: `pickup_${index}`,
            type: 'pickup_created',
            message: `New pickup request ${pickup.pickup_id || pickup.id} from ${pickup.customerName}`,
            timestamp: new Date(pickup.createdAt || pickup.pickupDate || Date.now()).toLocaleString(),
            icon: Calendar,
            color: 'purple'
          })),
          
          // Agent activities
          ...parsedAgents.slice(-2).map((agent, index) => ({
            id: `agent_${index}`,
            type: 'agent_created',
            message: `New agent ${agent.name} (${agent.id}) added to system`,
            timestamp: new Date(agent.createdAt || Date.now()).toLocaleString(),
            icon: UserPlus,
            color: 'indigo'
          })),
          
          // Agent assignment activities
          ...parsedPickups.filter(p => p.assignedAgent).slice(-2).map((pickup, index) => ({
            id: `assignment_${index}`,
            type: 'agent_assigned',
            message: `Agent ${pickup.assignedAgent} assigned to pickup ${pickup.pickup_id || pickup.id}`,
            timestamp: new Date(pickup.updatedAt || Date.now()).toLocaleString(),
            icon: Users,
            color: 'orange'
          }))
        ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 5);
        
        setRecentActivity(activity);
      } catch (error) {
        console.error('Dashboard error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const statCards = [
    {
      title: 'Total Parcels',
      value: stats.totalParcels,
      icon: Package,
      color: 'blue',
    },
    {
      title: 'Out for Delivery',
      value: stats.outForDelivery,
      icon: Truck,
      color: 'yellow',
    },
    {
      title: 'Delivered',
      value: stats.delivered,
      icon: CheckCircle,
      color: 'green',
    },
    {
      title: 'Pickup Requests',
      value: stats.pickupRequests,
      icon: Calendar,
      color: 'purple',
    },
    {
      title: 'Total Agents',
      value: stats.totalAgents,
      icon: Users,
      color: 'indigo',
    },
    {
      title: 'Active Agents',
      value: stats.activeAgents,
      icon: UserPlus,
      color: 'orange',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome back! Here's what's happening with your deliveries today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-full bg-${stat.color}-100`}>
                  <Icon className={`h-6 w-6 text-${stat.color}-600`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <AlertCircle className="h-5 w-5 mr-2 text-blue-600" />
            Recent Activity
          </h2>
          <div className="space-y-4">
            {recentActivity.map((activity) => {
              const Icon = activity.icon;
              return (
                <div key={activity.id} className="flex items-start space-x-3 pb-4 border-b border-gray-100 last:border-0">
                  <div className={`p-2 rounded-full bg-${activity.color}-100 flex-shrink-0`}>
                    <Icon className={`h-4 w-4 text-${activity.color}-600`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900">{activity.message}</p>
                    <p className="text-xs text-gray-500 mt-1">{activity.timestamp}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <button 
              onClick={() => navigate('/create-parcel')}
              className="w-full text-left px-4 py-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
            >
              <Package className="h-5 w-5 inline mr-2" />
              Create New Parcel
            </button>
            <button 
              onClick={() => navigate('/pickup')}
              className="w-full text-left px-4 py-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
            >
              <Truck className="h-5 w-5 inline mr-2" />
              Schedule Pickup
            </button>
            <button 
              onClick={() => navigate('/status-update')}
              className="w-full text-left px-4 py-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors"
            >
              <Users className="h-5 w-5 inline mr-2" />
              Update Status
            </button>
            <button 
              onClick={() => navigate('/tracking')}
              className="w-full text-left px-4 py-3 bg-yellow-50 text-yellow-700 rounded-lg hover:bg-yellow-100 transition-colors"
            >
              <TrendingUp className="h-5 w-5 inline mr-2" />
              Track Parcel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
