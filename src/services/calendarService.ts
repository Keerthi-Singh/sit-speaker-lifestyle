import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  query, 
  where, 
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../config/firebase';

export interface CalendarEvent {
  id?: string;
  userId: string;
  proposalId: string;
  proposalTitle: string;
  date: Date;
  startTime: string;
  endTime: string;
  location?: string;
  notes?: string;
  createdAt?: any;
  updatedAt?: any;
}

export const calendarService = {
  // Create a new calendar event
  async createEvent(event: Omit<CalendarEvent, 'id' | 'createdAt'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, 'calendarEvents'), {
        ...event,
        date: event.date.toISOString(),
        createdAt: serverTimestamp()
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating calendar event:', error);
      throw error;
    }
  },

  // Get events for a specific user
  async getEventsForUser(userId: string): Promise<CalendarEvent[]> {
    try {
      const q = query(
        collection(db, 'calendarEvents'),
        where('userId', '==', userId)
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: new Date(doc.data().date)
      } as CalendarEvent));
    } catch (error) {
      console.error('Error fetching calendar events:', error);
      throw error;
    }
  },

  // Update an existing event
  async updateEvent(eventId: string, updates: Partial<CalendarEvent>): Promise<void> {
    try {
      const eventRef = doc(db, 'calendarEvents', eventId);
      const updateData: any = {
        ...updates,
        updatedAt: serverTimestamp()
      };
      
      if (updates.date) {
        updateData.date = updates.date.toISOString();
      }
      
      await updateDoc(eventRef, updateData);
    } catch (error) {
      console.error('Error updating calendar event:', error);
      throw error;
    }
  },

  // Delete an event
  async deleteEvent(eventId: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'calendarEvents', eventId));
    } catch (error) {
      console.error('Error deleting calendar event:', error);
      throw error;
    }
  },

  // Generate ICS file content for calendar export
  generateICSFile(events: CalendarEvent[]): string {
    const icsLines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Speaker Lifecycle//Speaker Dashboard//EN',
      'CALSCALE:GREGORIAN'
    ];

    events.forEach(event => {
      const startDateTime = new Date(`${event.date.toDateString()} ${event.startTime}`);
      const endDateTime = new Date(`${event.date.toDateString()} ${event.endTime}`);
      
      const formatDateTime = (date: Date): string => {
        return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      };

      icsLines.push(
        'BEGIN:VEVENT',
        `UID:${event.id}@speakerlifecycle.com`,
        `DTSTART:${formatDateTime(startDateTime)}`,
        `DTEND:${formatDateTime(endDateTime)}`,
        `SUMMARY:${event.proposalTitle}`,
        `DESCRIPTION:Speaking session: ${event.proposalTitle}`,
        event.location ? `LOCATION:${event.location}` : '',
        `CREATED:${formatDateTime(new Date())}`,
        'END:VEVENT'
      );
    });

    icsLines.push('END:VCALENDAR');
    return icsLines.filter(line => line !== '').join('\r\n');
  },

  // Download ICS file
  downloadICSFile(events: CalendarEvent[], filename: string = 'speaking-schedule.ics'): void {
    const icsContent = this.generateICSFile(events);
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
