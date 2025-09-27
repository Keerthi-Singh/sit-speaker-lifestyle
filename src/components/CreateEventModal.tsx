import React, { useState } from 'react';
import { 
  Calendar, 
  Tag,
  X,
  Plus
} from 'lucide-react';
import { eventService, type Event } from '../services/firestoreService';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { useAuth } from '../contexts/AuthContext';

interface CreateEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEventCreated?: (event: Event) => void;
}

const CreateEventModal: React.FC<CreateEventModalProps> = ({ isOpen, onClose, onEventCreated }) => {
  const { userProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [currentTag, setCurrentTag] = useState('');
  
  const [event, setEvent] = useState({
    title: '',
    description: '',
    startDate: '',
    endDate: '',
    location: '',
    isVirtual: false,
    virtualLink: '',
    maxSpeakers: 10,
    registrationDeadline: '',
    eventType: 'conference' as const,
    tags: [] as string[],
    bannerImage: '',
    status: 'draft' as const,
  });

  const eventTypes = [
    { value: 'conference', label: 'Conference', icon: '🎤' },
    { value: 'workshop', label: 'Workshop', icon: '🛠️' },
    { value: 'meetup', label: 'Meetup', icon: '☕' },
    { value: 'webinar', label: 'Webinar', icon: '💻' },
    { value: 'hackathon', label: 'Hackathon', icon: '🏆' },
  ];

  const handleSubmit = async (e: React.FormEvent, publish: boolean = false) => {
    e.preventDefault();
    if (!userProfile) return;

    setLoading(true);
    try {
      const eventData = {
        ...event,
        startDate: new Date(event.startDate),
        endDate: new Date(event.endDate),
        registrationDeadline: new Date(event.registrationDeadline),
        organizers: [userProfile.id!],
        organizerId: userProfile.id!,
        organizerName: userProfile.name,
        status: publish ? 'published' as const : 'draft' as const,
        agenda: [], // Initialize empty agenda
      };

      const eventId = await eventService.createEvent(eventData);
      const createdEvent = { ...eventData, id: eventId, createdAt: new Date(), updatedAt: new Date() };
      
      onEventCreated?.(createdEvent);
      onClose();
      
      // Reset form
      setEvent({
        title: '',
        description: '',
        startDate: '',
        endDate: '',
        location: '',
        isVirtual: false,
        virtualLink: '',
        maxSpeakers: 10,
        registrationDeadline: '',
        eventType: 'conference',
        tags: [],
        bannerImage: '',
        status: 'draft',
      });
    } catch (error) {
      console.error('Error creating event:', error);
      alert('Failed to create event. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const addTag = () => {
    if (currentTag.trim() && !event.tags.includes(currentTag.trim())) {
      setEvent(prev => ({
        ...prev,
        tags: [...prev.tags, currentTag.trim()]
      }));
      setCurrentTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setEvent(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Calendar className="h-5 w-5" />
            <span>Create New Event</span>
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Event Title *</label>
                <Input
                  value={event.title}
                  onChange={(e) => setEvent(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="SAP TechEd 2025 - Innovation Summit"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description *</label>
                <Textarea
                  value={event.description}
                  onChange={(e) => setEvent(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Join us for an amazing event featuring cutting-edge SAP technologies..."
                  rows={4}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Event Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    {eventTypes.slice(0, 4).map((type) => (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() => setEvent(prev => ({ ...prev, eventType: type.value as any }))}
                        className={`p-3 rounded-lg border text-center transition-colors ${
                          event.eventType === type.value
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="text-2xl mb-1">{type.icon}</div>
                        <div className="text-sm font-medium">{type.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Banner Image URL</label>
                  <Input
                    value={event.bannerImage}
                    onChange={(e) => setEvent(prev => ({ ...prev, bannerImage: e.target.value }))}
                    placeholder="https://example.com/banner.jpg"
                  />
                  <p className="text-xs text-gray-500 mt-1">Optional: Add a banner image for your event</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Date & Location */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Date & Location</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Start Date & Time *</label>
                  <Input
                    type="datetime-local"
                    value={event.startDate}
                    onChange={(e) => setEvent(prev => ({ ...prev, startDate: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">End Date & Time *</label>
                  <Input
                    type="datetime-local"
                    value={event.endDate}
                    onChange={(e) => setEvent(prev => ({ ...prev, endDate: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Registration Deadline *</label>
                <Input
                  type="datetime-local"
                  value={event.registrationDeadline}
                  onChange={(e) => setEvent(prev => ({ ...prev, registrationDeadline: e.target.value }))}
                  required
                />
              </div>

              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={event.isVirtual}
                    onChange={(e) => setEvent(prev => ({ ...prev, isVirtual: e.target.checked }))}
                    className="rounded"
                  />
                  <span className="text-sm font-medium">Virtual Event</span>
                </label>
              </div>

              {event.isVirtual ? (
                <div>
                  <label className="block text-sm font-medium mb-2">Virtual Meeting Link</label>
                  <Input
                    value={event.virtualLink}
                    onChange={(e) => setEvent(prev => ({ ...prev, virtualLink: e.target.value }))}
                    placeholder="https://meet.example.com/event-room"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium mb-2">Location *</label>
                  <Input
                    value={event.location}
                    onChange={(e) => setEvent(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="Convention Center, City, Country"
                    required={!event.isVirtual}
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Additional Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Additional Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Maximum Speakers</label>
                <Input
                  type="number"
                  value={event.maxSpeakers}
                  onChange={(e) => setEvent(prev => ({ ...prev, maxSpeakers: parseInt(e.target.value) || 10 }))}
                  min="1"
                  max="100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Tags</label>
                <div className="flex space-x-2 mb-2">
                  <Input
                    value={currentTag}
                    onChange={(e) => setCurrentTag(e.target.value)}
                    placeholder="Add a tag..."
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  />
                  <Button type="button" onClick={addTag} size="sm">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {event.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary" className="flex items-center space-x-1">
                      <Tag className="h-3 w-3" />
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="ml-1 hover:text-red-500"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-6 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="outline" disabled={loading}>
              {loading ? 'Saving...' : 'Save as Draft'}
            </Button>
            <Button 
              type="button" 
              onClick={(e) => handleSubmit(e, true)}
              disabled={loading}
              className="bg-green-600 hover:bg-green-700"
            >
              {loading ? 'Publishing...' : 'Publish Event'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateEventModal;
