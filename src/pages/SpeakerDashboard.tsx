import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { 
  User, 
  Plus, 
  MessageSquare, 
  Calendar, 
  FileText, 
  CheckCircle2, 
  Clock, 
  XCircle,
  Sparkles,
  Edit,
  ExternalLink,
  ChevronRight,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { 
  proposalService, 
  userService, 
  communicationService, 
  agendaService,
  type Proposal, 
  type UserProfile, 
  type Communication, 
  type AgendaItem 
} from '../services/firestoreService';
import { geminiService } from '../services/geminiService';
import { ollamaService } from '../services/ollamaService';

const SpeakerDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const location = useLocation();
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [messages, setMessages] = useState<Communication[]>([]);
  const [agenda, setAgenda] = useState<AgendaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiFeedbackLoading, setAiFeedbackLoading] = useState<string | null>(null);
  const [aiEnhanceLoading, setAiEnhanceLoading] = useState(false);
  
  // Modal states
  const [showNewProposal, setShowNewProposal] = useState(false);
  const [showProfileEdit, setShowProfileEdit] = useState(false);
  const [showAiFeedback, setShowAiFeedback] = useState<string | null>(null);
  
  // Form states
  const [proposalForm, setProposalForm] = useState({
    title: '',
    abstract: '',
    tags: '',
    uploadLinks: ''
  });
  
  const [profileForm, setProfileForm] = useState({
    name: '',
    bio: '',
    expertise: '',
    linkedIn: '',
    twitter: ''
  });

  useEffect(() => {
    if (currentUser) {
      console.log('🔄 SpeakerDashboard: Loading data for user:', currentUser.uid);
      
      // Reset state first to show loading
      setLoading(true);
      setProposals([]);
      
      // Load initial data immediately
      loadInitialData();
      
      // Set up real-time subscription for ongoing updates
      console.log('🔌 SpeakerDashboard: Setting up subscription for user:', currentUser.uid);
      const unsubscribe = proposalService.subscribeToProposals(currentUser.uid, (updatedProposals) => {
        console.log('📝 SpeakerDashboard: Received proposals via subscription:', updatedProposals.length);
        // Update with the authoritative data from Firestore
        setProposals(updatedProposals);
        setLoading(false); // Ensure loading is false when subscription provides data
      });
      
      return () => {
        console.log('🔌 SpeakerDashboard: Cleaning up subscription');
        unsubscribe();
      };
    } else {
      // Reset state when no user
      setProposals([]);
      setLoading(false);
    }
  }, [currentUser, location.pathname]);

  const loadInitialData = async () => {
    if (!currentUser) {
      console.log('❌ loadInitialData: No current user');
      return;
    }
    
    console.log('📊 loadInitialData: Starting data load for user:', currentUser.uid);
    setLoading(true);
    try {
      // Load all data in parallel including initial proposals
      const [userProfileData, proposalsData, messagesData, agendaData] = await Promise.all([
        userService.getUserProfile(currentUser.uid),
        proposalService.getProposalsBySpeaker(currentUser.uid),
        communicationService.getMessagesForUser(currentUser.uid),
        agendaService.getAgendaForSpeaker(currentUser.uid)
      ]);

      console.log('✅ loadInitialData: Loaded', proposalsData.length, 'proposals');
      setUserProfile(userProfileData);
      setProposals(proposalsData); // Set initial proposals
      setMessages(messagesData);
      setAgenda(agendaData);
      
      // Set profile form values
      if (userProfileData) {
        setProfileForm({
          name: userProfileData.name || '',
          bio: userProfileData.bio || '',
          expertise: userProfileData.expertise?.join(', ') || '',
          linkedIn: userProfileData.linkedIn || '',
          twitter: userProfileData.twitter || ''
        });
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };



  const handleAiEnhanceProposal = async () => {
    if (!proposalForm.title.trim() || !proposalForm.abstract.trim()) return;

    setAiEnhanceLoading(true);
    try {
      const enhancement = await ollamaService.enhanceProposal({
        title: proposalForm.title,
        abstract: proposalForm.abstract,
        tags: proposalForm.tags.split(',').map(tag => tag.trim()).filter(Boolean)
      });

      if (enhancement) {
        setProposalForm(prev => ({
          ...prev,
          title: enhancement.improvedTitle,
          abstract: enhancement.improvedAbstract,
          tags: [...prev.tags.split(',').map(t => t.trim()).filter(Boolean), ...enhancement.extraTags].join(', ')
        }));
      }
    } catch (error) {
      console.error('Error enhancing proposal:', error);
    } finally {
      setAiEnhanceLoading(false);
    }
  };

  const handleCreateProposal = async () => {
    if (!currentUser) return;
    
    try {
      const newProposal = {
        title: proposalForm.title,
        abstract: proposalForm.abstract,
        tags: proposalForm.tags.split(',').map(tag => tag.trim()),
        speakerId: currentUser.uid,
        status: 'pending' as const,
        uploadLinks: proposalForm.uploadLinks.split(',').map(link => link.trim()).filter(Boolean)
      };
      
      const proposalId = await proposalService.createProposal(newProposal);
      
      // Reset form and close modal
      setProposalForm({ title: '', abstract: '', tags: '', uploadLinks: '' });
      setShowNewProposal(false);
      
      // Optimistic update for immediate UI feedback
      // The real-time subscription will provide the authoritative data shortly
      const optimisticProposal = {
        id: proposalId,
        ...newProposal,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      setProposals(prev => {
        // Check if proposal already exists (avoid duplicates)
        const exists = prev.some(p => p.id === proposalId);
        if (exists) {
          return prev;
        }
        return [optimisticProposal, ...prev];
      });
    } catch (error) {
      console.error('Error creating proposal:', error);
    }
  };

  const handleGetAiFeedback = async (proposal: Proposal) => {
    if (!proposal.id) return;
    
    setAiFeedbackLoading(proposal.id);
    try {
      const feedback = await geminiService.generateProposalFeedback(proposal.abstract, proposal.title);
      await proposalService.updateProposalFeedback(proposal.id, feedback);
      
      // Update local state
      setProposals(prev => prev.map(p => 
        p.id === proposal.id ? { ...p, aiFeedback: feedback } : p
      ));
    } catch (error) {
      console.error('Error getting AI feedback:', error);
    } finally {
      setAiFeedbackLoading(null);
    }
  };

  const handleUpdateProfile = async () => {
    if (!currentUser) return;
    
    try {
      const expertiseTags = profileForm.expertise.split(',').map(tag => tag.trim()).filter(Boolean);
      
      // Get AI-enhanced profile summary
      let profileSummary = '';
      try {
        profileSummary = await geminiService.enrichProfile(
          profileForm.linkedIn, 
          profileForm.twitter, 
          profileForm.bio
        );
      } catch (error) {
        console.warn('Could not generate AI profile summary:', error);
      }
      
      const updatedProfile = {
        name: profileForm.name,
        bio: profileForm.bio,
        expertise: expertiseTags,
        linkedIn: profileForm.linkedIn,
        twitter: profileForm.twitter,
        ...(profileSummary && { profileSummary })
      };
      
      await userService.updateUserProfile(currentUser.uid, updatedProfile);
      setUserProfile(prev => prev ? { ...prev, ...updatedProfile } : null);
      setShowProfileEdit(false);
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case 'pending': return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'rejected': return <XCircle className="h-4 w-4 text-red-600" />;
      default: return <FileText className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'text-green-600 bg-green-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const ProposalStatusTracker: React.FC<{ status: string }> = ({ status }) => {
    const stages = [
      { id: 'submitted', label: 'Submitted', icon: FileText },
      { id: 'review', label: 'Under Review', icon: Clock },
      { id: 'decision', label: status === 'rejected' ? 'Rejected' : 'Approved', icon: status === 'rejected' ? XCircle : CheckCircle2 },
      { id: 'scheduled', label: 'Scheduled', icon: Calendar }
    ];

    const getCurrentStageIndex = (currentStatus: string) => {
      switch (currentStatus) {
        case 'draft': return -1; // Not yet submitted
        case 'pending': return 1;
        case 'approved': return 2;
        case 'rejected': return 2;
        case 'scheduled': return 3;
        default: return 0; // Submitted
      }
    };

    const currentStageIndex = getCurrentStageIndex(status);

    return (
      <div className="flex items-center space-x-2 text-xs">
        {stages.map((stage, index) => {
          const Icon = stage.icon;
          const isActive = index <= currentStageIndex;
          const isCurrent = index === currentStageIndex;
          const isRejected = status === 'rejected' && stage.id === 'decision';
          
          // Don't show scheduled stage if rejected
          if (status === 'rejected' && stage.id === 'scheduled') {
            return null;
          }

          return (
            <React.Fragment key={stage.id}>
              <div className="flex items-center space-x-1">
                <div className={`
                  w-6 h-6 rounded-full flex items-center justify-center border-2
                  ${isActive 
                    ? isRejected 
                      ? 'bg-red-600 border-red-600 text-white' 
                      : 'bg-blue-600 border-blue-600 text-white'
                    : 'bg-white border-gray-300 text-gray-400'}
                  ${isCurrent ? 'ring-2 ring-blue-100' : ''}
                `}>
                  <Icon className="w-3 h-3" />
                </div>
                <span className={`
                  ${isActive 
                    ? isRejected 
                      ? 'text-red-600 font-medium' 
                      : 'text-blue-600 font-medium'
                    : 'text-gray-400'}
                `}>
                  {stage.label}
                </span>
              </div>
              {index < stages.length - 1 && !(status === 'rejected' && index >= 2) && (
                <ArrowRight className="w-3 h-3 text-gray-300" />
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const approvedCount = proposals.filter(p => p.status === 'approved').length;
  const pendingCount = proposals.filter(p => p.status === 'pending').length;
  const unreadMessages = messages.filter(m => !m.read).length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-6 gap-4">
            <div className="flex items-center space-x-4">
              <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
                {userProfile?.profilePicture ? (
                  <img 
                    src={userProfile.profilePicture} 
                    alt={userProfile.name}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                ) : (
                  <User className="h-6 w-6 text-primary" />
                )}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">
                  Welcome back, {userProfile?.name || 'Speaker'}
                </h1>
                <p className="text-muted-foreground">Manage your speaking proposals and profile</p>
              </div>
            </div>
            
            <Dialog open={showNewProposal} onOpenChange={setShowNewProposal}>
              <DialogTrigger asChild>
                <Button className="flex items-center space-x-2">
                  <Plus className="h-4 w-4" />
                  <span>Submit New Proposal</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Submit New Proposal</DialogTitle>
                  <DialogDescription>
                    Create a new speaking proposal for consideration
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-700">Title</label>
                    <Input
                      value={proposalForm.title}
                      onChange={(e) => setProposalForm(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="Your presentation title"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-700">Abstract</label>
                    <Textarea
                      value={proposalForm.abstract}
                      onChange={(e) => setProposalForm(prev => ({ ...prev, abstract: e.target.value }))}
                      placeholder="Describe your presentation..."
                      className="min-h-[120px]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-700">Tags</label>
                    <Input
                      value={proposalForm.tags}
                      onChange={(e) => setProposalForm(prev => ({ ...prev, tags: e.target.value }))}
                      placeholder="React, JavaScript, Web Development (comma-separated)"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2 text-gray-700">Upload Links (Optional)</label>
                    <Input
                      value={proposalForm.uploadLinks}
                      onChange={(e) => setProposalForm(prev => ({ ...prev, uploadLinks: e.target.value }))}
                      placeholder="https://slides.com/..., https://github.com/... (comma-separated)"
                    />
                  </div>
                  <div className="flex justify-between items-center">
                    <Button 
                      variant="outline" 
                      onClick={handleAiEnhanceProposal}
                      disabled={aiEnhanceLoading || !proposalForm.title.trim() || !proposalForm.abstract.trim()}
                      className="flex items-center space-x-2"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>{aiEnhanceLoading ? 'Enhancing...' : 'AI Proposal Booster'}</span>
                    </Button>
                    <div className="flex space-x-2">
                      <Button variant="outline" onClick={() => setShowNewProposal(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleCreateProposal}>
                        Submit Proposal
                      </Button>
                    </div>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Proposals</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{proposals.length}</div>
                <p className="text-xs text-muted-foreground">
                  {approvedCount} approved, {pendingCount} pending
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Approved Sessions</CardTitle>
                <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{approvedCount}</div>
                <p className="text-xs text-muted-foreground">
                  Ready to present
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Messages</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{messages.length}</div>
                <p className="text-xs text-muted-foreground">
                  {unreadMessages > 0 ? `${unreadMessages} unread` : 'All caught up'}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Proposal Management */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-5 w-5" />
                      <span>My Proposals</span>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        console.log('🔄 Manual refresh clicked');
                        if (currentUser) {
                          loadInitialData();
                        }
                      }}
                    >
                      Refresh
                    </Button>
                  </CardTitle>
                  <CardDescription>
                    Manage your speaking proposals and get AI feedback
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                      <p className="text-muted-foreground">Loading your proposals...</p>
                    </div>
                  ) : proposals.length === 0 ? (
                    <div className="text-center py-8">
                      <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No proposals yet. Submit your first one!</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {proposals.map((proposal, index) => (
                        <motion.div
                          key={proposal.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 * index }}
                          className="border rounded-lg p-4 space-y-3"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                {getStatusIcon(proposal.status)}
                                <h3 className="font-semibold">{proposal.title}</h3>
                                <Badge className={getStatusColor(proposal.status)}>
                                  {proposal.status}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">
                                {proposal.abstract}
                              </p>
                              <div className="flex flex-wrap gap-1 mb-3">
                                {proposal.tags.map((tag, tagIndex) => (
                                  <Badge key={tagIndex} variant="outline" className="text-xs">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </div>
                          
                          {/* Proposal Status Tracker - Only show for submitted proposals */}
                          {proposal.status !== 'draft' && (
                            <div className="bg-gray-50 px-3 py-2 rounded-md">
                              <div className="text-xs text-gray-600 mb-2 font-medium">Status Progress:</div>
                              <ProposalStatusTracker status={proposal.status} />
                            </div>
                          )}
                          
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleGetAiFeedback(proposal)}
                              disabled={aiFeedbackLoading === proposal.id}
                              className="flex items-center space-x-2"
                            >
                              <Sparkles className="h-3 w-3" />
                              <span>
                                {aiFeedbackLoading === proposal.id ? 'Getting AI Feedback...' : 'Get AI Feedback'}
                              </span>
                            </Button>
                            
                            {proposal.aiFeedback && (
                              <Dialog 
                                open={showAiFeedback === proposal.id} 
                                onOpenChange={(open) => setShowAiFeedback(open ? proposal.id! : null)}
                              >
                                <DialogTrigger asChild>
                                  <Button variant="ghost" size="sm">
                                    View Feedback
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-2xl">
                                  <DialogHeader>
                                    <DialogTitle>AI Feedback: {proposal.title}</DialogTitle>
                                  </DialogHeader>
                                  <div className="whitespace-pre-wrap text-sm">
                                    {proposal.aiFeedback}
                                  </div>
                                </DialogContent>
                              </Dialog>
                            )}
                            
                            {proposal.uploadLinks && proposal.uploadLinks.length > 0 && (
                              <div className="flex items-center space-x-1">
                                {proposal.uploadLinks.map((link, linkIndex) => (
                                  <Button
                                    key={linkIndex}
                                    variant="ghost"
                                    size="sm"
                                    asChild
                                  >
                                    <a href={link} target="_blank" rel="noopener noreferrer">
                                      <ExternalLink className="h-3 w-3" />
                                    </a>
                                  </Button>
                                ))}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Agenda Preview */}
            {agenda.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Calendar className="h-5 w-5" />
                      <span>Your Schedule</span>
                    </CardTitle>
                    <CardDescription>
                      Your confirmed speaking slots
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {agenda.map((item, index) => (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 * index }}
                          className="flex items-center space-x-3 p-3 bg-primary/5 rounded-lg"
                        >
                          <div className="w-2 h-2 bg-primary rounded-full"></div>
                          <div className="flex-1">
                            <h4 className="font-medium">{item.title}</h4>
                            <p className="text-sm text-muted-foreground">
                              {item.room && `${item.room} • `}
                              {new Date(item.startTime?.seconds * 1000).toLocaleString()}
                            </p>
                          </div>
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>

          <div className="space-y-8">
            {/* Profile Management */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <User className="h-5 w-5" />
                      <span>Profile</span>
                    </div>
                    <Dialog open={showProfileEdit} onOpenChange={setShowProfileEdit}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Edit Profile</DialogTitle>
                          <DialogDescription>
                            Update your speaker profile and get AI-enhanced summary
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium mb-2 text-gray-700">Name</label>
                            <Input
                              value={profileForm.name}
                              onChange={(e) => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2 text-gray-700">Bio</label>
                            <Textarea
                              value={profileForm.bio}
                              onChange={(e) => setProfileForm(prev => ({ ...prev, bio: e.target.value }))}
                              placeholder="Tell us about yourself..."
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2 text-gray-700">Expertise</label>
                            <Input
                              value={profileForm.expertise}
                              onChange={(e) => setProfileForm(prev => ({ ...prev, expertise: e.target.value }))}
                              placeholder="React, Node.js, DevOps (comma-separated)"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2 text-gray-700">LinkedIn</label>
                            <Input
                              value={profileForm.linkedIn}
                              onChange={(e) => setProfileForm(prev => ({ ...prev, linkedIn: e.target.value }))}
                              placeholder="https://linkedin.com/in/..."
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-2 text-gray-700">Twitter</label>
                            <Input
                              value={profileForm.twitter}
                              onChange={(e) => setProfileForm(prev => ({ ...prev, twitter: e.target.value }))}
                              placeholder="https://twitter.com/..."
                            />
                          </div>
                          <div className="flex justify-end space-x-2">
                            <Button variant="outline" onClick={() => setShowProfileEdit(false)}>
                              Cancel
                            </Button>
                            <Button onClick={handleUpdateProfile}>
                              Save Profile
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-medium">{userProfile?.name}</h4>
                      <p className="text-sm text-muted-foreground">{userProfile?.email}</p>
                    </div>
                    
                    {userProfile?.bio && (
                      <div>
                        <h5 className="text-sm font-medium mb-1">Bio</h5>
                        <p className="text-sm text-muted-foreground">{userProfile.bio}</p>
                      </div>
                    )}
                    
                    {userProfile?.profileSummary && (
                      <div>
                        <h5 className="text-sm font-medium mb-1 flex items-center space-x-1">
                          <Sparkles className="h-3 w-3" />
                          <span>AI-Enhanced Summary</span>
                        </h5>
                        <p className="text-sm text-muted-foreground">{userProfile.profileSummary}</p>
                      </div>
                    )}
                    
                    {userProfile?.expertise && userProfile.expertise.length > 0 && (
                      <div>
                        <h5 className="text-sm font-medium mb-2">Expertise</h5>
                        <div className="flex flex-wrap gap-1">
                          {userProfile.expertise.map((skill, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div className="flex space-x-2">
                      {userProfile?.linkedIn && (
                        <Button variant="ghost" size="sm" asChild>
                          <a href={userProfile.linkedIn} target="_blank" rel="noopener noreferrer">
                            LinkedIn
                          </a>
                        </Button>
                      )}
                      {userProfile?.twitter && (
                        <Button variant="ghost" size="sm" asChild>
                          <a href={userProfile.twitter} target="_blank" rel="noopener noreferrer">
                            Twitter
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Communication Center */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <MessageSquare className="h-5 w-5" />
                    <span>Messages</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {messages.length === 0 ? (
                    <div className="text-center py-4">
                      <MessageSquare className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">No messages yet</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {messages.slice(0, 5).map((message, index) => (
                        <motion.div
                          key={message.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 * index }}
                          className={`p-3 rounded-lg border ${!message.read ? 'bg-primary/5 border-primary/20' : 'bg-muted/50'}`}
                        >
                          <div className="flex items-start justify-between mb-1">
                            <h5 className="text-sm font-medium">{message.subject}</h5>
                            {!message.read && (
                              <div className="w-2 h-2 bg-primary rounded-full"></div>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground truncate">
                            {message.body}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(message.createdAt?.seconds * 1000).toLocaleDateString()}
                          </p>
                        </motion.div>
                      ))}
                      {messages.length > 5 && (
                        <Button variant="ghost" size="sm" className="w-full">
                          View all messages
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>


        </div>
      </div>
    </div>
  );
};

export default SpeakerDashboard;
