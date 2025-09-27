import React from 'react';
import { Clock, Mail, Shield, CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const OrganizerApprovalPending: React.FC = () => {
  const { userProfile, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {/* Header */}
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-yellow-100 mb-4">
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Approval Pending
            </h2>
            <p className="text-gray-600 mb-6">
              Your organizer account is waiting for approval
            </p>
          </div>

          {/* Status Card */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <Shield className="h-5 w-5 text-yellow-600 mt-0.5 mr-3" />
              <div>
                <h3 className="text-sm font-medium text-yellow-800 mb-1">
                  Account Under Review
                </h3>
                <p className="text-sm text-yellow-700">
                  Thank you for registering as an organizer! Your account is currently being reviewed by our admin team.
                </p>
              </div>
            </div>
          </div>

          {/* User Info */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Account Details</h4>
            <div className="space-y-1 text-sm text-gray-600">
              <p><span className="font-medium">Name:</span> {userProfile?.name}</p>
              <p><span className="font-medium">Email:</span> {userProfile?.email}</p>
              <p><span className="font-medium">Role:</span> Organization Team Member</p>
              <p><span className="font-medium">Status:</span> 
                <span className="ml-1 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                  Pending Approval
                </span>
              </p>
            </div>
          </div>

          {/* What happens next */}
          <div className="space-y-4 mb-6">
            <h4 className="text-sm font-medium text-gray-900">What happens next?</h4>
            <div className="space-y-3">
              <div className="flex items-start">
                <div className="flex items-center justify-center h-6 w-6 rounded-full bg-blue-100 mr-3 mt-0.5">
                  <span className="text-xs font-medium text-blue-600">1</span>
                </div>
                <p className="text-sm text-gray-600">
                  Our admin team will review your organizer application
                </p>
              </div>
              <div className="flex items-start">
                <div className="flex items-center justify-center h-6 w-6 rounded-full bg-blue-100 mr-3 mt-0.5">
                  <span className="text-xs font-medium text-blue-600">2</span>
                </div>
                <p className="text-sm text-gray-600">
                  You'll receive an email notification once approved
                </p>
              </div>
              <div className="flex items-start">
                <div className="flex items-center justify-center h-6 w-6 rounded-full bg-blue-100 mr-3 mt-0.5">
                  <span className="text-xs font-medium text-blue-600">3</span>
                </div>
                <p className="text-sm text-gray-600">
                  Access your organizer dashboard and start managing events
                </p>
              </div>
            </div>
          </div>

          {/* Contact Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-start">
              <Mail className="h-5 w-5 text-blue-600 mt-0.5 mr-3" />
              <div>
                <h3 className="text-sm font-medium text-blue-800 mb-1">
                  Need Help?
                </h3>
                <p className="text-sm text-blue-700">
                  If you have questions about your application or need expedited approval, 
                  please contact our admin team at{' '}
                  <a href="mailto:admin@speakerlifecycle.com" className="font-medium underline">
                    admin@speakerlifecycle.com
                  </a>
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <button
              onClick={() => window.location.reload()}
              className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Check Approval Status
            </button>
            
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Sign Out
            </button>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center">
              This approval process helps us maintain the quality and security of our platform.
              Thank you for your patience!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrganizerApprovalPending;
