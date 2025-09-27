import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { firestoreFunctions } from '../config/firebase';
import { eventService, type Event } from '../services/firestoreService';

const ProposalForm: React.FC = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    duration: '',
    experience: '',
    topic: '',
    audienceLevel: '',
    bio: '',
    tags: '',
    objectives: '',
    prerequisites: '',
    takeaways: '',
    slides: '',
    additionalNotes: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  
  const { currentUser, userProfile } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Load event details if eventId is provided
  useEffect(() => {
    const eventId = searchParams.get('eventId');
    if (eventId) {
      loadEventDetails(eventId);
    }
  }, [searchParams]);

  const loadEventDetails = async (eventId: string) => {
    try {
      const events = await eventService.getEvents();
      const event = events.find(e => e.id === eventId);
      if (event) {
        setSelectedEvent(event);
      }
    } catch (error) {
      console.error('Error loading event details:', error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentUser) {
      setError('You must be logged in to submit a proposal');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      // Get eventId from URL params
      const eventId = searchParams.get('eventId');
      
      // Prepare proposal data
      const proposalData = {
        title: formData.title,
        abstract: formData.description,
        duration: parseInt(formData.duration) || 30,
        experience: formData.experience,
        topic: formData.topic,
        audienceLevel: formData.audienceLevel,
        speakerBio: formData.bio,
        tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        objectives: formData.objectives,
        prerequisites: formData.prerequisites,
        takeaways: formData.takeaways,
        slides: formData.slides,
        additionalNotes: formData.additionalNotes,
        speakerId: currentUser.uid,
        speakerName: userProfile?.name || currentUser.displayName || 'Unknown Speaker',
        speakerEmail: currentUser.email,
        eventId: eventId, // Link proposal to specific event
        status: 'pending',
        createdAt: new Date(),
        submittedDate: new Date().toISOString(),
        reviewNotes: ''
      };

      // Save to Firestore
      const result = await firestoreFunctions.createDocument('proposals', proposalData);
      
      if (result.error) {
        setError(result.error);
      } else {
        setSuccess(true);
        // Reset form
        setFormData({
          title: '',
          description: '',
          duration: '',
          experience: '',
          topic: '',
          audienceLevel: '',
          bio: '',
          tags: '',
          objectives: '',
          prerequisites: '',
          takeaways: '',
          slides: '',
          additionalNotes: ''
        });
        
        // Redirect to dashboard after 2 seconds
        setTimeout(() => {
          navigate('/speaker-dashboard');
        }, 2000);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to submit proposal');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow-lg rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">Submit a Proposal</h1>
            {selectedEvent ? (
              <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                <p className="text-blue-800 font-medium">Submitting for: {selectedEvent.title}</p>
                <div className="flex items-center space-x-4 text-sm text-blue-600 mt-1">
                  <span>📅 {new Date(selectedEvent.startDate?.toDate?.() || selectedEvent.startDate).toLocaleDateString()}</span>
                  <span>📍 {selectedEvent.isVirtual ? 'Virtual Event' : selectedEvent.location}</span>
                  <span>👤 By {selectedEvent.organizerName}</span>
                </div>
              </div>
            ) : (
              <p className="text-gray-600 mt-1">Share your expertise with our community</p>
            )}
          </div>

          {/* Success Message */}
          {success && (
            <div className="mx-6 mt-6 bg-green-50 border border-green-200 rounded-md p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-green-800">Proposal Submitted Successfully!</h3>
                  <div className="mt-2 text-sm text-green-700">
                    <p>Your proposal has been submitted and is now under review. You'll be redirected to your dashboard shortly.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mx-6 mt-6 bg-red-50 border border-red-200 rounded-md p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">Error</h3>
                  <div className="mt-2 text-sm text-red-700">
                    <p>{error}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                Presentation Title *
              </label>
              <input
                type="text"
                id="title"
                name="title"
                required
                value={formData.title}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter your presentation title"
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                id="description"
                name="description"
                required
                rows={4}
                value={formData.description}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Describe your presentation topic and what attendees will learn"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-2">
                  Duration *
                </label>
                <select
                  id="duration"
                  name="duration"
                  required
                  value={formData.duration}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select duration</option>
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="45">45 minutes</option>
                  <option value="60">60 minutes</option>
                </select>
              </div>

              <div>
                <label htmlFor="audienceLevel" className="block text-sm font-medium text-gray-700 mb-2">
                  Audience Level *
                </label>
                <select
                  id="audienceLevel"
                  name="audienceLevel"
                  required
                  value={formData.audienceLevel}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select level</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                  <option value="all">All Levels</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="topic" className="block text-sm font-medium text-gray-700 mb-2">
                Topic Category *
              </label>
              <select
                id="topic"
                name="topic"
                required
                value={formData.topic}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select category</option>
                <option value="frontend">Frontend Development</option>
                <option value="backend">Backend Development</option>
                <option value="fullstack">Full Stack</option>
                <option value="mobile">Mobile Development</option>
                <option value="devops">DevOps</option>
                <option value="data">Data Science</option>
                <option value="ai">AI/Machine Learning</option>
                <option value="design">UI/UX Design</option>
                <option value="career">Career Development</option>
              </select>
            </div>

            <div>
              <label htmlFor="experience" className="block text-sm font-medium text-gray-700 mb-2">
                Your Experience *
              </label>
              <textarea
                id="experience"
                name="experience"
                required
                rows={3}
                value={formData.experience}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Tell us about your relevant experience with this topic"
              />
            </div>

            <div>
              <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-2">
                Speaker Bio *
              </label>
              <textarea
                id="bio"
                name="bio"
                required
                rows={3}
                value={formData.bio}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Brief professional biography (will be used in event materials)"
              />
            </div>

            <div>
              <label htmlFor="objectives" className="block text-sm font-medium text-gray-700 mb-2">
                Learning Objectives
              </label>
              <textarea
                id="objectives"
                name="objectives"
                rows={3}
                value={formData.objectives}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="What will attendees learn? List 3-5 key learning objectives"
              />
            </div>

            <div>
              <label htmlFor="prerequisites" className="block text-sm font-medium text-gray-700 mb-2">
                Prerequisites
              </label>
              <textarea
                id="prerequisites"
                name="prerequisites"
                rows={2}
                value={formData.prerequisites}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="What should attendees know beforehand? (e.g., basic JavaScript, React fundamentals)"
              />
            </div>

            <div>
              <label htmlFor="takeaways" className="block text-sm font-medium text-gray-700 mb-2">
                Key Takeaways
              </label>
              <textarea
                id="takeaways"
                name="takeaways"
                rows={3}
                value={formData.takeaways}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="What will attendees be able to do after your presentation?"
              />
            </div>

            <div>
              <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-2">
                Tags
              </label>
              <input
                type="text"
                id="tags"
                name="tags"
                value={formData.tags}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter tags separated by commas (e.g., React, JavaScript, Frontend, Performance)"
              />
              <p className="text-sm text-gray-500 mt-1">Separate multiple tags with commas</p>
            </div>

            <div>
              <label htmlFor="slides" className="block text-sm font-medium text-gray-700 mb-2">
                Slides/Materials Link
              </label>
              <input
                type="url"
                id="slides"
                name="slides"
                value={formData.slides}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="https://slides.com/yourpresentation (optional)"
              />
              <p className="text-sm text-gray-500 mt-1">Link to slides, demo, or supporting materials (if available)</p>
            </div>

            <div>
              <label htmlFor="additionalNotes" className="block text-sm font-medium text-gray-700 mb-2">
                Additional Notes
              </label>
              <textarea
                id="additionalNotes"
                name="additionalNotes"
                rows={2}
                value={formData.additionalNotes}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Any additional information, special requirements, or notes for organizers"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-6">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 px-6 rounded-md font-medium transition-colors"
              >
                {loading ? 'Submitting...' : 'Submit Proposal'}
              </button>
              <button
                type="button"
                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-3 px-6 rounded-md font-medium transition-colors"
              >
                Save Draft
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProposalForm;
