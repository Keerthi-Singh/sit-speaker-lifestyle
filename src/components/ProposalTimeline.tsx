import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, XCircle, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

interface TimelineStep {
  id: string;
  title: string;
  status: 'completed' | 'current' | 'pending' | 'rejected';
  date?: string;
}

interface ProposalTimelineProps {
  proposalStatus: 'draft' | 'pending' | 'approved' | 'rejected' | 'scheduled';
  submittedDate?: string;
  reviewedDate?: string;
  scheduledDate?: string;
}

const ProposalTimeline: React.FC<ProposalTimelineProps> = ({
  proposalStatus,
  submittedDate,
  reviewedDate,
  scheduledDate
}) => {
  const getSteps = (): TimelineStep[] => {
    const steps: TimelineStep[] = [
      {
        id: 'submitted',
        title: 'Submitted',
        status: proposalStatus === 'draft' ? 'pending' : 'completed',
        date: submittedDate
      },
      {
        id: 'review',
        title: 'Under Review',
        status: proposalStatus === 'pending' ? 'current' : 
               proposalStatus === 'draft' ? 'pending' : 'completed',
        date: proposalStatus === 'pending' ? 'In progress...' : reviewedDate
      }
    ];

    if (proposalStatus === 'approved' || proposalStatus === 'scheduled') {
      steps.push({
        id: 'approved',
        title: 'Approved',
        status: 'completed',
        date: reviewedDate
      });
      
      steps.push({
        id: 'scheduled',
        title: 'Scheduled',
        status: proposalStatus === 'scheduled' ? 'completed' : 'current',
        date: scheduledDate || (proposalStatus === 'scheduled' ? 'Scheduled' : 'Pending...')
      });
    } else if (proposalStatus === 'rejected') {
      steps.push({
        id: 'rejected',
        title: 'Rejected',
        status: 'rejected',
        date: reviewedDate
      });
    }

    return steps;
  };

  const steps = getSteps();

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <TrendingUp className="h-5 w-5" />
          <span>Proposal Status</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {steps.map((step) => (
            <div key={step.id} className="flex items-center space-x-3">
              {/* Step Icon */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0.5 }}
                animate={{ 
                  scale: step.status === 'current' ? 1.1 : 1, 
                  opacity: step.status === 'pending' ? 0.5 : 1 
                }}
                transition={{ duration: 0.3 }}
                className={`
                  flex items-center justify-center w-8 h-8 rounded-full border-2 flex-shrink-0
                  ${step.status === 'completed' ? 'bg-green-600 border-green-600' : 
                    step.status === 'current' ? 'bg-blue-600 border-blue-600' :
                    step.status === 'rejected' ? 'bg-red-600 border-red-600' :
                    'bg-white border-gray-300'}
                  ${step.status === 'current' ? 'ring-2 ring-blue-100' : ''}
                `}
              >
                {step.status === 'completed' ? (
                  <CheckCircle2 className="h-4 w-4 text-white" />
                ) : step.status === 'rejected' ? (
                  <XCircle className="h-4 w-4 text-white" />
                ) : step.status === 'current' ? (
                  <Clock className="h-4 w-4 text-white" />
                ) : (
                  <div className="w-2 h-2 rounded-full bg-gray-400" />
                )}
              </motion.div>

              {/* Step Content */}
              <div className="flex-1 min-w-0">
                <p className={`
                  text-sm font-medium
                  ${step.status === 'completed' ? 'text-green-600' : 
                    step.status === 'current' ? 'text-blue-600' :
                    step.status === 'rejected' ? 'text-red-600' :
                    'text-gray-500'}
                `}>
                  {step.title}
                </p>
                {step.date && (
                  <p className="text-xs text-gray-500">
                    {typeof step.date === 'string' && step.date.includes('T') ? 
                      new Date(step.date).toLocaleDateString() : 
                      step.date}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default ProposalTimeline;
