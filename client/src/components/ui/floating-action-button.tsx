import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, TrendingUp, Database, Users } from 'lucide-react';
import { useLocation } from 'wouter';

interface FloatingActionButtonProps {
  disabled?: boolean;
}

export default function FloatingActionButton({ 
  disabled = false 
}: FloatingActionButtonProps) {
  const [, setLocation] = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const quickActions = [
    {
      label: 'Add New Trend',
      icon: TrendingUp,
      action: () => setLocation('/trends'),
      description: 'Start tracking a new trend'
    },
    {
      label: 'Add Data Source',
      icon: Database,
      action: () => setLocation('/sources'),
      description: 'Configure a new data source'
    },
    {
      label: 'Create Board',
      icon: Users,
      action: () => setLocation('/collaboration'),
      description: 'Start a collaborative trend board'
    }
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            disabled={disabled}
            className="w-14 h-14 rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 hover:from-pink-600 hover:via-purple-600 hover:to-cyan-600 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 border-0"
            size="lg"
          >
            <Plus className="w-6 h-6 text-white" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent 
          align="end" 
          side="top" 
          className="w-64 mb-2 bg-card border shadow-lg"
        >
          {quickActions.map((action, index) => (
            <DropdownMenuItem
              key={index}
              onClick={action.action}
              className="flex items-center space-x-3 p-4 cursor-pointer hover:bg-accent"
            >
              <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                <action.icon className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-foreground">{action.label}</p>
                <p className="text-xs text-muted-foreground">{action.description}</p>
              </div>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
