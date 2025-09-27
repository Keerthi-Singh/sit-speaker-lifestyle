import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Mail, 
  Building,
  Calendar,
  Shield,
  Search,
  UserCheck,
  BarChart3
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { 
  collection, 
  query, 
  where, 
  updateDoc, 
  doc, 
  orderBy,
  onSnapshot 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import type { UserProfile } from '../services/firestoreService';

const AdminDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const [pendingOrganizers, setPendingOrganizers] = useState<UserProfile[]>([]);
  const [allOrganizers, setAllOrganizers] = useState<UserProfile[]>([]);
  const [speakers, setSpeakers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [activeTab, setActiveTab] = useState<'pending' | 'organizers' | 'speakers' | 'analytics'>('pending');

  // Hardcoded admin access - replace with your email
  const ADMIN_EMAIL = 'keerthisingh44@gmail.com'; // Admin email
  
  // Check if current user is the hardcoded admin
  const isAuthorizedAdmin = currentUser?.email === ADMIN_EMAIL;

  useEffect(() => {
    if (!isAuthorizedAdmin) return;

    const fetchUsers = () => {
      // Fetch pending event managers
      const pendingQuery = query(
        collection(db, 'users'),
        where('role', '==', 'eventManager'),
        where('approvalStatus', '==', 'pending'),
        orderBy('createdAt', 'desc')
      );

      const unsubscribePending = onSnapshot(pendingQuery, (snapshot) => {
        const pending = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as UserProfile));
        setPendingOrganizers(pending);
      });

      // Fetch all organizers
      const organizerQuery = query(
        collection(db, 'users'),
        where('role', '==', 'eventManager'),
        orderBy('createdAt', 'desc')
      );

      const unsubscribeOrganizers = onSnapshot(organizerQuery, (snapshot) => {
        const organizers = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as UserProfile));
        setAllOrganizers(organizers);
      });

      // Fetch speakers
      const speakerQuery = query(
        collection(db, 'users'),
        where('role', '==', 'speaker'),
        orderBy('createdAt', 'desc')
      );

      const unsubscribeSpeakers = onSnapshot(speakerQuery, (snapshot) => {
        const speakerList = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as UserProfile));
        setSpeakers(speakerList);
        setLoading(false);
      });

      return () => {
        unsubscribePending();
        unsubscribeOrganizers();
        unsubscribeSpeakers();
      };
    };

    const unsubscribe = fetchUsers();
    return unsubscribe;
  }, [isAuthorizedAdmin]);

  const handleApproveOrganizer = async (organizerId: string, organizerEmail: string) => {
    try {
      await updateDoc(doc(db, 'users', organizerId), {
        approvalStatus: 'approved',
        approvedBy: currentUser?.email,
        approvedAt: new Date()
      });
      
      // You could add email notification here
      console.log(`Organizer ${organizerEmail} approved`);
    } catch (error) {
      console.error('Error approving organizer:', error);
    }
  };

  const handleRejectOrganizer = async (organizerId: string, organizerEmail: string) => {
    try {
      await updateDoc(doc(db, 'users', organizerId), {
        approvalStatus: 'rejected',
        approvedBy: currentUser?.email,
        approvedAt: new Date()
      });
      
      console.log(`Organizer ${organizerEmail} rejected`);
    } catch (error) {
      console.error('Error rejecting organizer:', error);
    }
  };

  const getFilteredOrganizers = () => {
    let filtered = allOrganizers;
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(org => org.approvalStatus === filterStatus);
    }
    
    if (searchTerm) {
      filtered = filtered.filter(org => 
        org.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        org.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        org.company?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    return filtered;
  };

  const getFilteredSpeakers = () => {
    if (!searchTerm) return speakers;
    
    return speakers.filter(speaker => 
      speaker.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      speaker.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  if (!isAuthorizedAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Shield className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600">You are not authorized to access the admin dashboard.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  const stats = {
    pendingOrganizers: pendingOrganizers.length,
    approvedOrganizers: allOrganizers.filter(o => o.approvalStatus === 'approved').length,
    totalSpeakers: speakers.length,
    rejectedOrganizers: allOrganizers.filter(o => o.approvalStatus === 'rejected').length
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <Shield className="h-8 w-8 text-blue-600 mr-3" />
                Admin Dashboard
              </h1>
              <p className="text-gray-600 mt-1">Manage organizers, speakers, and platform access</p>
            </div>
            <div className="flex items-center space-x-2 bg-blue-100 px-4 py-2 rounded-lg">
              <UserCheck className="h-5 w-5 text-blue-600" />
              <span className="text-blue-800 font-medium">Admin: {currentUser?.email}</span>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <div className="flex items-center">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Clock className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending Approval</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pendingOrganizers}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Approved Organizers</p>
                <p className="text-2xl font-bold text-gray-900">{stats.approvedOrganizers}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Speakers</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalSpeakers}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-lg shadow p-6"
          >
            <div className="flex items-center">
              <div className="p-2 bg-red-100 rounded-lg">
                <XCircle className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Rejected</p>
                <p className="text-2xl font-bold text-gray-900">{stats.rejectedOrganizers}</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: 'pending', label: 'Pending Approvals', icon: Clock, count: stats.pendingOrganizers },
                { id: 'organizers', label: 'All Organizers', icon: Building, count: allOrganizers.length },
                { id: 'speakers', label: 'Speakers', icon: Users, count: stats.totalSpeakers },
                { id: 'analytics', label: 'Analytics', icon: BarChart3 }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="h-5 w-5 mr-2" />
                  {tab.label}
                  {tab.count !== undefined && (
                    <span className="ml-2 bg-gray-100 text-gray-900 py-0.5 px-2 rounded-full text-xs">
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Search and Filter */}
        {(activeTab === 'organizers' || activeTab === 'speakers') && (
          <div className="mb-6 flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder={`Search ${activeTab}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            {activeTab === 'organizers' && (
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            )}
          </div>
        )}

        {/* Content based on active tab */}
        {activeTab === 'pending' && (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Pending Organizer Approvals</h3>
              <p className="text-sm text-gray-600">Review and approve organizer applications</p>
            </div>
            <div className="divide-y divide-gray-200">
              {pendingOrganizers.length === 0 ? (
                <div className="p-8 text-center">
                  <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No pending organizer approvals</p>
                </div>
              ) : (
                pendingOrganizers.map((organizer) => (
                  <div key={organizer.id} className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-blue-600 font-medium">
                            {organizer.displayName?.charAt(0) || organizer.email?.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <h4 className="text-lg font-medium text-gray-900">
                            {organizer.displayName || 'Unnamed User'}
                          </h4>
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <div className="flex items-center">
                              <Mail className="h-4 w-4 mr-1" />
                              {organizer.email}
                            </div>
                            {organizer.company && (
                              <div className="flex items-center">
                                <Building className="h-4 w-4 mr-1" />
                                {organizer.company}
                              </div>
                            )}
                            <div className="flex items-center">
                              <Calendar className="h-4 w-4 mr-1" />
                              {organizer.createdAt?.toDate?.()?.toLocaleDateString() || 'Unknown date'}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => handleRejectOrganizer(organizer.id!, organizer.email!)}
                          className="px-4 py-2 text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors flex items-center"
                        >
                          <XCircle className="h-4 w-4 mr-2" />
                          Reject
                        </button>
                        <button
                          onClick={() => handleApproveOrganizer(organizer.id!, organizer.email!)}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Approve
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'organizers' && (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">All Organizers</h3>
              <p className="text-sm text-gray-600">Manage all organizer accounts</p>
            </div>
            <div className="divide-y divide-gray-200">
              {getFilteredOrganizers().map((organizer) => (
                <div key={organizer.id} className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-medium">
                          {organizer.displayName?.charAt(0) || organizer.email?.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <h4 className="text-lg font-medium text-gray-900">
                          {organizer.displayName || 'Unnamed User'}
                        </h4>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span>{organizer.email}</span>
                          {organizer.company && <span>{organizer.company}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        organizer.approvalStatus === 'approved' 
                          ? 'bg-green-100 text-green-800'
                          : organizer.approvalStatus === 'rejected'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {organizer.approvalStatus || 'pending'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'speakers' && (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">All Speakers</h3>
              <p className="text-sm text-gray-600">View all registered speakers</p>
            </div>
            <div className="divide-y divide-gray-200">
              {getFilteredSpeakers().map((speaker) => (
                <div key={speaker.id} className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-green-600 font-medium">
                        {speaker.displayName?.charAt(0) || speaker.email?.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <h4 className="text-lg font-medium text-gray-900">
                        {speaker.displayName || 'Unnamed User'}
                      </h4>
                      <p className="text-sm text-gray-600">{speaker.email}</p>
                      {speaker.expertise && (
                        <p className="text-sm text-gray-500">Expertise: {speaker.expertise.join(', ')}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Platform Overview</h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Users</span>
                  <span className="font-medium">{allOrganizers.length + speakers.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Approval Rate</span>
                  <span className="font-medium">
                    {allOrganizers.length > 0 
                      ? Math.round((stats.approvedOrganizers / allOrganizers.length) * 100)
                      : 0}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Pending Reviews</span>
                  <span className="font-medium">{stats.pendingOrganizers}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button 
                  onClick={() => setActiveTab('pending')}
                  className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 flex items-center justify-between"
                >
                  <span>Review Pending Approvals</span>
                  <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded-full text-xs">
                    {stats.pendingOrganizers}
                  </span>
                </button>
                <button 
                  onClick={() => setActiveTab('organizers')}
                  className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 flex items-center justify-between"
                >
                  <span>Manage Organizers</span>
                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                    {allOrganizers.length}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
