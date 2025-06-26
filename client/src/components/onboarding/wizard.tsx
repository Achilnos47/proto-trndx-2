import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/use-auth';
import { ChartLine, X, ArrowRight, ArrowLeft, Check } from 'lucide-react';

const onboardingSteps = [
  {
    id: 1,
    title: 'Welcome to TrndX!',
    description: 'We\'re thrilled to have you on board',
    content: 'TrndX is your go-to platform for tracking trends, analyzing data, and staying ahead of the curve. Let\'s take a quick tour to get you started.',
    icon: '🎉',
    color: 'from-vibrant-red to-bright-yellow',
  },
  {
    id: 2,
    title: 'Setting Up API Keys',
    description: 'Unlock TrndX\'s full power with API keys',
    content: 'These connect TrndX to external data sources. Go to Settings > Security to add your API keys for platforms like Twitter, Google Trends, or others. Once set up, your keys are securely stored and masked for safety.',
    icon: '🔑',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    id: 3,
    title: 'Tracking Trends with Keywords',
    description: 'TrndX is designed for trend tracking',
    content: 'Head to the Dashboard or Trends page, enter a keyword or phrase (e.g., "AI tools"), and hit search. TrndX pulls data from various areas based on your connected APIs and displays results in easy-to-read charts.',
    icon: '📈',
    color: 'from-purple-500 to-pink-500',
  },
  {
    id: 4,
    title: 'Using the Sources Page',
    description: 'Your control center for manual tracking',
    content: 'Add custom sources (e.g., specific blogs, RSS feeds) to track trends beyond automated API data. Edit or remove sources anytime to keep your data relevant—perfect for niche topics.',
    icon: '📊',
    color: 'from-green-500 to-emerald-500',
  },
  {
    id: 5,
    title: 'Working Together in Collaboration',
    description: 'Team up with others and share insights',
    content: 'Go to Collaboration to invite team members, create shared dashboards, or assign tasks. Work on trend analysis together—perfect for businesses, research groups, or friends.',
    icon: '👥',
    color: 'from-orange-500 to-red-500',
  },
  {
    id: 6,
    title: 'Personalize Your Account',
    description: 'Make TrndX yours',
    content: 'Visit Settings > Profile to update your info, like username or profile picture. Choose your preferred theme in Settings > Appearance and check your subscription tier in Settings > Billing.',
    icon: '⚙️',
    color: 'from-indigo-500 to-purple-500',
  },
  {
    id: 7,
    title: 'Monitor Your Usage',
    description: 'Keep track of your activity',
    content: 'Head to Settings > Usage Stats to see your data. View how many API calls, data exports, or searches you\'ve used. Stay informed and upgrade if you need more power—simple and transparent.',
    icon: '📊',
    color: 'from-teal-500 to-green-500',
  },
];

export default function OnboardingWizard() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const { completeOnboarding, isCompletingOnboarding } = useAuth();

  const handleSkip = () => {
    setIsVisible(false);
    completeOnboarding();
  };

  const handleNext = () => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setIsVisible(false);
      completeOnboarding();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    setIsVisible(false);
    completeOnboarding();
  };

  if (!isVisible) {
    return null;
  }

  const step = onboardingSteps[currentStep];
  const isLastStep = currentStep === onboardingSteps.length - 1;

  return (
    <div className="fixed inset-0 onboarding-overlay z-50 flex items-center justify-center p-4">
      <Card className="bg-white/90 backdrop-blur-xl border border-white/50 shadow-2xl max-w-md w-full">
        <CardContent className="p-8 text-center relative">
          {/* Close Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSkip}
            className="absolute top-4 right-4 text-gray-600 hover:text-gray-800 p-1 h-auto"
          >
            <X className="w-4 h-4" />
          </Button>

          {/* Step Indicator */}
          <div className="flex justify-center space-x-2 mb-6">
            {onboardingSteps.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full transition-all ${
                  index === currentStep
                    ? 'bg-[#ff5a5f] w-6'
                    : index < currentStep
                    ? 'bg-[#d1f4e0]'
                    : 'bg-gray-400'
                }`}
              />
            ))}
          </div>

          {/* Content */}
          <div className="mb-8">
            <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r ${step.color} mb-4`}>
              <span className="text-2xl">{step.icon}</span>
            </div>
            <h2 className="text-2xl font-bold gradient-text mb-2">{step.title}</h2>
            <p className="text-gray-700 text-sm mb-4">{step.description}</p>
            <p className="text-gray-600 text-sm leading-relaxed">{step.content}</p>
          </div>

          {/* Visual cue for steps */}
          {currentStep === 0 && (
            <div className="space-y-3 mb-6">
              <div className="flex items-center text-left">
                <div className="w-8 h-8 rounded-full bg-[#ff5a5f] flex items-center justify-center mr-3">
                  <span className="text-white font-bold text-sm">1</span>
                </div>
                <span className="text-sm text-gray-700">Track trends across multiple data sources</span>
              </div>
              <div className="flex items-center text-left">
                <div className="w-8 h-8 rounded-full bg-[#d1f4e0] flex items-center justify-center mr-3">
                  <span className="text-[#1a1e3f] font-bold text-sm">2</span>
                </div>
                <span className="text-sm text-gray-700">Analyze data and stay ahead of the curve</span>
              </div>
              <div className="flex items-center text-left">
                <div className="w-8 h-8 rounded-full bg-[#1a1e3f] flex items-center justify-center mr-3">
                  <span className="text-white font-bold text-sm">3</span>
                </div>
                <span className="text-sm text-gray-700">Get actionable insights for decision making</span>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between items-center">
            <Button
              variant="ghost"
              onClick={handlePrevious}
              disabled={currentStep === 0}
              className="text-gray-600 hover:text-gray-800 disabled:opacity-50"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>

            <div className="flex space-x-3">
              <Button
                variant="ghost"
                onClick={handleSkip}
                className="border border-[#626c76] text-[#626c76] hover:bg-gray-100"
              >
                Skip
              </Button>
              <Button
                onClick={isLastStep ? handleComplete : handleNext}
                disabled={isCompletingOnboarding}
                className="bg-[#ff5a5f] text-white font-semibold hover:bg-[#ff5a5f]/90"
              >
                {isCompletingOnboarding ? (
                  'Completing...'
                ) : isLastStep ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Finish
                  </>
                ) : (
                  <>
                    Next
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Progress Text */}
          <div className="mt-4 text-xs text-gray-600">
            Step {currentStep + 1} of {onboardingSteps.length}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
