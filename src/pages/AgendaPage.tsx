import React, { useState, useEffect } from 'react';
import { Clock, MapPin, Calendar, Download } from 'lucide-react';
import { agendaService, type AgendaItem } from '../services/firestoreService';
import { useAuth } from '../contexts/AuthContext';

interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  location?: string;
  description?: string;
  type: 'presentation' | 'meeting' | 'break';
}

const AgendaPage: React.FC = () => {
  const [agendaItems, setAgendaItems] = useState<AgendaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const { currentUser } = useAuth();

  useEffect(() => {
    loadAgenda();
  }, []);

  const loadAgenda = async () => {
    try {
      setLoading(true);
      setError(null);
      const items = await agendaService.getAgenda();
      
      // Filter items for current speaker if user is logged in
      const filteredItems = currentUser ? 
        items.filter(item => item.speakerId === currentUser.uid) : 
        items;
      
      setAgendaItems(filteredItems);
      
      // Convert to calendar events
      const events: CalendarEvent[] = filteredItems.map(item => ({
        id: item.id!,
        title: item.title,
        start: item.startTime.toDate(),
        end: item.endTime.toDate(),
        location: item.room,
        description: item.description,
        type: 'presentation'
      }));
      setCalendarEvents(events);
      
    } catch (err) {
      console.error('Error loading agenda:', err);
      setError('Failed to load agenda. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (startTime: any, endTime: any) => {
    if (!startTime || !endTime) return 'Time TBD';
    
    try {
      const start = startTime.toDate ? startTime.toDate() : new Date(startTime);
      const end = endTime.toDate ? endTime.toDate() : new Date(endTime);
      
      return `${start.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit', 
        hour12: true 
      })} - ${end.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit', 
        hour12: true 
      })}`;
    } catch (err) {
      return 'Time TBD';
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'Date TBD';
    
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return date.toLocaleDateString('en-US', { 
        weekday: 'long',
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    } catch (err) {
      return 'Date TBD';
    }
  };

  const addToCalendar = (item: AgendaItem) => {
    if (!item.startTime || !item.endTime) return;

    try {
      const start = item.startTime.toDate();
      const end = item.endTime.toDate();
      
      // Format for ICS file
      const formatDateForICS = (date: Date) => {
        return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      };

      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Speaker Lifecycle//Calendar//EN',
        'BEGIN:VEVENT',
        `UID:${item.id}-${Date.now()}@speakerlifecycle.com`,
        `DTSTART:${formatDateForICS(start)}`,
        `DTEND:${formatDateForICS(end)}`,
        `SUMMARY:${item.title}`,
        `DESCRIPTION:${item.description || 'Conference Session'}`,
        `LOCATION:${item.room || 'Conference Center'}`,
        'STATUS:CONFIRMED',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\n');

      // Create download link
      const blob = new Blob([icsContent], { type: 'text/calendar' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${item.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.ics`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
    } catch (err) {
      console.error('Error creating calendar event:', err);
      alert('Failed to create calendar event. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your schedule...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={loadAgenda} 
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Speaking Schedule</h1>
              <p className="text-gray-600 mt-2">
                {currentUser ? `Your scheduled sessions` : 'Conference Schedule'}
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowCalendar(!showCalendar)}
                className={`flex items-center px-4 py-2 rounded-lg border transition-colors ${
                  showCalendar 
                    ? 'bg-blue-600 text-white border-blue-600' 
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                <Calendar className="h-4 w-4 mr-2" />
                {showCalendar ? 'List View' : 'Calendar View'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {showCalendar ? (
          <CalendarView events={calendarEvents} />
        ) : (
          <>
            {agendaItems.length === 0 ? (
              <div className="bg-white rounded-lg shadow p-8 text-center">
                <Calendar className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600 text-lg">No scheduled sessions yet.</p>
                <p className="text-gray-500 text-sm mt-2">
                  {currentUser ? 'Your approved proposals will appear here once scheduled.' : 'Check back later for updates!'}
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {agendaItems.map((item) => (
                  <div key={item.id} className="bg-white rounded-lg shadow hover:shadow-md transition-shadow">
                    <div className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-3">
                            <div className="flex items-center text-sm text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                              <Clock className="h-4 w-4 mr-1" />
                              {formatTime(item.startTime, item.endTime)}
                            </div>
                            <div className="flex items-center text-sm text-gray-600">
                              <MapPin className="h-4 w-4 mr-1" />
                              {item.room || 'Room TBD'}
                            </div>
                          </div>
                          
                          <h3 className="text-xl font-semibold text-gray-900 mb-2">
                            {item.title}
                          </h3>
                          
                          <p className="text-gray-600 mb-2">
                            {formatDate(item.startTime)}
                          </p>
                          
                          {item.description && (
                            <p className="text-gray-700 mb-4">{item.description}</p>
                          )}
                          
                          <div className="flex items-center space-x-3">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Scheduled
                            </span>
                            {item.speakerName && (
                              <span className="text-sm text-gray-600">
                                Speaker: {item.speakerName}
                              </span>
                            )}
                          </div>
                        </div>
                        
                        <div className="ml-6 flex flex-col space-y-2">
                          <button
                            onClick={() => addToCalendar(item)}
                            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            <Download className="h-4 w-4 mr-2" />
                            Add to Calendar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

// Microsoft Teams-like Calendar View Component
const CalendarView: React.FC<{ events: CalendarEvent[] }> = ({ events }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const formatCalendarDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    });
  };

  const getWeekDays = (date: Date) => {
    const start = new Date(date);
    const day = start.getDay();
    const diff = start.getDate() - day;
    start.setDate(diff);
    
    const days = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(start);
      day.setDate(start.getDate() + i);
      days.push(day);
    }
    return days;
  };

  const getEventsForDate = (date: Date) => {
    return events.filter(event => {
      const eventDate = new Date(event.start);
      return eventDate.toDateString() === date.toDateString();
    });
  };

  const weekDays = getWeekDays(currentDate);

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Calendar Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">
            {formatCalendarDate(currentDate)}
          </h2>
          <div className="flex space-x-2">
            <button
              onClick={() => {
                const prev = new Date(currentDate);
                prev.setDate(prev.getDate() - 7);
                setCurrentDate(prev);
              }}
              className="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded"
            >
              ←
            </button>
            <button
              onClick={() => setCurrentDate(new Date())}
              className="px-3 py-1 text-blue-600 hover:bg-blue-50 rounded"
            >
              Today
            </button>
            <button
              onClick={() => {
                const next = new Date(currentDate);
                next.setDate(next.getDate() + 7);
                setCurrentDate(next);
              }}
              className="px-3 py-1 text-gray-600 hover:bg-gray-100 rounded"
            >
              →
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-px bg-gray-200">
        {/* Day Headers */}
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="bg-gray-50 px-3 py-2 text-center text-sm font-medium text-gray-700">
            {day}
          </div>
        ))}
        
        {/* Calendar Days */}
        {weekDays.map((day, index) => {
          const dayEvents = getEventsForDate(day);
          const isToday = day.toDateString() === new Date().toDateString();
          
          return (
            <div key={index} className="bg-white min-h-[120px] p-2">
              <div className={`text-sm font-medium mb-2 ${
                isToday ? 'text-blue-600' : 'text-gray-900'
              }`}>
                {day.getDate()}
              </div>
              
              <div className="space-y-1">
                {dayEvents.map((event) => (
                  <div
                    key={event.id}
                    className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium truncate"
                    title={`${event.title} at ${event.start.toLocaleTimeString('en-US', { 
                      hour: 'numeric', 
                      minute: '2-digit', 
                      hour12: true 
                    })}`}
                  >
                    {event.start.toLocaleTimeString('en-US', { 
                      hour: 'numeric', 
                      minute: '2-digit', 
                      hour12: true 
                    })} {event.title}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AgendaPage;
