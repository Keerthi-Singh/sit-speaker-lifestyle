import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar as CalendarIcon, Download, X, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { calendarService } from '../services/calendarService';
import type { CalendarEvent } from '../services/calendarService';
import type { Proposal } from '../services/firestoreService';

interface SpeakerCalendarProps {
  userId: string;
  proposals: Proposal[];
  isOpen: boolean;
  onClose: () => void;
}

const ProposalCard: React.FC<{
  proposal: Proposal;
  onSchedule: (proposal: Proposal) => void;
}> = ({ proposal, onSchedule }) => {
  return (
    <motion.div
      className="p-3 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
      whileHover={{ scale: 1.02 }}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <h4 className="text-sm font-medium text-gray-900 truncate">
              {proposal.title}
            </h4>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Status: {proposal.status}
          </p>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => onSchedule(proposal)}
          className="ml-2"
        >
          <Plus className="h-3 w-3" />
        </Button>
      </div>
    </motion.div>
  );
};

const SpeakerCalendar: React.FC<SpeakerCalendarProps> = ({
  userId,
  proposals,
  isOpen,
  onClose
}) => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(null);
  const [scheduleForm, setScheduleForm] = useState({
    date: '',
    startTime: '09:00',
    endTime: '10:00',
    location: ''
  });

  useEffect(() => {
    if (isOpen && userId) {
      loadCalendarEvents();
    }
  }, [isOpen, userId]);

  const loadCalendarEvents = async () => {
    try {
      const calendarEvents = await calendarService.getEventsForUser(userId);
      setEvents(calendarEvents);
    } catch (error) {
      console.error('Error loading calendar events:', error);
    }
  };

  const handleScheduleProposal = async () => {
    if (!selectedProposal) return;

    try {
      const eventDate = new Date(scheduleForm.date);
      const newEvent: Omit<CalendarEvent, 'id' | 'createdAt'> = {
        userId,
        proposalId: selectedProposal.id!,
        proposalTitle: selectedProposal.title,
        date: eventDate,
        startTime: scheduleForm.startTime,
        endTime: scheduleForm.endTime,
        location: scheduleForm.location
      };

      await calendarService.createEvent(newEvent);
      await loadCalendarEvents();
      setShowScheduleModal(false);
      setSelectedProposal(null);
      // Reset form
      setScheduleForm({
        date: '',
        startTime: '09:00',
        endTime: '10:00',
        location: ''
      });
    } catch (error) {
      console.error('Error scheduling proposal:', error);
    }
  };

  const handleExportCalendar = () => {
    calendarService.downloadICSFile(events);
  };

  const unscheduledProposals = proposals.filter(proposal => 
    proposal.status === 'approved' && 
    !events.some(event => event.proposalId === proposal.id)
  );

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <CalendarIcon className="h-5 w-5" />
            <span>My Speaking Calendar</span>
            <div className="ml-auto flex space-x-2">
              <Button variant="outline" size="sm" onClick={handleExportCalendar}>
                <Download className="h-4 w-4 mr-2" />
                Export Calendar
              </Button>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Scheduled Events */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Scheduled Presentations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {events.length === 0 ? (
                    <p className="text-sm text-gray-500">No scheduled presentations</p>
                  ) : (
                    events.map(event => (
                      <motion.div
                        key={event.id}
                        className="p-3 bg-blue-50 border border-blue-200 rounded-lg"
                        whileHover={{ scale: 1.02 }}
                      >
                        <h4 className="text-sm font-medium text-blue-900">
                          {event.proposalTitle}
                        </h4>
                        <p className="text-xs text-blue-700 mt-1">
                          {event.date.toLocaleDateString()} • {event.startTime} - {event.endTime}
                        </p>
                        {event.location && (
                          <p className="text-xs text-blue-600 mt-1">
                            📍 {event.location}
                          </p>
                        )}
                      </motion.div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Unscheduled Proposals */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Approved Proposals</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {unscheduledProposals.length === 0 ? (
                    <p className="text-sm text-gray-500">
                      No approved proposals to schedule
                    </p>
                  ) : (
                    <>
                      <p className="text-xs text-gray-600 mb-3">
                        Click to schedule presentation
                      </p>
                      {unscheduledProposals.map(proposal => (
                        <ProposalCard
                          key={proposal.id}
                          proposal={proposal}
                          onSchedule={(proposal) => {
                            setSelectedProposal(proposal);
                            setShowScheduleModal(true);
                          }}
                        />
                      ))}
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Schedule Modal */}
        <Dialog open={showScheduleModal} onOpenChange={setShowScheduleModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Schedule Presentation</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">
                  Presentation
                </label>
                <Input
                  value={selectedProposal?.title || ''}
                  disabled
                  className="bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">
                  Date
                </label>
                <Input
                  type="date"
                  value={scheduleForm.date}
                  onChange={(e) => setScheduleForm(prev => ({ ...prev, date: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700">
                    Start Time
                  </label>
                  <Input
                    type="time"
                    value={scheduleForm.startTime}
                    onChange={(e) => setScheduleForm(prev => ({ ...prev, startTime: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700">
                    End Time
                  </label>
                  <Input
                    type="time"
                    value={scheduleForm.endTime}
                    onChange={(e) => setScheduleForm(prev => ({ ...prev, endTime: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700">
                  Location (Optional)
                </label>
                <Input
                  value={scheduleForm.location}
                  onChange={(e) => setScheduleForm(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="Conference room, virtual link, etc."
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowScheduleModal(false)}>
                  Cancel
                </Button>
                <Button onClick={handleScheduleProposal}>
                  Schedule Presentation
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
};

export default SpeakerCalendar;
