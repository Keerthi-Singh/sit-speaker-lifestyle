import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const useRoleBasedRedirect = () => {
  const { userProfile, currentUser } = useAuth();
  const navigate = useNavigate();

  const redirectToRoleDashboard = () => {
    if (currentUser && userProfile) {
      const redirectPath = (userProfile.role === 'eventManager' || userProfile.role === 'organizer')
        ? '/organizer-dashboard' 
        : '/speaker-dashboard';
      navigate(redirectPath);
    }
  };

  return { redirectToRoleDashboard };
};

export const useAuthRedirect = (redirectOnAuth: boolean = true) => {
  const { userProfile, currentUser, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && redirectOnAuth && currentUser && userProfile) {
      const redirectPath = (userProfile.role === 'eventManager' || userProfile.role === 'organizer')
        ? '/organizer-dashboard' 
        : '/speaker-dashboard';
      navigate(redirectPath);
    }
  }, [currentUser, userProfile, loading, navigate, redirectOnAuth]);
};
