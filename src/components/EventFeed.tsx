import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, 
  MapPin, 
  Users, 
  Clock, 
  Tag,
  ArrowRight,
  Globe,
  Heart,
  MessageCircle,
  Share2
} from 'lucide-react';
import { eventService, type Event } from '../services/firestoreService';
import { Card, CardContent, CardHeader } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { useAuth } from '../contexts/AuthContext';

interface EventFeedProps {
  onEventSelect?: (event: Event) => void;
  refreshKey?: number;
}

const EventFeed: React.FC<EventFeedProps> = ({ onEventSelect, refreshKey }) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const { userProfile, currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadEvents();
  }, [refreshKey]);

  const handleRegisterAsSpeaker = (event: Event) => {
    if (currentUser) {
      // User is logged in, check their role
      if (userProfile?.role === 'speaker') {
        // Already a speaker, go to proposal form
        onEventSelect?.(event);
      } else {
        // Logged in but not a speaker, redirect to speaker registration
        navigate(`/speaker-registration/${event.id}`);
      }
    } else {
      // Not logged in, redirect to login with event context
      navigate(`/login?eventId=${event.id}&action=register`);
    }
  };

  const loadEvents = async () => {
    try {
      setLoading(true);
      console.log('Starting to load events...');
      
      // First try to get all events for debugging
      const allEvents = await eventService.getEvents();
      console.log('All events from database:', allEvents);
      console.log('Number of events found:', allEvents.length);
      
      // Show details of each event
      allEvents.forEach((event, index) => {
        console.log(`Event ${index + 1}:`, {
          id: event.id,
          title: event.title,
          status: event.status,
          startDate: event.startDate
        });
      });
      
      // Filter published events manually as fallback
      const publishedEvents = allEvents.filter(event => event.status === 'published');
      console.log('Filtered published events:', publishedEvents);
      console.log('Number of published events:', publishedEvents.length);
      
      // Try the service method as well
      try {
        const publishedFromService = await eventService.getPublishedEvents();
        console.log('Published events from service:', publishedFromService);
        setEvents(publishedFromService.length > 0 ? publishedFromService : publishedEvents);
      } catch (serviceError) {
        console.warn('Service method failed, using manual filter:', serviceError);
        setEvents(publishedEvents);
      }
      
    } catch (error) {
      console.error('Error loading events:', error);
      // Show a more detailed error message
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      alert(`Error loading events: ${errorMessage}. Check console for details.`);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: any) => {
    if (!date) return '';
    const d = date.toDate ? date.toDate() : new Date(date);
    return d.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const getEventStatus = (event: Event) => {
    const now = new Date();
    const startDate = event.startDate.toDate ? event.startDate.toDate() : new Date(event.startDate);
    const endDate = event.endDate.toDate ? event.endDate.toDate() : new Date(event.endDate);
    
    if (now < startDate) return 'upcoming';
    if (now >= startDate && now <= endDate) return 'ongoing';
    return 'completed';
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'upcoming':
        return <Badge className="bg-blue-100 text-blue-800">Upcoming</Badge>;
      case 'ongoing':
        return <Badge className="bg-green-100 text-green-800">Live Now</Badge>;
      case 'completed':
        return <Badge className="bg-gray-100 text-gray-800">Completed</Badge>;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </CardHeader>
            <CardContent>
              <div className="h-32 bg-gray-200 rounded mb-4"></div>
              <div className="space-y-2">
                <div className="h-3 bg-gray-200 rounded"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Upcoming Events</h2>
        <p className="text-gray-600">Join amazing events and share your expertise</p>
      </div>

      {events.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Published Events Yet</h3>
            <p className="text-gray-500">
              Create an event and make sure to click "Publish Event" (not "Save as Draft") to see it here!
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {events.map((event, index) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="hover:shadow-lg transition-shadow duration-300 overflow-hidden">
                {/* Event Banner */}
                {event.bannerImage && (
                  <div className="relative h-48 overflow-hidden">
                    <img 
                      src={event.bannerImage} 
                      alt={event.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-4 left-4">
                      {getStatusBadge(getEventStatus(event))}
                    </div>
                  </div>
                )}

                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <Badge variant="outline" className="text-xs">
                          {event.eventType.toUpperCase()}
                        </Badge>
                        {!event.bannerImage && getStatusBadge(getEventStatus(event))}
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{event.title}</h3>
                      <p className="text-gray-600 text-sm">{event.description}</p>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="pt-0">
                  {/* Event Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Calendar className="h-4 w-4" />
                      <span>{formatDate(event.startDate)} - {formatDate(event.endDate)}</span>
                    </div>
                    
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      {event.isVirtual ? (
                        <>
                          <Globe className="h-4 w-4" />
                          <span>Virtual Event</span>
                        </>
                      ) : (
                        <>
                          <MapPin className="h-4 w-4" />
                          <span>{event.location}</span>
                        </>
                      )}
                    </div>

                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Users className="h-4 w-4" />
                      <span>By {event.organizerName}</span>
                    </div>

                    {event.registrationDeadline && (
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Clock className="h-4 w-4" />
                        <span>Deadline: {formatDate(event.registrationDeadline)}</span>
                      </div>
                    )}
                  </div>

                  {/* Tags */}
                  {event.tags && event.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {event.tags.slice(0, 4).map((tag, tagIndex) => (
                        <Badge key={tagIndex} variant="secondary" className="text-xs">
                          <Tag className="h-3 w-3 mr-1" />
                          {tag}
                        </Badge>
                      ))}
                      {event.tags.length > 4 && (
                        <Badge variant="secondary" className="text-xs">
                          +{event.tags.length - 4} more
                        </Badge>
                      )}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="flex items-center space-x-4">
                      {/* Instagram-style interaction buttons */}
                      <button className="flex items-center space-x-1 text-gray-500 hover:text-red-500 transition-colors">
                        <Heart className="h-4 w-4" />
                        <span className="text-sm">24</span>
                      </button>
                      <button className="flex items-center space-x-1 text-gray-500 hover:text-blue-500 transition-colors">
                        <MessageCircle className="h-4 w-4" />
                        <span className="text-sm">8</span>
                      </button>
                      <button className="text-gray-500 hover:text-green-500 transition-colors">
                        <Share2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        Learn More
                      </Button>
                      {getEventStatus(event) === 'upcoming' && (
                        <>
                          {userProfile?.role === 'speaker' ? (
                            <Button 
                              size="sm"
                              onClick={() => onEventSelect?.(event)}
                              className="flex items-center space-x-1"
                            >
                              <span>Apply to Speak</span>
                              <ArrowRight className="h-3 w-3" />
                            </Button>
                          ) : (
                            <Button 
                              size="sm"
                              onClick={() => handleRegisterAsSpeaker(event)}
                              className="flex items-center space-x-1 bg-green-600 hover:bg-green-700"
                            >
                              <span>Register as Speaker</span>
                              <ArrowRight className="h-3 w-3" />
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EventFeed;
