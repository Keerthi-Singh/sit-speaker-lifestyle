import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, FileText, User, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Progress } from './ui/progress';
import { Checkbox } from './ui/checkbox';

interface ReadinessItem {
  id: string;
  label: string;
  completed: boolean;
  icon: React.ReactNode;
  description: string;
}

interface SpeakerReadinessProps {
  userBio?: string;
  proposalsWithSlides: number;
  proposalsWithFeedback: number;
  totalProposals: number;
}

const SpeakerReadiness: React.FC<SpeakerReadinessProps> = ({
  userBio,
  proposalsWithSlides,
  proposalsWithFeedback,
  totalProposals
}) => {
  const readinessItems: ReadinessItem[] = [
    {
      id: 'bio',
      label: 'Complete Your Bio',
      completed: Boolean(userBio && userBio.trim().length > 0),
      icon: <User className="h-4 w-4" />,
      description: 'Add a professional bio to your profile'
    },
    {
      id: 'slides',
      label: 'Upload Presentation Materials',
      completed: proposalsWithSlides > 0,
      icon: <FileText className="h-4 w-4" />,
      description: `${proposalsWithSlides}/${totalProposals} proposals have materials`
    },
    {
      id: 'feedback',
      label: 'Get AI Feedback',
      completed: proposalsWithFeedback > 0,
      icon: <Sparkles className="h-4 w-4" />,
      description: `${proposalsWithFeedback}/${totalProposals} proposals have AI feedback`
    }
  ];

  const completedCount = readinessItems.filter(item => item.completed).length;
  const progressPercentage = (completedCount / readinessItems.length) * 100;

  const getProgressColor = (percentage: number) => {
    if (percentage === 100) return 'text-green-600';
    if (percentage >= 66) return 'text-blue-600';
    if (percentage >= 33) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getProgressMessage = (percentage: number) => {
    if (percentage === 100) return 'You\'re all set! 🎉';
    if (percentage >= 66) return 'Almost ready!';
    if (percentage >= 33) return 'Good progress';
    return 'Let\'s get started';
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="h-5 w-5 text-blue-600" />
            <span>Speaker Readiness</span>
          </div>
          <div className="ml-auto">
            <span className={`text-sm font-bold ${getProgressColor(progressPercentage)}`}>
              {Math.round(progressPercentage)}%
            </span>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">
              {getProgressMessage(progressPercentage)}
            </span>
            <span className="text-xs text-gray-500">
              {completedCount}/{readinessItems.length} completed
            </span>
          </div>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ duration: 0.5 }}
          >
            <Progress 
              value={progressPercentage} 
              className="h-2"
            />
          </motion.div>
        </div>

        {/* Checklist Items */}
        <div className="space-y-3">
          {readinessItems.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`
                flex items-start space-x-3 p-3 rounded-lg border transition-colors
                ${item.completed 
                  ? 'bg-green-50 border-green-200' 
                  : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                }
              `}
            >
              <div className="flex-shrink-0 mt-0.5">
                <Checkbox 
                  checked={item.completed}
                  disabled
                  className="pointer-events-none"
                />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <div className={`
                    ${item.completed ? 'text-green-600' : 'text-gray-500'}
                  `}>
                    {item.icon}
                  </div>
                  <h4 className={`
                    text-sm font-medium
                    ${item.completed ? 'text-green-800' : 'text-gray-900'}
                  `}>
                    {item.label}
                  </h4>
                  {item.completed && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2 }}
                    >
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                    </motion.div>
                  )}
                </div>
                <p className={`
                  text-xs mt-1
                  ${item.completed ? 'text-green-600' : 'text-gray-500'}
                `}>
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Action Message */}
        {progressPercentage < 100 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg"
          >
            <p className="text-sm text-blue-800">
              💡 <strong>Tip:</strong> Complete all items to maximize your chances of being selected as a speaker!
            </p>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
};

export default SpeakerReadiness;
