import { userService } from '../services/firestoreService';

/**
 * Utility to migrate old 'organizer' role to new 'eventManager' role
 * This can be called when a user logs in to update their role automatically
 */
export const migrateUserRole = async (userId: string, currentRole: string) => {
  // If user has old 'organizer' role, update it to 'eventManager'
  if (currentRole === 'organizer') {
    try {
      await userService.updateUserProfile(userId, { role: 'eventManager' });
      console.log(`Migrated user ${userId} from 'organizer' to 'eventManager' role`);
      return 'eventManager';
    } catch (error) {
      console.error('Failed to migrate user role:', error);
      return currentRole; // Return original role if migration fails
    }
  }
  return currentRole; // No migration needed
};

/**
 * Check if a role is an event manager role (handles both old and new role names)
 */
export const isEventManager = (role: string): boolean => {
  return role === 'eventManager' || role === 'organizer';
};

/**
 * Check if a role is a speaker role
 */
export const isSpeaker = (role: string): boolean => {
  return role === 'speaker';
};

/**
 * Check if a role is an admin role
 */
export const isAdmin = (role: string): boolean => {
  return role === 'admin';
};

/**
 * Get the appropriate dashboard path for a user role
 */
export const getDashboardPath = (role: string): string => {
  if (isEventManager(role)) {
    return '/organizer-dashboard';
  } else if (isSpeaker(role)) {
    return '/speaker-dashboard';
  } else if (isAdmin(role)) {
    return '/admin-dashboard';
  }
  return '/speaker-dashboard'; // Default fallback
};
