import React, { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { type User } from 'firebase/auth';
import { authFunctions, userFunctions } from '../config/firebase';

interface AuthContextType {
  currentUser: User | null;
  userProfile: any | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ user: User | null; error: string | null }>;
  signUp: (email: string, password: string, additionalData?: any) => Promise<{ user: User | null; error: string | null }>;
  signInWithGoogle: () => Promise<{ user: User | null; error: string | null }>;
  logout: () => Promise<{ error: string | null }>;
  updateUserProfile: (data: any) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Sign in with email and password
  const signIn = async (email: string, password: string) => {
    // Handle test credentials
    if ((email === 'user1@gmail.com' || email === 'org1@gmail.com') && password === '123456') {
      const isEventManager = email === 'org1@gmail.com';
      const mockUser = {
        uid: isEventManager ? 'test-event-manager-uid' : 'test-speaker-uid',
        email: email,
        displayName: isEventManager ? 'Test Event Manager' : 'Test Speaker',
        photoURL: null
      } as any;
      
      // Set current user immediately
      setCurrentUser(mockUser);
      
      // Create user profile
      const userProfile = {
        uid: mockUser.uid,
        name: isEventManager ? 'Test Event Manager' : 'Test Speaker',
        email: email,
        role: isEventManager ? 'eventManager' : 'speaker',
        approvalStatus: 'approved',
        displayName: mockUser.displayName,
        photoURL: null
      };
      
      // Set user profile immediately
      setUserProfile(userProfile);
      
      // Also save to Firestore for consistency
      try {
        await userFunctions.createUserProfile(mockUser, userProfile);
      } catch (error) {
        console.log('Test profile creation note:', error);
      }
      
      return { user: mockUser, error: null };
    }
    
    // Regular authentication for other users
    const result = await authFunctions.signInWithEmail(email, password);
    return result;
  };

  // Sign up with email and password
  const signUp = async (email: string, password: string, additionalData?: any) => {
    const result = await authFunctions.signUpWithEmail(email, password);
    
    if (result.user && !result.error) {
      // Create user profile in Firestore with the role
      console.log('Creating user profile with data:', additionalData);
      await userFunctions.createUserProfile(result.user, additionalData);
    }
    
    return result;
  };

  // Sign in with Google
  const signInWithGoogle = async () => {
    const result = await authFunctions.signInWithGoogle();
    
    if (result.user && !result.error) {
      // Check if user profile exists, if not create one
      const profileResult = await userFunctions.getUserProfile(result.user.uid);
      if (!profileResult.data) {
        await userFunctions.createUserProfile(result.user);
      }
    }
    
    return result;
  };

  // Logout
  const logout = async () => {
    const result = await authFunctions.signOut();
    if (!result.error) {
      setCurrentUser(null);
      setUserProfile(null);
    }
    return result;
  };

  // Update user profile
  const updateUserProfile = async (data: any) => {
    if (!currentUser) {
      return { error: 'No user logged in' };
    }

    const result = await userFunctions.updateUserProfile(currentUser.uid, data);
    
    if (!result.error) {
      // Refresh user profile
      const profileResult = await userFunctions.getUserProfile(currentUser.uid);
      if (profileResult.data) {
        setUserProfile(profileResult.data);
      }
    }
    
    return result;
  };

  // Load user profile when user changes
  useEffect(() => {
    const loadUserProfile = async (user: User) => {
      try {
        console.log('Loading profile for user:', user.uid);
        const profileResult = await userFunctions.getUserProfile(user.uid);
        console.log('Profile result:', profileResult);
        if (profileResult.data) {
          setUserProfile(profileResult.data);
          console.log('Profile loaded:', profileResult.data);
        } else {
          console.log('No profile found for user:', user.uid);
          // If no profile exists, it might be a new Google sign-in user
          // Create a default profile
          const defaultProfile = {
            name: user.displayName || 'User',
            email: user.email,
            role: 'speaker' // Default role
          };
          
          const createResult = await userFunctions.createUserProfile(user, defaultProfile);
          if (!createResult.error) {
            // Reload the profile
            const newProfileResult = await userFunctions.getUserProfile(user.uid);
            if (newProfileResult.data) {
              setUserProfile(newProfileResult.data);
            }
          }
        }
      } catch (error) {
        console.error('Error loading user profile:', error);
      }
    };

    const unsubscribe = authFunctions.onAuthStateChanged((user) => {
      console.log('Auth state changed:', user?.uid);
      setCurrentUser(user);
      
      if (user) {
        loadUserProfile(user);
      } else {
        setUserProfile(null);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value: AuthContextType = {
    currentUser,
    userProfile,
    loading,
    signIn,
    signUp,
    signInWithGoogle,
    logout,
    updateUserProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
