import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AuthProvider from './contexts/AuthContext';
import Navigation from './components/Navigation';
import RoleBasedRoute from './components/RoleBasedRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SpeakerDashboard from './pages/SpeakerDashboard';
import OrganizerDashboard from './pages/OrganizerDashboard';
import ProposalForm from './pages/ProposalForm';
import SpeakerRegistrationForEvent from './pages/SpeakerRegistrationForEvent';
import AgendaPage from './pages/AgendaPage';
import CommunicationCenter from './pages/CommunicationCenter';
import ProfilePage from './pages/ProfilePage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navigation />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/speaker-registration/:eventId" element={<SpeakerRegistrationForEvent />} />
            <Route path="/speaker-dashboard" element={
              <RoleBasedRoute allowedRoles={['speaker']}>
                <SpeakerDashboard />
              </RoleBasedRoute>
            } />
            <Route path="/organizer-dashboard" element={
              <RoleBasedRoute allowedRoles={['eventManager', 'organizer']}>
                <OrganizerDashboard />
              </RoleBasedRoute>
            } />
            <Route path="/proposal-form" element={
              <RoleBasedRoute allowedRoles={['speaker']}>
                <ProposalForm />
              </RoleBasedRoute>
            } />
            <Route path="/agenda" element={
              <RoleBasedRoute allowedRoles={['speaker', 'eventManager', 'organizer']}>
                <AgendaPage />
              </RoleBasedRoute>
            } />
            <Route path="/communication" element={
              <RoleBasedRoute allowedRoles={['speaker', 'eventManager', 'organizer']}>
                <CommunicationCenter />
              </RoleBasedRoute>
            } />
            <Route path="/profile" element={
              <RoleBasedRoute allowedRoles={['speaker', 'eventManager', 'organizer']}>
                <ProfilePage />
              </RoleBasedRoute>
            } />

          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
