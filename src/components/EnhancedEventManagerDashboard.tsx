import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  FileText, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Calendar,
  Search,
  Filter,
  User,
  Mail,
  Building,
  Award
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { proposalService, userService, eventService, type Proposal, type UserProfile } from '../services/firestoreService';
import CreateEventModal from './CreateEventModal';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
interface ProposalWithSpeaker extends Proposal {
  speakerName: string;
  speakerEmail: string;
  speakerProfile?: UserProfile;
}

interface DashboardStats {
  totalProposals: number;
  pendingProposals: number;
  approvedProposals: number;
  rejectedProposals: number;
  totalSpeakers: number;
  scheduledSessions: number;
}

const EnhancedEventManagerDashboard: React.FC = () => {
  const { currentUser, userProfile } = useAuth();
  const [proposals, setProposals] = useState<ProposalWithSpeaker[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalProposals: 0,
    pendingProposals: 0,
    approvedProposals: 0,
    rejectedProposals: 0,
    totalSpeakers: 0,
    scheduledSessions: 0
  });
  
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [selectedEventId, setSelectedEventId] = useState<string>('all');
  const [events, setEvents] = useState<any[]>([]);
  const [showCreateEventModal, setShowCreateEventModal] = useState(false);

  // Load dashboard data
  useEffect(() => {
    if (currentUser && (userProfile?.role === 'eventManager' || userProfile?.role === 'organizer')) {
      loadDashboardData();
    } else if (currentUser && userProfile && userProfile.role !== 'eventManager' && userProfile.role !== 'organizer') {
      // User is logged in but not an event manager, stop loading
      setLoading(false);
    } else if (!currentUser) {
      // Not logged in, stop loading
      setLoading(false);
    }
  }, [currentUser, userProfile]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load all proposals
      const allProposals = await proposalService.getAllProposals();
      
      // Load speaker profiles for each proposal
      const speakersMap = new Map<string, UserProfile>();
      const enrichedProposals: ProposalWithSpeaker[] = [];
      
      for (const proposal of allProposals) {
        let speakerProfile: UserProfile | undefined;
        
        if (!speakersMap.has(proposal.speakerId)) {
          try {
            speakerProfile = await userService.getUserProfile(proposal.speakerId) || undefined;
            if (speakerProfile) {
              speakersMap.set(proposal.speakerId, speakerProfile);
            }
          } catch (error) {
            console.warn(`Failed to load profile for speaker ${proposal.speakerId}:`, error);
          }
        } else {
          speakerProfile = speakersMap.get(proposal.speakerId);
        }
        
        enrichedProposals.push({
          ...proposal,
          speakerName: proposal.speakerName || 'Unknown Speaker',
          speakerEmail: proposal.speakerEmail || '',
          speakerProfile
        });
      }

      setProposals(enrichedProposals);
      // Load events created by this event manager
      const allEvents = await eventService.getEvents();
      const eventManagerEvents = allEvents.filter(event => 
        event.organizerId === userProfile?.id || 
        event.organizers?.includes(userProfile?.id || '')
      );
      setEvents(eventManagerEvents);

      // Calculate stats
      const newStats: DashboardStats = {
        totalProposals: enrichedProposals.length,
        pendingProposals: enrichedProposals.filter(p => p.status === 'pending').length,
        approvedProposals: enrichedProposals.filter(p => p.status === 'approved').length,
        rejectedProposals: enrichedProposals.filter(p => p.status === 'rejected').length,
        totalSpeakers: speakersMap.size,
        scheduledSessions: eventManagerEvents.length
      };
      
      setStats(newStats);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter proposals based on search, status, and event
  const filteredProposals = proposals.filter(proposal => {
    const matchesSearch = !searchTerm || 
      proposal.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proposal.speakerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proposal.abstract.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || proposal.status === statusFilter;
    
    const matchesEvent = selectedEventId === 'all' || proposal.eventId === selectedEventId;
    
    return matchesSearch && matchesStatus && matchesEvent;
  });

  const handleProposalAction = async (proposalId: string, action: 'approved' | 'rejected') => {
    try {
      await proposalService.updateProposalStatus(proposalId, action);
      // Reload data to reflect changes
      await loadDashboardData();
    } catch (error) {
      console.error('Error updating proposal:', error);
      alert('Failed to update proposal. Please try again.');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle2 className="h-5 w-5 text-green-600" />;
      case 'rejected':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-600" />;
      default:
        return <FileText className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Check if user is authorized
  if (!currentUser || !userProfile || (userProfile.role !== 'eventManager' && userProfile.role !== 'organizer')) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600 mb-4">You need to be an Event Manager to access this dashboard.</p>
          <button
            onClick={() => window.location.href = '/'}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Go to Home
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
          <div className="py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Event Manager Dashboard</h1>
                <p className="text-gray-600 mt-2">Manage proposals, speakers, and events</p>
              </div>
              <div className="flex space-x-3">
                <Button 
                  onClick={() => setShowCreateEventModal(true)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  Create Event
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Proposals</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalProposals}</div>
              <p className="text-xs text-muted-foreground">
                {stats.pendingProposals} pending review
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Approved Proposals</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.approvedProposals}</div>
              <p className="text-xs text-muted-foreground">
                Ready for scheduling
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Speakers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalSpeakers}</div>
              <p className="text-xs text-muted-foreground">
                Active speaker profiles
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search proposals, speakers, or content..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-gray-500" />
                <select
                  value={selectedEventId}
                  onChange={(e) => setSelectedEventId(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Events</option>
                  {events.map(event => (
                    <option key={event.id} value={event.id}>{event.title}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center space-x-2">
                <Filter className="h-4 w-4 text-gray-500" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Proposals List */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">
              Proposals ({filteredProposals.length})
            </h2>
          </div>
          
          <div className="divide-y divide-gray-200">
            {filteredProposals.length === 0 ? (
              <div className="p-12 text-center">
                <FileText className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No proposals found</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {searchTerm || statusFilter !== 'all' 
                    ? 'Try adjusting your search or filters.'
                    : 'Speakers haven\'t submitted any proposals yet.'
                  }
                </p>
              </div>
            ) : (
              filteredProposals.map((proposal, index) => (
                <motion.div
                  key={proposal.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className="p-6 hover:bg-gray-50"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        {getStatusIcon(proposal.status)}
                        <h3 className="text-lg font-semibold text-gray-900">
                          {proposal.title}
                        </h3>
                        <Badge className={getStatusColor(proposal.status)}>
                          {proposal.status}
                        </Badge>
                      </div>
                      
                      <div className="space-y-2 mb-3">
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span className="flex items-center">
                            <User className="h-4 w-4 mr-1" />
                            <span className="font-medium">{proposal.speakerName}</span>
                          </span>
                          <span className="flex items-center">
                            <Mail className="h-4 w-4 mr-1" />
                            {proposal.speakerEmail}
                          </span>
                        </div>
                        
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          {proposal.speakerProfile?.organization && (
                            <span className="flex items-center">
                              <Building className="h-4 w-4 mr-1" />
                              {proposal.speakerProfile.organization}
                            </span>
                          )}
                          {proposal.speakerProfile?.jobTitle && (
                            <span className="flex items-center">
                              <Award className="h-4 w-4 mr-1" />
                              {proposal.speakerProfile.jobTitle}
                            </span>
                          )}
                          <span>
                            {new Date(proposal.createdAt?.toDate?.() || proposal.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      
                      <p className="text-gray-700 mb-3 line-clamp-2">
                        {proposal.abstract}
                      </p>
                      
                      {proposal.tags && proposal.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {proposal.tags.slice(0, 3).map((tag, tagIndex) => (
                            <span
                              key={tagIndex}
                              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800"
                            >
                              {tag}
                            </span>
                          ))}
                          {proposal.tags.length > 3 && (
                            <span className="text-xs text-gray-500">
                              +{proposal.tags.length - 3} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    
                    <div className="ml-6 flex flex-col space-y-2">
                      {proposal.status === 'pending' && (
                        <>
                          <Button
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleProposalAction(proposal.id!, 'approved');
                            }}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleProposalAction(proposal.id!, 'rejected');
                            }}
                            className="text-red-600 border-red-600 hover:bg-red-50"
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            Reject
                          </Button>
                        </>
                      )}
                      {proposal.status === 'approved' && (
                        <Button size="sm" variant="outline">
                          <Calendar className="h-4 w-4 mr-2" />
                          Schedule
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Create Event Modal */}
      {showCreateEventModal && (
        <CreateEventModal
          isOpen={showCreateEventModal}
          onClose={() => setShowCreateEventModal(false)}
          onEventCreated={() => {
            setShowCreateEventModal(false);
            loadDashboardData();
          }}
        />
      )}
    </div>
  );
};

export default EnhancedEventManagerDashboard;
