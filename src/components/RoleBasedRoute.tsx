import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface RoleBasedRouteProps {
  children: React.ReactNode;
  allowedRoles: ('speaker' | 'eventManager' | 'organizer' | 'admin')[];
}

const RoleBasedRoute: React.FC<RoleBasedRouteProps> = ({ 
  children, 
  allowedRoles
}) => {
  const { currentUser, userProfile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (!userProfile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Loading user profile...</p>
        </div>
      </div>
    );
  }

  // All approved users can access their respective dashboards

  if (!allowedRoles.includes(userProfile.role)) {
    // Redirect to appropriate dashboard based on user's actual role
    const userRoleDashboard = (userProfile.role === 'eventManager' || userProfile.role === 'organizer')
      ? '/organizer-dashboard' 
      : userProfile.role === 'speaker' 
      ? '/speaker-dashboard'
      : '/admin-dashboard';
    return <Navigate to={userRoleDashboard} replace />;
  }

  return <>{children}</>;
};

export default RoleBasedRoute;
