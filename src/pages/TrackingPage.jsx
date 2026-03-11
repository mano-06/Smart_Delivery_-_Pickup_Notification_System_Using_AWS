import React from 'react';
import Tracking from '../components/Tracking';

const TrackingPage = () => {
  return (
    <div className="px-4 py-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Parcel Tracking</h1>
        <p className="text-gray-600 mt-2">Track your parcel by entering the parcel ID.</p>
      </div>
      <Tracking />
    </div>
  );
};

export default TrackingPage;
