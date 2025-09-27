// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { 
  getAuth, 
  GoogleAuthProvider, 
  EmailAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type User
} from "firebase/auth";
import { 
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp
} from "firebase/firestore";
import { 
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
  uploadBytesResumable,
  getMetadata
} from "firebase/storage";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyC8XVj4Ci2bTIkEOn4WiuhPBqQ74c3ZzJ8",
  authDomain: "speaker-management-600d0.firebaseapp.com",
  projectId: "speaker-management-600d0",
  storageBucket: "speaker-management-600d0.firebasestorage.app",
  messagingSenderId: "218538928449",
  appId: "1:218538928449:web:78d8ed1231c0697568d9c0",
  measurementId: "G-T4RN5JP2CC"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const analytics = getAnalytics(app);

// Initialize Auth providers
export const googleProvider = new GoogleAuthProvider();
export const emailProvider = new EmailAuthProvider();

// Configure Google provider
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Auth functions
export const authFunctions = {
  // Email/Password Authentication
  signUpWithEmail: async (email: string, password: string) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      return { user: result.user, error: null };
    } catch (error: any) {
      return { user: null, error: error.message };
    }
  },

  signInWithEmail: async (email: string, password: string) => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      return { user: result.user, error: null };
    } catch (error: any) {
      return { user: null, error: error.message };
    }
  },

  // Google Authentication
  signInWithGoogle: async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return { user: result.user, error: null };
    } catch (error: any) {
      return { user: null, error: error.message };
    }
  },

  // Sign out
  signOut: async () => {
    try {
      await signOut(auth);
      return { error: null };
    } catch (error: any) {
      return { error: error.message };
    }
  },

  // Auth state observer
  onAuthStateChanged: (callback: (user: User | null) => void) => {
    return onAuthStateChanged(auth, callback);
  }
};

// Firestore functions
export const firestoreFunctions = {
  // Collections
  collections: {
    users: 'users',
    proposals: 'proposals',
    events: 'events',
    messages: 'messages',
    speakers: 'speakers',
    organizers: 'organizers'
  },

  // Document operations
  createDocument: async (collectionName: string, data: any) => {
    try {
      const docRef = await addDoc(collection(db, collectionName), {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return { id: docRef.id, error: null };
    } catch (error: any) {
      return { id: null, error: error.message };
    }
  },

  getDocument: async (collectionName: string, docId: string) => {
    try {
      const docRef = doc(db, collectionName, docId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return { data: { id: docSnap.id, ...docSnap.data() }, error: null };
      } else {
        return { data: null, error: 'Document not found' };
      }
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  updateDocument: async (collectionName: string, docId: string, data: any) => {
    try {
      const docRef = doc(db, collectionName, docId);
      await updateDoc(docRef, {
        ...data,
        updatedAt: serverTimestamp()
      });
      return { error: null };
    } catch (error: any) {
      return { error: error.message };
    }
  },

  deleteDocument: async (collectionName: string, docId: string) => {
    try {
      const docRef = doc(db, collectionName, docId);
      await deleteDoc(docRef);
      return { error: null };
    } catch (error: any) {
      return { error: error.message };
    }
  },

  // Query operations
  getCollection: async (collectionName: string, conditions?: any[]) => {
    try {
      const collectionRef = collection(db, collectionName);
      let q;
      
      if (conditions && conditions.length > 0) {
        q = query(collectionRef, ...conditions);
      } else {
        q = collectionRef;
      }
      
      const querySnapshot = await getDocs(q);
      const documents = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data
        };
      });
      
      return { data: documents, error: null };
    } catch (error: any) {
      return { data: [], error: error.message };
    }
  },

  // Real-time listeners
  subscribeToCollection: (collectionName: string, callback: (data: any[]) => void, conditions?: any[]) => {
    const collectionRef = collection(db, collectionName);
    let q;
    
    if (conditions && conditions.length > 0) {
      q = query(collectionRef, ...conditions);
    } else {
      q = collectionRef;
    }
    
    return onSnapshot(q, (snapshot: any) => {
      const documents = snapshot.docs.map((doc: any) => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data
        };
      });
      callback(documents);
    });
  },

  subscribeToDocument: (collectionName: string, docId: string, callback: (data: any) => void) => {
    const docRef = doc(db, collectionName, docId);
    return onSnapshot(docRef, (doc) => {
      if (doc.exists()) {
        callback({ id: doc.id, ...doc.data() });
      } else {
        callback(null);
      }
    });
  }
};

// Storage functions
export const storageFunctions = {
  // Upload file
  uploadFile: async (file: File, path: string, onProgress?: (progress: number) => void) => {
    try {
      const storageRef = ref(storage, path);
      
      if (onProgress) {
        const uploadTask = uploadBytesResumable(storageRef, file);
        
        return new Promise((resolve, reject) => {
          uploadTask.on('state_changed',
            (snapshot) => {
              const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              onProgress(progress);
            },
            (error) => {
              reject({ url: null, error: error.message });
            },
            async () => {
              try {
                const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                resolve({ url: downloadURL, error: null });
              } catch (error: any) {
                reject({ url: null, error: error.message });
              }
            }
          );
        });
      } else {
        const snapshot = await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(snapshot.ref);
        return { url: downloadURL, error: null };
      }
    } catch (error: any) {
      return { url: null, error: error.message };
    }
  },

  // Get download URL
  getDownloadURL: async (path: string) => {
    try {
      const storageRef = ref(storage, path);
      const url = await getDownloadURL(storageRef);
      return { url, error: null };
    } catch (error: any) {
      return { url: null, error: error.message };
    }
  },

  // Delete file
  deleteFile: async (path: string) => {
    try {
      const storageRef = ref(storage, path);
      await deleteObject(storageRef);
      return { error: null };
    } catch (error: any) {
      return { error: error.message };
    }
  },

  // Get file metadata
  getMetadata: async (path: string) => {
    try {
      const storageRef = ref(storage, path);
      const metadata = await getMetadata(storageRef);
      return { metadata, error: null };
    } catch (error: any) {
      return { metadata: null, error: error.message };
    }
  }
};

// User profile functions
export const userFunctions = {
  // Create user profile
  createUserProfile: async (user: User, additionalData?: any) => {
    try {
      const role = additionalData?.role || 'speaker';
      const userProfile = {
        uid: user.uid,
        name: additionalData?.displayName || user.displayName || 'User',
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        role: role,
        // Set approval status - auto-approve all users including event managers
        approvalStatus: 'approved',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        ...additionalData
      };
      
      // Use the user's UID as the document ID
      const docRef = doc(db, 'users', user.uid);
      await setDoc(docRef, userProfile, { merge: true });
      
      return { id: user.uid, error: null };
    } catch (error: any) {
      console.error('Error creating user profile:', error);
      return { id: null, error: error.message };
    }
  },

  // Get user profile
  getUserProfile: async (uid: string) => {
    try {
      const result = await firestoreFunctions.getDocument('users', uid);
      return result;
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  },

  // Update user profile
  updateUserProfile: async (uid: string, data: any) => {
    try {
      const result = await firestoreFunctions.updateDocument('users', uid, data);
      return result;
    } catch (error: any) {
      return { error: error.message };
    }
  }
};

// Export query helpers
export const queryHelpers = {
  where,
  orderBy,
  serverTimestamp
};

export default app;
