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
            Your comprehensive trend analysis platform. Let's get you started with tracking and analyzing trends from multiple sources.
          </p>
        </div>
        <div className="bg-[#f6fffb] p-4 rounded-lg border border-[#d1f4e0]">
          <h4 className="font-medium text-[#1a1e3f] mb-2">What you can do:</h4>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• Track trends from Reddit, Google, and manual sources</li>
            <li>• Organize data with tags and categories</li>
            <li>• Collaborate on trend boards with your team</li>
            <li>• Get real-time analytics and insights</li>
          </ul>
        </div>
      </div>
    )
  },
  {
    title: "API Keys & Integration",
    content: (
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-[#1a1e3f]">Connect Your Data Sources</h3>
        <p className="text-gray-600">
          TrndX integrates with multiple platforms to gather comprehensive trend data.
        </p>
        <div className="space-y-3">
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Reddit API</h4>
            <p className="text-sm text-gray-600">Monitor subreddits and track discussion trends</p>
          </div>
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Google Trends</h4>
            <p className="text-sm text-gray-600">Access search volume data and trending topics</p>
          </div>
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Manual Entry</h4>
            <p className="text-sm text-gray-600">Add your own data points and observations</p>
          </div>
        </div>
        <p className="text-sm text-gray-500">
          You can configure API keys in the Settings page to enable full functionality.
        </p>
      </div>
    )
  },
  {
    title: "Keyword Tracking",
    content: (
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-[#1a1e3f]">Track What Matters</h3>
        <p className="text-gray-600">
          Set up keyword tracking to monitor trends across all your connected sources.
        </p>
        <div className="bg-[#f6fffb] p-4 rounded-lg border border-[#d1f4e0]">
          <h4 className="font-medium text-[#1a1e3f] mb-2">Best Practices:</h4>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• Use specific, relevant keywords for your industry</li>
            <li>• Include both broad and niche terms</li>
            <li>• Track competitor names and products</li>
            <li>• Monitor seasonal and trending hashtags</li>
          </ul>
        </div>
        <div className="p-3 bg-[#fff5f5] rounded-lg border border-[#ff5a5f]/20">
          <p className="text-sm text-[#1a1e3f]">
            <strong>Tip:</strong> Start with 5-10 keywords and expand based on your findings.
          </p>
        </div>
      </div>
    )
  },
  {
    title: "Sources Management",
    content: (
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-[#1a1e3f]">Manage Your Data Sources</h3>
        <p className="text-gray-600">
          Organize and configure where your trend data comes from.
        </p>
        <div className="space-y-3">
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Source Types Available:</h4>
            <div className="grid grid-cols-2 gap-2 mt-2 text-sm text-gray-600">
              <div>• Google Keywords</div>
              <div>• Reddit Communities</div>
              <div>• Social Media</div>
              <div>• News Websites</div>
              <div>• YouTube Channels</div>
              <div>• Manual Entry</div>
            </div>
          </div>
        </div>
        <p className="text-sm text-gray-500">
          Visit the Sources page to add, edit, and organize your data sources with tags and filters.
        </p>
      </div>
    )
  },
  {
    title: "Collaboration Features",
    content: (
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-[#1a1e3f]">Work Together</h3>
        <p className="text-gray-600">
          Create trend boards and collaborate with your team on trend analysis.
        </p>
        <div className="space-y-3">
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Trend Boards</h4>
            <p className="text-sm text-gray-600">Create collections of related trends for focused analysis</p>
          </div>
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Team Sharing</h4>
            <p className="text-sm text-gray-600">Invite collaborators and share insights with your team</p>
          </div>
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Comments & Likes</h4>
            <p className="text-sm text-gray-600">Engage with trend boards through comments and reactions</p>
          </div>
        </div>
      </div>
    )
  },
  {
    title: "Personalization",
    content: (
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-[#1a1e3f]">Make It Yours</h3>
        <p className="text-gray-600">
          Customize TrndX to match your workflow and preferences.
        </p>
        <div className="space-y-3">
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Dashboard Customization</h4>
            <p className="text-sm text-gray-600">Arrange widgets and charts to focus on what matters most</p>
          </div>
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Tag System</h4>
            <p className="text-sm text-gray-600">Create custom tags to organize trends and sources</p>
          </div>
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Notifications</h4>
            <p className="text-sm text-gray-600">Set up alerts for important trend changes</p>
          </div>
        </div>
      </div>
    )
  },
  {
    title: "Usage & Monitoring",
    content: (
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-[#1a1e3f]">Track Your Progress</h3>
        <p className="text-gray-600">
          Monitor your trend analysis activity and optimize your workflow.
        </p>
        <div className="space-y-3">
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Analytics Dashboard</h4>
            <p className="text-sm text-gray-600">View detailed analytics about your trends and data sources</p>
          </div>
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Activity Tracking</h4>
            <p className="text-sm text-gray-600">See your recent actions and system updates</p>
          </div>
          <div className="p-3 bg-[#f6fffb] rounded-lg border border-[#d1f4e0]">
            <h4 className="font-medium text-[#1a1e3f]">Performance Insights</h4>
            <p className="text-sm text-gray-600">Understand which trends and sources are most valuable</p>
          </div>
        </div>
        <div className="p-3 bg-[#fff5f5] rounded-lg border border-[#ff5a5f]/20">
          <p className="text-sm text-[#1a1e3f]">
            <strong>Ready to start!</strong> You're all set to begin tracking and analyzing trends with TrndX.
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