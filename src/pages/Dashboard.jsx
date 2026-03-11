import React, { useState, useEffect } from 'react';
import { Package, Truck, CheckCircle, Clock, Users, TrendingUp, AlertCircle } from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalParcels: 0,
    outForDelivery: 0,
    delivered: 0,
    pickupRequests: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data for demonstration
    const mockStats = {
      totalParcels: 1247,
      outForDelivery: 23,
      delivered: 1189,
      pickupRequests: 15,
    };

    const mockActivity = [
      {
        id: 1,
        type: 'parcel_created',
        message: 'New parcel PAR001 created for John Doe',
        timestamp: '2 minutes ago',
        icon: Package,
        color: 'blue'
      },
      {
        id: 2,
        type: 'status_update',
        message: 'Parcel PAR002 status updated to Out for Delivery',
        timestamp: '5 minutes ago',
        icon: Truck,
        color: 'yellow'
      },
      {
        id: 3,
        type: 'delivery_complete',
        message: 'Parcel PAR003 delivered successfully',
        timestamp: '10 minutes ago',
        icon: CheckCircle,
        color: 'green'
      },
      {
        id: 4,
        type: 'pickup_request',
        message: 'New pickup request PU004 received',
        timestamp: '15 minutes ago',
        icon: Clock,
        color: 'purple'
      },
      {
        id: 5,
        type: 'agent_assigned',
        message: 'Agent Mike Wilson assigned to pickup PU005',
        timestamp: '20 minutes ago',
        icon: Users,
        color: 'indigo'
      },
    ];

    // Simulate API call
    setTimeout(() => {
      setStats(mockStats);
      setRecentActivity(mockActivity);
      setLoading(false);
    }, 1000);
  }, []);

  const statCards = [
    {
      title: 'Total Parcels',
      value: stats.totalParcels,
      icon: Package,
      color: 'blue',
      change: '+12%',
      changeType: 'increase'
    },
    {
      title: 'Out for Delivery',
      value: stats.outForDelivery,
      icon: Truck,
      color: 'yellow',
      change: '+5%',
      changeType: 'increase'
    },
    {
      title: 'Delivered',
      value: stats.delivered,
      icon: CheckCircle,
      color: 'green',
      change: '+8%',
      changeType: 'increase'
    },
    {
      title: 'Pickup Requests',
      value: stats.pickupRequests,
      icon: Clock,
      color: 'purple',
      change: '-3%',
      changeType: 'decrease'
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</p>
                  <div className="flex items-center mt-2">
                    <TrendingUp className={`h-4 w-4 mr-1 ${
                      stat.changeType === 'increase' ? 'text-green-500' : 'text-red-500'
                    }`} />
                    <span className={`text-sm font-medium ${
                      stat.changeType === 'increase' ? 'text-green-500' : 'text-red-500'
                    }`}>
                      {stat.change}
                    </span>
                    <span className="text-sm text-gray-500 ml-1">from last month</span>
                  </div>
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
            <button className="w-full text-left px-4 py-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors">
              <Package className="h-5 w-5 inline mr-2" />
              Create New Parcel
            </button>
            <button className="w-full text-left px-4 py-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors">
              <Truck className="h-5 w-5 inline mr-2" />
              Schedule Pickup
            </button>
            <button className="w-full text-left px-4 py-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors">
              <Users className="h-5 w-5 inline mr-2" />
              Assign Agent
            </button>
            <button className="w-full text-left px-4 py-3 bg-yellow-50 text-yellow-700 rounded-lg hover:bg-yellow-100 transition-colors">
              <TrendingUp className="h-5 w-5 inline mr-2" />
              View Reports
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
