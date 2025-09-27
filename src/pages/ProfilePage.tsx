import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import SpeakerProfileForm from '../components/SpeakerProfileForm';

const ProfilePage: React.FC = () => {
  const { userProfile } = useAuth();

  if (!userProfile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Please log in to view your profile.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {userProfile.role === 'speaker' ? 'Speaker Profile' : 'Profile'}
          </h1>
          <p className="text-gray-600 mt-2">
            {userProfile.role === 'speaker' 
              ? 'Manage your speaker profile, experience, and expertise' 
              : 'Manage your profile information'
            }
          </p>
        </div>

        {userProfile.role === 'speaker' ? (
          <SpeakerProfileForm />
        ) : (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Organization Team Profile</h2>
            <p className="text-gray-600">
              Organization team profile management will be implemented here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
