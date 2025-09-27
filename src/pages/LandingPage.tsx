import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Users, Award, ArrowRight, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import EventFeed from '../components/EventFeed';
import { type Event } from '../services/firestoreService';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, userProfile } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);

  const handleGetStarted = () => {
    if (currentUser && userProfile) {
      // Redirect based on user role (handle both old 'organizer' and new 'eventManager' roles)
      if (userProfile.role === 'speaker') {
        navigate('/speaker-dashboard');
      } else if (userProfile.role === 'eventManager' || userProfile.role === 'organizer') {
        navigate('/organizer-dashboard');
      } else if (userProfile.role === 'admin') {
        navigate('/admin-dashboard');
      }
    } else {
      navigate('/login');
    }
  };

  const handleEventSelect = (event: Event) => {
    // Navigate to proposal form with event ID
    navigate(`/submit-proposal?eventId=${event.id}`);
  };

  const features = [
    {
      icon: Calendar,
      title: "Event Management",
      description: "Comprehensive lifecycle management for SAP community events and conferences"
    },
    {
      icon: Users,
      title: "Speaker Network",
      description: "Connect with industry experts and thought leaders in the SAP ecosystem"
    },
    {
      icon: Clock,
      title: "Real-time Coordination",
      description: "Streamlined communication and scheduling between speakers and organizers"
    },
    {
      icon: Award,
      title: "Professional Growth",
      description: "Opportunities to share expertise and build your professional reputation"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-16">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-indigo-600/10 backdrop-blur-sm" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="mb-8"
            >
              {/* SAP-style logo placeholder */}
              <div className="flex items-center justify-center mb-6">
                <div className="bg-blue-600 text-white px-6 py-3 rounded-lg font-bold text-2xl tracking-wide">
                  SAP COMMUNITY
                </div>
              </div>
              
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
                Speaker Lifecycle
                <span className="block text-blue-600">Management Platform</span>
              </h1>
              
              <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
                Streamline your speaking journey from proposal to presentation. 
                Connect with the SAP community, manage events, and grow your professional network.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleGetStarted}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-lg font-semibold flex items-center gap-2 transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  Get Started
                  <ArrowRight className="w-5 h-5" />
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => navigate('/login')}
                  className="border-2 border-gray-300 hover:border-blue-600 text-gray-700 hover:text-blue-600 px-8 py-4 rounded-lg font-semibold transition-all duration-200"
                >
                  Sign In
                </motion.button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Event Feed Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Upcoming Events
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Discover speaking opportunities and connect with the SAP community
            </p>
            <div className="flex gap-4 mt-4">
              <button 
                onClick={() => setRefreshKey(prev => prev + 1)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Refresh Events
              </button>
            </div>
          </motion.div>

          <EventFeed onEventSelect={handleEventSelect} refreshKey={refreshKey} />
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Our Platform?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Built specifically for the SAP community's unique needs
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.1 * index }}
                className="text-center"
              >
                <div className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow duration-300">
                  <div className="bg-blue-100 w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <feature.icon className="w-8 h-8 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-blue-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Ready to Share Your Expertise?
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Join the SAP community and start your speaking journey today
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleGetStarted}
              className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-4 rounded-lg font-semibold flex items-center gap-2 mx-auto transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Get Started Today
              <ChevronRight className="w-5 h-5" />
            </motion.button>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
