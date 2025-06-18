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
    description: 'Your comprehensive trend analysis platform',
    content: 'Track trends from multiple sources, analyze with advanced algorithms, and get actionable insights.',
    icon: '🎉',
    color: 'from-vibrant-red to-bright-yellow',
  },
  {
    id: 2,
    title: 'Track Trends',
    description: 'Monitor trends from Reddit, manual sources, and more',
    content: 'Connect to Reddit, add manual data sources, or integrate with custom APIs to start collecting trend data.',
    icon: '📈',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    id: 3,
    title: 'Advanced Analytics',
    description: 'Get insights with momentum, volatility, and forecasting',
    content: 'Our analytics engine calculates trend momentum, volatility metrics, and provides forecasting to help you make informed decisions.',
    icon: '🔍',
    color: 'from-purple-500 to-pink-500',
  },
  {
    id: 4,
    title: 'Dashboard & Insights',
    description: 'Visualize your data with beautiful charts and dashboards',
    content: 'Access personalized dashboards, compare trends side-by-side, and get AI-powered suggestions for new trends to track.',
    icon: '📊',
    color: 'from-green-500 to-emerald-500',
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
                    ? 'bg-bright-yellow w-6'
                    : index < currentStep
                    ? 'bg-green-400'
                    : 'bg-gray-600'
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

          {/* Feature Highlights for Welcome Step */}
          {currentStep === 0 && (
            <div className="space-y-3 mb-6">
              <div className="flex items-center text-left">
                <div className="w-8 h-8 rounded-full bg-bright-yellow flex items-center justify-center mr-3">
                  <span className="text-navy font-bold text-sm">1</span>
                </div>
                <span className="text-sm text-gray-700">Track trends from multiple sources</span>
              </div>
              <div className="flex items-center text-left">
                <div className="w-8 h-8 rounded-full bg-vibrant-red flex items-center justify-center mr-3">
                  <span className="text-white font-bold text-sm">2</span>
                </div>
                <span className="text-sm text-gray-700">Analyze with advanced algorithms</span>
              </div>
              <div className="flex items-center text-left">
                <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center mr-3">
                  <span className="text-white font-bold text-sm">3</span>
                </div>
                <span className="text-sm text-gray-700">Get actionable insights</span>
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
                className="border border-gray-400 text-gray-600 hover:bg-gray-100"
              >
                Skip Tour
              </Button>
              <Button
                onClick={isLastStep ? handleComplete : handleNext}
                disabled={isCompletingOnboarding}
                className="bg-gradient-to-r from-vibrant-red to-bright-yellow text-navy font-semibold hover:opacity-90"
              >
                {isCompletingOnboarding ? (
                  'Completing...'
                ) : isLastStep ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Get Started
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
