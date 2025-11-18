import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { HelpCircle, ChevronLeft, ChevronRight } from 'lucide-react';

const helpPages = [
  {
    title: "Welcome to TrndX",
    content: (
      <div className="space-y-4">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r from-[#ff5a5f] to-[#d1f4e0] flex items-center justify-center">
            <span className="text-2xl font-bold text-white">T</span>
          </div>
          <h3 className="text-xl font-semibold text-[#1a1e3f] mb-2">Welcome to TrndX!</h3>
          <p className="text-gray-600">
            Your AI-powered trend analysis platform. Track trends, analyze data, and get intelligent insights - all with your own API keys.
          </p>
        </div>
        <div className="bg-[#f6fffb] p-4 rounded-lg border border-[#d1f4e0]">
          <h4 className="font-medium text-[#1a1e3f] mb-2">Key Features:</h4>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• Use your own API keys for Reddit & Google Trends</li>
            <li>• Get AI-powered insights (10 free analyses/month)</li>
            <li>• Track unlimited trends and sources</li>
            <li>• Collaborate on trend boards with your team</li>
          </ul>
        </div>
      </div>
    )
  },
  {
    title: "Adding Your API Keys",
    content: (
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-[#1a1e3f]">Connect Your Data Sources</h3>
        <p className="text-gray-600">
          TrndX uses your own API keys to fetch trend data, keeping costs transparent and giving you full control.
        </p>
        <div className="space-y-3">
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Step 1: Go to Settings</h4>
            <p className="text-sm text-gray-600">Navigate to Settings → API & Data tab</p>
          </div>
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Step 2: Add Your Keys</h4>
            <p className="text-sm text-gray-600">Click "Add API Key" and select Reddit or Google Trends. Your keys are encrypted with AES-256.</p>
          </div>
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Step 3: Test Connection</h4>
            <p className="text-sm text-gray-600">Use the "Test" button to verify your API key works</p>
          </div>
        </div>
        <div className="p-3 bg-[#fff5f5] rounded-lg border border-[#ff5a5f]/20">
          <p className="text-sm text-[#1a1e3f]">
            <strong>FREE Tier:</strong> Add 1 API key + 50 searches/month. Upgrade to Premium for unlimited.
          </p>
        </div>
      </div>
    )
  },
  {
    title: "Creating Trends",
    content: (
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-[#1a1e3f]">Track Trends Across Sources</h3>
        <p className="text-gray-600">
          Create trends to monitor specific keywords across your connected data sources.
        </p>
        <div className="space-y-3">
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Create from Search</h4>
            <p className="text-sm text-gray-600">Search for keywords on the Trends page, then save interesting results as trends to track</p>
          </div>
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Manual Creation</h4>
            <p className="text-sm text-gray-600">Click "Create New Trend" to manually add a trend with name, category, and tags</p>
          </div>
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Organize with Tags</h4>
            <p className="text-sm text-gray-600">Use tags like Tech, Finance, Health to categorize and filter your trends</p>
          </div>
        </div>
        <div className="p-3 bg-[#fff5f5] rounded-lg border border-[#ff5a5f]/20">
          <p className="text-sm text-[#1a1e3f]">
            <strong>Tip:</strong> Each trend can pull data from multiple sources for comprehensive analysis.
          </p>
        </div>
      </div>
    )
  },
  {
    title: "AI-Powered Analysis",
    content: (
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-[#1a1e3f]">Get Intelligent Insights</h3>
        <p className="text-gray-600">
          TrndX uses AI to analyze your trends and provide sentiment analysis, predictions, and insights.
        </p>
        <div className="space-y-3">
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">FREE Tier: 10 Analyses/Month</h4>
            <p className="text-sm text-gray-600">We provide subsidized AI analysis using Groq - get 10 free AI analyses every month</p>
          </div>
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Premium: Unlimited</h4>
            <p className="text-sm text-gray-600">Premium users get unlimited AI analyses, or add your own OpenAI/Anthropic/Gemini key for unlimited usage</p>
          </div>
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Automatic & On-Demand</h4>
            <p className="text-sm text-gray-600">Trends are auto-analyzed every 6 hours, or click "Analyze Now" for instant insights</p>
          </div>
        </div>
        <div className="p-3 bg-[#fff5f5] rounded-lg border border-[#ff5a5f]/20">
          <p className="text-sm text-[#1a1e3f]">
            <strong>Tip:</strong> View AI insights on the Dashboard or click any trend to see detailed analysis.
          </p>
        </div>
      </div>
    )
  },
  {
    title: "Managing Sources",
    content: (
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-[#1a1e3f]">Organize Your Data Sources</h3>
        <p className="text-gray-600">
          The Sources page lets you configure and manage all your data collection sources.
        </p>
        <div className="space-y-3">
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">11 Source Types</h4>
            <p className="text-sm text-gray-600">Google Keywords, Reddit, Social Media, News, YouTube, Manual Entry, and more</p>
          </div>
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Advanced Filtering</h4>
            <p className="text-sm text-gray-600">Search, filter by type/tag, sort, and paginate through your sources</p>
          </div>
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Bulk Operations</h4>
            <p className="text-sm text-gray-600">Activate, deactivate, or delete multiple sources at once</p>
          </div>
        </div>
      </div>
    )
  },
  {
    title: "Collaboration Boards",
    content: (
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-[#1a1e3f]">Work Together on Trends</h3>
        <p className="text-gray-600">
          Create trend boards to organize related trends and collaborate with your team in real-time.
        </p>
        <div className="space-y-3">
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Create Boards</h4>
            <p className="text-sm text-gray-600">Make public or private boards to organize trends by topic, project, or team</p>
          </div>
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Real-Time Updates</h4>
            <p className="text-sm text-gray-600">See live presence indicators and instant notifications when team members make changes</p>
          </div>
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Comments & Likes</h4>
            <p className="text-sm text-gray-600">Discuss trends with your team using comments and show support with likes</p>
          </div>
        </div>
      </div>
    )
  },
  {
    title: "Settings & Usage",
    content: (
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-[#1a1e3f]">Manage Your Account</h3>
        <p className="text-gray-600">
          Use the Settings page to configure your profile, API keys, notifications, and monitor your usage.
        </p>
        <div className="space-y-3">
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">API & Data Tab</h4>
            <p className="text-sm text-gray-600">Add/manage API keys, view monthly usage stats (searches & AI analyses), and track recent activity</p>
          </div>
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Usage Tracking</h4>
            <p className="text-sm text-gray-600">See visual progress bars for your FREE tier limits and monthly reset dates</p>
          </div>
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Notifications & Privacy</h4>
            <p className="text-sm text-gray-600">Configure email alerts and manage your data preferences</p>
          </div>
        </div>
        <div className="p-3 bg-[#fff5f5] rounded-lg border border-[#ff5a5f]/20">
          <p className="text-sm text-[#1a1e3f]">
            <strong>Ready to start!</strong> You're all set to track trends, analyze data, and get AI insights with TrndX.
          </p>
        </div>
      </div>
    )
  }
];

export function HelpDialog() {
  const [currentPage, setCurrentPage] = useState(0);

  const nextPage = () => {
    if (currentPage < helpPages.length - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover:bg-accent h-9 rounded-md px-3 hover:text-foreground pl-[12px] pr-[12px] ml-[40px] mr-[40px] text-[#ff1af7]"
        >
          <HelpCircle className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-[#1a1e3f]">
            {helpPages[currentPage].title}
          </DialogTitle>
        </DialogHeader>
        
        <div className="py-4">
          {helpPages[currentPage].content}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <div className="flex space-x-1">
            {helpPages.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full ${
                  index === currentPage ? 'bg-[#ff5a5f]' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
          
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={prevPage}
              disabled={currentPage === 0}
              className="border-[#d1f4e0] text-[#1a1e3f] hover:bg-[#f6fffb]"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>
            <Button
              onClick={nextPage}
              disabled={currentPage === helpPages.length - 1}
              size="sm"
              className="bg-[#ff5a5f] hover:bg-[#ff5a5f]/90 text-white"
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}