import { useState } from 'react';
import { X, ChevronRight, ChevronLeft, Check } from 'lucide-react';

interface WelcomeTutorialProps {
  onComplete: () => void;
}

const tutorialSteps = [
  {
    title: 'Welcome to Business Strategy Simulator',
    content: 'Learn the fundamentals of running a successful business through interactive, gamified simulations. Make strategic decisions and watch your business grow!',
  },
  {
    title: 'Create Your Business',
    content: 'Choose your industry, starting capital, and business name. Each choice affects your initial market position and challenges you\'ll face.',
  },
  {
    title: 'Make Strategic Decisions',
    content: 'Each round, make decisions across four key areas: Marketing (advertising, pricing), Finance (loans, investments), HR (hiring, training), and Operations (inventory, quality).',
  },
  {
    title: 'Watch Performance Metrics',
    content: 'Track your revenue, expenses, profit, customer satisfaction, employee morale, market share, and brand awareness. Every decision impacts multiple metrics.',
  },
  {
    title: 'Handle Random Events',
    content: 'Navigate unexpected challenges like economic downturns, market opportunities, and supply chain disruptions. Adapt your strategy to changing conditions.',
  },
  {
    title: 'Compete on the Leaderboard',
    content: 'Compare your performance with other entrepreneurs. Climb the rankings by maximizing your capital and business longevity.',
  },
];

export function WelcomeTutorial({ onComplete }: WelcomeTutorialProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  const step = tutorialSteps[currentStep];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Getting Started</h2>
          <button
            onClick={handleSkip}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        <div className="p-8">
          <div className="mb-6">
            <div className="flex justify-center mb-4">
              {tutorialSteps.map((_, index) => (
                <div
                  key={index}
                  className={`h-2 w-12 mx-1 rounded-full transition ${
                    index === currentStep
                      ? 'bg-blue-600'
                      : index < currentStep
                      ? 'bg-blue-300'
                      : 'bg-gray-200'
                  }`}
                />
              ))}
            </div>
            <p className="text-center text-sm text-gray-600">
              Step {currentStep + 1} of {tutorialSteps.length}
            </p>
          </div>

          <div className="min-h-[200px]">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">{step.title}</h3>
            <p className="text-lg text-gray-600 leading-relaxed">{step.content}</p>
          </div>

          <div className="flex justify-between items-center mt-8">
            <button
              onClick={handlePrev}
              disabled={currentStep === 0}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-5 h-5" />
              Previous
            </button>

            <button
              onClick={handleSkip}
              className="text-gray-600 hover:text-gray-900 transition"
            >
              Skip Tutorial
            </button>

            <button
              onClick={handleNext}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              {currentStep === tutorialSteps.length - 1 ? (
                <>
                  Get Started
                  <Check className="w-5 h-5" />
                </>
              ) : (
                <>
                  Next
                  <ChevronRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
