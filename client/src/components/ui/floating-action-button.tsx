import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

interface FloatingActionButtonProps {
  onClick?: () => void;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export default function FloatingActionButton({ 
  onClick, 
  icon = <Plus className="w-6 h-6" />,
  disabled = false 
}: FloatingActionButtonProps) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      className="fab hover:scale-110 transition-all duration-300 shadow-lg"
      size="lg"
    >
      {icon}
    </Button>
  );
}
