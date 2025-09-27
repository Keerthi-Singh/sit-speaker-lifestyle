import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  serverTimestamp,

  type Unsubscribe
} from 'firebase/firestore';
import { db } from '../config/firebase';

export interface SpeakingHistoryItem {
  eventName: string;
  title: string;
  date: string;
  location: string;
  audienceSize?: number;
  description?: string;
  slides?: string;
  video?: string;
}

export interface Event {
  id?: string;
  title: string;
  description: string;
  startDate: any;
  endDate: any;
  location: string;
  isVirtual: boolean;
  virtualLink?: string;
  organizers: string[];
  organizerId: string;
  organizerName: string;
  maxSpeakers?: number;
  registrationDeadline: any;
  eventType: 'conference' | 'workshop' | 'meetup' | 'webinar' | 'hackathon';
  tags: string[];
  bannerImage?: string;
  agenda?: EventAgendaItem[];
  status: 'draft' | 'published' | 'ongoing' | 'completed' | 'cancelled';
  createdAt: any;
  updatedAt?: any;
}

export interface EventAgendaItem {
  id: string;
  timeSlot: string;
  title: string;
  speakerId?: string;
  speakerName?: string;
  proposalId?: string;
  duration: number; // in minutes
  isAssigned: boolean;
}

export interface Proposal {
  id?: string;
  title: string;
  abstract: string;
  tags: string[];
  speakerId: string;
  speakerName?: string;
  speakerEmail?: string;
  eventId?: string; // Link to specific event
  status: 'pending' | 'approved' | 'rejected' | 'draft' | 'scheduled';
  // Schedule information when approved
  assignedTimeSlot?: string;
  assignedDate?: any;
  // Form fields
  duration?: number; // in minutes
  audienceLevel?: string; // beginner, intermediate, advanced, all
  topic?: string; // category
  experience?: string; // speaker's experience description
  speakerBio?: string; // professional bio
  objectives?: string; // learning objectives
  prerequisites?: string; // what attendees should know
  takeaways?: string; // key takeaways
  slides?: string; // link to slides/materials
  additionalNotes?: string; // additional information for organizers
  // System fields
  aiFeedback?: string;
  createdAt: any;
  updatedAt?: any;
  uploadLinks?: string[];
  hasSlides?: boolean;
  aiEnhancements?: {
    improvedTitle: string;
    improvedAbstract: string;
    extraTags: string[];
    enhancedAt: any;
  };
  submittedDate?: string;
  reviewedDate?: string;
  scheduledDate?: string;
  reviewNotes?: string;
  rejectionReason?: string;
}

export interface UserProfile {
  id?: string;
  name: string;
  displayName?: string; // Display name for the user
  email: string;
  role: 'speaker' | 'eventManager' | 'admin';
  // Approval system for event managers
  approvalStatus?: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  approvedAt?: any;
  bio?: string;
  expertise?: string[];
  linkedIn?: string;
  twitter?: string;
  profilePicture?: string;
  profileSummary?: string;
  // Additional speaker-specific fields
  phoneNumber?: string;
  organization?: string;
  company?: string; // Company name for event managers
  jobTitle?: string;
  speakingHistory?: SpeakingHistoryItem[];
  // Enhanced professional fields
  website?: string;
  github?: string;
  portfolio?: string;
  education?: string;
  certifications?: string[];
  awards?: string[];
  yearsOfExperience?: number;
  previousCompanies?: string[];
  // New speaker registration fields
  mobileNumber?: string;
  track?: string;
  sessionCategory?: 'Master Class' | 'Demo Pod' | 'Talk' | 'Workshop' | 'Panel Discussion' | 'Keynote';
  tshirtSize?: 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL' | 'XXXL';
  speaker2Name?: string;
  speaker2Email?: string;
  speaker2TshirtSize?: 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL' | 'XXXL';
  foodChoice?: 'Vegetarian' | 'Non-Vegetarian';
  bloodGroup?: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
  emergencyContactName?: string;
  emergencyContactNumber?: string;
  linkedInProfile?: string;
  sapCommunityUrl?: string;
  // System fields
  createdAt: any;
  updatedAt?: any;
}

export interface Communication {
  id?: string;
  recipientId: string;
  senderId: string;
  subject: string;
  body: string;
  read: boolean;
  createdAt: any;
}

export interface ChatMessage {
  id?: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderRole: 'speaker' | 'eventManager';
  message: string;
  timestamp: any;
  read: boolean;
  attachments?: string[];
}

export interface Conversation {
  id?: string;
  participants: string[];
  participantNames: string[];
  speakerId: string;
  organizerId: string;
  speakerName: string;
  organizerName: string;
  lastMessage: string;
  lastMessageTime: any;
  unreadCount: number;
  status: 'active' | 'archived';
}

export interface AgendaItem {
  id?: string;
  title: string;
  speakerId?: string;
  speakerName?: string;
  proposalId?: string;
  startTime: any;
  endTime: any;
  room?: string;
  description?: string;
}

export const proposalService = {
  // Create a new proposal
  async createProposal(proposal: Omit<Proposal, 'id' | 'createdAt'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, 'proposals'), {
        ...proposal,
        createdAt: serverTimestamp()
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating proposal:', error);
      throw error;
    }
  },

  // Get proposals for a specific speaker
  async getProposalsBySpeaker(speakerId: string): Promise<Proposal[]> {
    try {
      const q = query(
        collection(db, 'proposals'),
        where('speakerId', '==', speakerId),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Proposal));
    } catch (error) {
      console.error('Error fetching proposals:', error);
      throw error;
    }
  },

  // Update proposal with AI feedback
  async updateProposalFeedback(proposalId: string, aiFeedback: string): Promise<void> {
    try {
      const proposalRef = doc(db, 'proposals', proposalId);
      await updateDoc(proposalRef, {
        aiFeedback,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error updating proposal feedback:', error);
      throw error;
    }
  },

  // Get all proposals (for organizers)
  async getAllProposals(): Promise<Proposal[]> {
    try {
      const q = query(
        collection(db, 'proposals'),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Proposal));
    } catch (error) {
      console.error('Error fetching all proposals:', error);
      throw error;
    }
  },

  // Update proposal status (for organizers)
  async updateProposalStatus(proposalId: string, status: 'approved' | 'rejected', reviewNotes?: string): Promise<void> {
    try {
      const proposalRef = doc(db, 'proposals', proposalId);
      await updateDoc(proposalRef, {
        status,
        reviewNotes: reviewNotes || '',
        reviewedAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error updating proposal status:', error);
      throw error;
    }
  },

  // Subscribe to proposals changes
  subscribeToProposals(speakerId: string, callback: (proposals: Proposal[]) => void): Unsubscribe {
    const q = query(
      collection(db, 'proposals'),
      where('speakerId', '==', speakerId),
      orderBy('createdAt', 'desc')
    );
    
    return onSnapshot(q, (querySnapshot) => {
      const proposals = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Proposal));
      callback(proposals);
    });
  },

  // Subscribe to all proposals (for organizers)
  subscribeToAllProposals(callback: (proposals: Proposal[]) => void): Unsubscribe {
    const q = query(
      collection(db, 'proposals'),
      orderBy('createdAt', 'desc')
    );
    
    return onSnapshot(q, (querySnapshot) => {
      const proposals = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Proposal));
      callback(proposals);
    });
  }
};

export const userService = {
  // Get user profile
  async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      const userDoc = await getDoc(doc(db, 'users', userId));
      if (userDoc.exists()) {
        return { id: userDoc.id, ...userDoc.data() } as UserProfile;
      }
      return null;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  },

  // Update user profile
  async updateUserProfile(userId: string, profileData: Partial<UserProfile>): Promise<void> {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        ...profileData,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  }
};

// Chat Services
export const chatService = {
  // Create a new conversation
  async createConversation(participants: string[], participantNames: string[]): Promise<string> {
    try {
      const conversationData = {
        participants,
        participantNames,
        lastMessage: '',
        lastMessageTime: serverTimestamp(),
        status: 'active'
      };
      
      const docRef = await addDoc(collection(db, 'conversations'), conversationData);
      return docRef.id;
    } catch (error) {
      console.error('Error creating conversation:', error);
      throw error;
    }
  },

  // Send a message
  async sendMessage(conversationId: string, senderId: string, senderName: string, senderRole: 'speaker' | 'eventManager', message: string): Promise<void> {
    try {
      const messageData: Omit<ChatMessage, 'id'> = {
        conversationId,
        senderId,
        senderName,
        senderRole,
        message,
        timestamp: serverTimestamp(),
        read: false
      };

      await addDoc(collection(db, 'messages'), messageData);
      
      // Update conversation last message
      await updateDoc(doc(db, 'conversations', conversationId), {
        lastMessage: message,
        lastMessageTime: serverTimestamp()
      });
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  },

  // Mark messages as read
  async markMessagesAsRead(conversationId: string, userId: string): Promise<void> {
    try {
      const messagesQuery = query(
        collection(db, 'messages'),
        where('conversationId', '==', conversationId),
        where('senderId', '!=', userId),
        where('read', '==', false)
      );

      const snapshot = await getDocs(messagesQuery);
      
      const updatePromises = snapshot.docs.map(messageDoc =>
        updateDoc(doc(db, 'messages', messageDoc.id), { read: true })
      );

      await Promise.all(updatePromises);
    } catch (error) {
      console.error('Error marking messages as read:', error);
      throw error;
    }
  },

  // Subscribe to conversations for a user
  subscribeToConversations(userId: string, callback: (conversations: Conversation[]) => void): Unsubscribe {
    const conversationsQuery = query(
      collection(db, 'conversations'),
      where('participants', 'array-contains', userId),
      orderBy('lastMessageTime', 'desc')
    );

    return onSnapshot(conversationsQuery, (snapshot) => {
      const conversations = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Conversation[];
      
      callback(conversations);
    });
  },

  // Subscribe to messages for a conversation
  subscribeToMessages(conversationId: string, callback: (messages: ChatMessage[]) => void): Unsubscribe {
    const messagesQuery = query(
      collection(db, 'messages'),
      where('conversationId', '==', conversationId),
      orderBy('timestamp', 'asc')
    );

    return onSnapshot(messagesQuery, (snapshot) => {
      const messages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ChatMessage[];
      
      callback(messages);
    });
  }
};

export const communicationService = {
  // Get messages for a user
  async getMessagesForUser(userId: string): Promise<Communication[]> {
    try {
      const q = query(
        collection(db, 'communications'),
        where('recipientId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Communication));
    } catch (error) {
      console.error('Error fetching messages:', error);
      throw error;
    }
  },

  // Mark message as read
  async markMessageAsRead(messageId: string): Promise<void> {
    try {
      const messageRef = doc(db, 'communications', messageId);
      await updateDoc(messageRef, { read: true });
    } catch (error) {
      console.error('Error marking message as read:', error);
      throw error;
    }
  }
};

export const agendaService = {
  // Get agenda items
  async getAgenda(): Promise<AgendaItem[]> {
    try {
      const q = query(collection(db, 'agenda'), orderBy('startTime', 'asc'));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as AgendaItem));
    } catch (error) {
      console.error('Error fetching agenda:', error);
      throw error;
    }
  },

  // Get agenda items for a specific speaker
  async getAgendaForSpeaker(speakerId: string): Promise<AgendaItem[]> {
    try {
      const q = query(
        collection(db, 'agenda'),
        where('speakerId', '==', speakerId),
        orderBy('startTime', 'asc')
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as AgendaItem));
    } catch (error) {
      console.error('Error fetching speaker agenda:', error);
      throw error;
    }
  },

  // Schedule an approved proposal
  async scheduleProposal(proposalId: string, scheduleData: {
    startTime: Date;
    endTime: Date;
    room?: string;
    description?: string;
  }): Promise<string> {
    try {
      // Get the proposal details first
      const proposalDoc = await getDoc(doc(db, 'proposals', proposalId));
      if (!proposalDoc.exists()) {
        throw new Error('Proposal not found');
      }
      
      const proposal = proposalDoc.data();
      const speakerProfile = await userService.getUserProfile(proposal.speakerId);
      
      // Create agenda item
      const agendaItem: Omit<AgendaItem, 'id'> = {
        title: proposal.title,
        speakerId: proposal.speakerId,
        speakerName: speakerProfile?.name || 'Unknown Speaker',
        proposalId: proposalId,
        startTime: scheduleData.startTime,
        endTime: scheduleData.endTime,
        room: scheduleData.room,
        description: scheduleData.description || proposal.abstract
      };
      
      // Add to agenda collection
      const docRef = await addDoc(collection(db, 'agenda'), agendaItem);
      
      // Update proposal status to scheduled
      await updateDoc(doc(db, 'proposals', proposalId), {
        status: 'scheduled',
        scheduledDate: new Date()
      });
      
      return docRef.id;
    } catch (error) {
      console.error('Error scheduling proposal:', error);
      throw error;
    }
  },

  // Update existing schedule
  async updateSchedule(agendaId: string, updates: Partial<AgendaItem>): Promise<void> {
    try {
      const agendaDoc = doc(db, 'agenda', agendaId);
      await updateDoc(agendaDoc, updates);
    } catch (error) {
      console.error('Error updating schedule:', error);
      throw error;
    }
  },

  // Delete schedule and revert proposal status
  async deleteSchedule(agendaId: string): Promise<void> {
    try {
      // Get agenda item to find the associated proposal
      const agendaDoc = await getDoc(doc(db, 'agenda', agendaId));
      if (agendaDoc.exists()) {
        const agendaData = agendaDoc.data();
        
        // Update proposal status back to approved
        if (agendaData.proposalId) {
          await updateDoc(doc(db, 'proposals', agendaData.proposalId), {
            status: 'approved'
          });
        }
      }
      
      // Delete the agenda item
      await deleteDoc(doc(db, 'agenda', agendaId));
    } catch (error) {
      console.error('Error deleting schedule:', error);
      throw error;
    }
  }
};

export const eventService = {
  async createEvent(event: Omit<Event, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, 'events'), {
        ...event,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating event:', error);
      throw error;
    }
  },

  async getEvents(): Promise<Event[]> {
    try {
      // Try with orderBy first
      try {
        const q = query(collection(db, 'events'), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Event));
      } catch (indexError) {
        console.warn('OrderBy query failed, trying without ordering:', indexError);
        // Fallback: get all events without ordering
        const querySnapshot = await getDocs(collection(db, 'events'));
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Event));
      }
    } catch (error) {
      console.error('Error fetching events:', error);
      throw error;
    }
  },

  async getEventById(eventId: string): Promise<Event | null> {
    try {
      const docRef = doc(db, 'events', eventId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Event;
      }
      return null;
    } catch (error) {
      console.error('Error fetching event:', error);
      throw error;
    }
  },

  async getPublishedEvents(): Promise<Event[]> {
    try {
      // First try without orderBy to avoid indexing issues
      const q = query(
        collection(db, 'events'), 
        where('status', '==', 'published')
      );
      const querySnapshot = await getDocs(q);
      const events = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Event));
      
      // Sort manually by startDate
      return events.sort((a, b) => {
        const dateA = a.startDate?.toDate ? a.startDate.toDate() : new Date(a.startDate);
        const dateB = b.startDate?.toDate ? b.startDate.toDate() : new Date(b.startDate);
        return dateA.getTime() - dateB.getTime();
      });
    } catch (error) {
      console.error('Error fetching published events:', error);
      throw error;
    }
  },

  async getProposalsByEvent(eventId: string): Promise<Proposal[]> {
    try {
      const q = query(
        collection(db, 'proposals'),
        where('eventId', '==', eventId),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Proposal));
    } catch (error) {
      console.error('Error fetching event proposals:', error);
      throw error;
    }
  },

  async updateEventAgenda(eventId: string, agenda: EventAgendaItem[]): Promise<void> {
    try {
      await updateDoc(doc(db, 'events', eventId), {
        agenda,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error updating event agenda:', error);
      throw error;
    }
  },

  async assignProposalToTimeSlot(proposalId: string, eventId: string, timeSlot: string, date: any): Promise<void> {
    try {
      // Update the proposal with assigned time slot
      await updateDoc(doc(db, 'proposals', proposalId), {
        status: 'scheduled',
        assignedTimeSlot: timeSlot,
        assignedDate: date,
        updatedAt: serverTimestamp()
      });

      // Update the event agenda
      const event = await this.getEventById(eventId);
      if (event && event.agenda) {
        const updatedAgenda = event.agenda.map(item => 
          item.timeSlot === timeSlot ? { ...item, proposalId, isAssigned: true } : item
        );
        await this.updateEventAgenda(eventId, updatedAgenda);
      }
    } catch (error) {
      console.error('Error assigning proposal to time slot:', error);
      throw error;
    }
  },

  async updateEvent(eventId: string, updates: Partial<Event>): Promise<void> {
    try {
      await updateDoc(doc(db, 'events', eventId), {
        ...updates,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error updating event:', error);
      throw error;
    }
  }
};
