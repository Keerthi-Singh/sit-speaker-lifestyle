import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, ExternalLink, Save } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { userService, type UserProfile, type SpeakingHistoryItem } from '../services/firestoreService';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';

interface SpeakerProfileFormProps {
  onProfileUpdate?: (profile: UserProfile) => void;
}

const SpeakerProfileForm: React.FC<SpeakerProfileFormProps> = ({ onProfileUpdate }) => {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showHistoryDialog, setShowHistoryDialog] = useState(false);
  
  const [profile, setProfile] = useState<Partial<UserProfile>>({
    name: '',
    email: '',
    bio: '',
    phoneNumber: '',
    mobileNumber: '',
    organization: '',
    jobTitle: '',
    linkedIn: '',
    twitter: '',
    expertise: [],
    speakingHistory: [],
    track: '',
    sessionCategory: undefined,
    tshirtSize: undefined,
    speaker2Name: '',
    speaker2Email: '',
    speaker2TshirtSize: undefined,
    foodChoice: undefined,
    bloodGroup: undefined,
    emergencyContactName: '',
    emergencyContactNumber: '',
    linkedInProfile: '',
    sapCommunityUrl: ''
  });

  const [newHistoryItem, setNewHistoryItem] = useState<SpeakingHistoryItem>({
    eventName: '',
    title: '',
    date: '',
    location: '',
    audienceSize: 0,
    description: '',
    slides: '',
    video: ''
  });

  const [expertiseInput, setExpertiseInput] = useState('');

  useEffect(() => {
    if (currentUser) {
      loadProfile();
    }
  }, [currentUser]);

  const loadProfile = async () => {
    if (!currentUser) return;
    
    try {
      const userProfile = await userService.getUserProfile(currentUser.uid);
      if (userProfile) {
        setProfile(userProfile);
        setExpertiseInput(userProfile.expertise?.join(', ') || '');
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const handleSaveProfile = async () => {
    if (!currentUser) return;
    
    setLoading(true);
    try {
      const expertiseTags = expertiseInput
        .split(',')
        .map(tag => tag.trim())
        .filter(Boolean);

      const updatedProfile: Partial<UserProfile> = {
        ...profile,
        expertise: expertiseTags
      };

      await userService.updateUserProfile(currentUser.uid, updatedProfile);
      
      if (onProfileUpdate) {
        onProfileUpdate(updatedProfile as UserProfile);
      }

      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const addSpeakingHistory = () => {
    if (!newHistoryItem.eventName || !newHistoryItem.title || !newHistoryItem.date) {
      alert('Please fill in the required fields (Event Name, Title, Date)');
      return;
    }

    const updatedHistory = [...(profile.speakingHistory || []), newHistoryItem];
    setProfile(prev => ({ ...prev, speakingHistory: updatedHistory }));
    
    // Reset form
    setNewHistoryItem({
      eventName: '',
      title: '',
      date: '',
      location: '',
      audienceSize: 0,
      description: '',
      slides: '',
      video: ''
    });
    
    setShowHistoryDialog(false);
  };

  const removeSpeakingHistory = (index: number) => {
    const updatedHistory = profile.speakingHistory?.filter((_, i) => i !== index) || [];
    setProfile(prev => ({ ...prev, speakingHistory: updatedHistory }));
  };

  return (
    <div className="space-y-6">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <span>Basic Information</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Full Name *</label>
              <Input
                value={profile.name || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Your full name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <Input
                value={profile.email || currentUser?.email || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, email: e.target.value }))}
                placeholder="your.email@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Phone Number</label>
              <Input
                value={profile.phoneNumber || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, phoneNumber: e.target.value }))}
                placeholder="+1 (555) 123-4567"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Mobile Number *</label>
              <Input
                value={profile.mobileNumber || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, mobileNumber: e.target.value }))}
                placeholder="+1 (555) 123-4567"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Job Title</label>
              <Input
                value={profile.jobTitle || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, jobTitle: e.target.value }))}
                placeholder="Senior Developer, Product Manager..."
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Organization</label>
            <Input
              value={profile.organization || ''}
              onChange={(e) => setProfile(prev => ({ ...prev, organization: e.target.value }))}
              placeholder="Company or organization name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Bio</label>
            <Textarea
              value={profile.bio || ''}
              onChange={(e) => setProfile(prev => ({ ...prev, bio: e.target.value }))}
              placeholder="Tell us about yourself, your background, and what you're passionate about..."
              className="min-h-[100px]"
            />
          </div>
        </CardContent>
      </Card>

      {/* Speaker Registration Details */}
      <Card>
        <CardHeader>
          <CardTitle>Speaker Registration Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Track</label>
              <Input
                value={profile.track || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, track: e.target.value }))}
                placeholder="e.g., Technology, Business, Innovation"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Session Category</label>
              <select
                value={profile.sessionCategory || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, sessionCategory: e.target.value as any }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select category</option>
                <option value="Master Class">Master Class</option>
                <option value="Demo Pod">Demo Pod</option>
                <option value="Talk">Talk</option>
                <option value="Workshop">Workshop</option>
                <option value="Panel Discussion">Panel Discussion</option>
                <option value="Keynote">Keynote</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">T-shirt Size *</label>
              <select
                value={profile.tshirtSize || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, tshirtSize: e.target.value as any }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select size</option>
                <option value="XS">XS</option>
                <option value="S">S</option>
                <option value="M">M</option>
                <option value="L">L</option>
                <option value="XL">XL</option>
                <option value="XXL">XXL</option>
                <option value="XXXL">XXXL</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Food Choice *</label>
              <select
                value={profile.foodChoice || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, foodChoice: e.target.value as any }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select preference</option>
                <option value="Vegetarian">Vegetarian</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Blood Group</label>
              <select
                value={profile.bloodGroup || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, bloodGroup: e.target.value as any }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select blood group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Co-Speaker Information */}
      <Card>
        <CardHeader>
          <CardTitle>Co-Speaker Information (Optional)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Speaker 2 Name</label>
              <Input
                value={profile.speaker2Name || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, speaker2Name: e.target.value }))}
                placeholder="Co-speaker full name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Speaker 2 Email</label>
              <Input
                type="email"
                value={profile.speaker2Email || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, speaker2Email: e.target.value }))}
                placeholder="co-speaker@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Speaker 2 T-shirt Size</label>
              <select
                value={profile.speaker2TshirtSize || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, speaker2TshirtSize: e.target.value as any }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Select size</option>
                <option value="XS">XS</option>
                <option value="S">S</option>
                <option value="M">M</option>
                <option value="L">L</option>
                <option value="XL">XL</option>
                <option value="XXL">XXL</option>
                <option value="XXXL">XXXL</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Emergency Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle>Emergency Contact Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Emergency Contact Name</label>
              <Input
                value={profile.emergencyContactName || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, emergencyContactName: e.target.value }))}
                placeholder="Emergency contact full name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Emergency Contact Number</label>
              <Input
                value={profile.emergencyContactNumber || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, emergencyContactNumber: e.target.value }))}
                placeholder="+1 (555) 123-4567"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Expertise & Skills */}
      <Card>
        <CardHeader>
          <CardTitle>Expertise & Skills</CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <label className="block text-sm font-medium mb-2">
              Areas of Expertise (comma-separated)
            </label>
            <Input
              value={expertiseInput}
              onChange={(e) => setExpertiseInput(e.target.value)}
              placeholder="React, Node.js, Machine Learning, DevOps, Product Management..."
            />
            <p className="text-sm text-gray-500 mt-1">
              Enter your technical skills, frameworks, and areas of expertise
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Social Links */}
      <Card>
        <CardHeader>
          <CardTitle>Social & Professional Links</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Personal Website</label>
              <Input
                value={profile.website || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, website: e.target.value }))}
                placeholder="https://yourwebsite.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">LinkedIn Profile URL</label>
              <Input
                value={profile.linkedInProfile || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, linkedInProfile: e.target.value }))}
                placeholder="https://linkedin.com/in/yourprofile"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Twitter Handle</label>
              <Input
                value={profile.twitter || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, twitter: e.target.value }))}
                placeholder="@yourusername"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">GitHub Profile</label>
              <Input
                value={profile.github || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, github: e.target.value }))}
                placeholder="https://github.com/yourusername"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Portfolio</label>
              <Input
                value={profile.portfolio || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, portfolio: e.target.value }))}
                placeholder="https://yourportfolio.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">SAP Community URL</label>
              <Input
                value={profile.sapCommunityUrl || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, sapCommunityUrl: e.target.value }))}
                placeholder="https://community.sap.com/members/yourprofile"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Professional Background */}
      <Card>
        <CardHeader>
          <CardTitle>Professional Background</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Years of Experience</label>
              <Input
                type="number"
                value={profile.yearsOfExperience || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, yearsOfExperience: parseInt(e.target.value) || 0 }))}
                placeholder="5"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Education</label>
              <Input
                value={profile.education || ''}
                onChange={(e) => setProfile(prev => ({ ...prev, education: e.target.value }))}
                placeholder="Bachelor's in Computer Science"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">
              Previous Companies
              <span className="text-gray-500 text-xs ml-1">(separate with commas)</span>
            </label>
            <Input
              value={profile.previousCompanies?.join(', ') || ''}
              onChange={(e) => {
                const companies = e.target.value.split(',').map(c => c.trim()).filter(c => c);
                setProfile(prev => ({ ...prev, previousCompanies: companies }));
              }}
              placeholder="Google, Microsoft, Apple"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Certifications
              <span className="text-gray-500 text-xs ml-1">(separate with commas)</span>
            </label>
            <Input
              value={profile.certifications?.join(', ') || ''}
              onChange={(e) => {
                const certs = e.target.value.split(',').map(c => c.trim()).filter(c => c);
                setProfile(prev => ({ ...prev, certifications: certs }));
              }}
              placeholder="AWS Certified, Google Cloud Professional"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Awards & Recognition
              <span className="text-gray-500 text-xs ml-1">(separate with commas)</span>
            </label>
            <Input
              value={profile.awards?.join(', ') || ''}
              onChange={(e) => {
                const awards = e.target.value.split(',').map(a => a.trim()).filter(a => a);
                setProfile(prev => ({ ...prev, awards: awards }));
              }}
              placeholder="MVP Award, Best Speaker 2023"
            />
          </div>
        </CardContent>
      </Card>

      {/* Speaking History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Speaking History & Experience</span>
            <Button 
              onClick={() => setShowHistoryDialog(true)}
              size="sm"
              className="flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Add Event</span>
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {profile.speakingHistory && profile.speakingHistory.length > 0 ? (
            <div className="space-y-4">
              {profile.speakingHistory.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="border rounded-lg p-4 relative"
                >
                  <Button
                    onClick={() => removeSpeakingHistory(index)}
                    variant="ghost"
                    size="sm"
                    className="absolute top-2 right-2 text-red-600 hover:text-red-800"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pr-10">
                    <div>
                      <h4 className="font-semibold text-lg">{item.title}</h4>
                      <p className="text-gray-600">{item.eventName}</p>
                      <p className="text-sm text-gray-500">{item.date} • {item.location}</p>
                      {item.audienceSize && (
                        <p className="text-sm text-gray-500">Audience: {item.audienceSize} people</p>
                      )}
                    </div>
                    <div>
                      {item.description && (
                        <p className="text-sm text-gray-700 mb-2">{item.description}</p>
                      )}
                      <div className="flex space-x-2">
                        {item.slides && (
                          <a 
                            href={item.slides} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-600 text-sm hover:underline flex items-center"
                          >
                            <ExternalLink className="h-3 w-3 mr-1" />
                            Slides
                          </a>
                        )}
                        {item.video && (
                          <a 
                            href={item.video} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-green-600 text-sm hover:underline flex items-center"
                          >
                            <ExternalLink className="h-3 w-3 mr-1" />
                            Video
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>No speaking history added yet.</p>
              <p className="text-sm">Add your past speaking engagements to build your speaker profile.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button 
          onClick={handleSaveProfile}
          disabled={loading}
          className="flex items-center space-x-2"
        >
          <Save className="h-4 w-4" />
          <span>{loading ? 'Saving...' : 'Save Profile'}</span>
        </Button>
      </div>

      {/* Add Speaking History Dialog */}
      <Dialog open={showHistoryDialog} onOpenChange={setShowHistoryDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add Speaking Experience</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Event Name *</label>
                <Input
                  value={newHistoryItem.eventName}
                  onChange={(e) => setNewHistoryItem(prev => ({ ...prev, eventName: e.target.value }))}
                  placeholder="React Conference 2024"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Presentation Title *</label>
                <Input
                  value={newHistoryItem.title}
                  onChange={(e) => setNewHistoryItem(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Building Scalable React Applications"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Date *</label>
                <Input
                  type="date"
                  value={newHistoryItem.date}
                  onChange={(e) => setNewHistoryItem(prev => ({ ...prev, date: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Location</label>
                <Input
                  value={newHistoryItem.location}
                  onChange={(e) => setNewHistoryItem(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="San Francisco, CA"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Audience Size</label>
                <Input
                  type="number"
                  value={newHistoryItem.audienceSize || ''}
                  onChange={(e) => setNewHistoryItem(prev => ({ ...prev, audienceSize: parseInt(e.target.value) || 0 }))}
                  placeholder="200"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <Textarea
                value={newHistoryItem.description}
                onChange={(e) => setNewHistoryItem(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Brief description of your presentation and key takeaways..."
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Slides URL</label>
                <Input
                  value={newHistoryItem.slides}
                  onChange={(e) => setNewHistoryItem(prev => ({ ...prev, slides: e.target.value }))}
                  placeholder="https://slides.com/yourpresentation"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Video URL</label>
                <Input
                  value={newHistoryItem.video}
                  onChange={(e) => setNewHistoryItem(prev => ({ ...prev, video: e.target.value }))}
                  placeholder="https://youtube.com/watch?v=..."
                />
              </div>
            </div>
            
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setShowHistoryDialog(false)}>
                Cancel
              </Button>
              <Button onClick={addSpeakingHistory}>
                Add Experience
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SpeakerProfileForm;
