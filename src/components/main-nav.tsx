import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar, LayoutGrid } from 'lucide-react';

interface MainNavProps {
  view: 'list' | 'calendar';
  setView: (view: 'list' | 'calendar') => void;
}

export function MainNav({ view, setView }: MainNavProps) {
  return (
    <nav className="flex flex-col gap-2">
      <Button
        variant={view === 'list' ? 'secondary' : 'ghost'}
        className="justify-start"
        onClick={() => setView('list')}
      >
        <LayoutGrid className="mr-2 h-4 w-4" />
        All Tasks
      </Button>
      <Button
        variant={view === 'calendar' ? 'secondary' : 'ghost'}
        className="justify-start"
        onClick={() => setView('calendar')}
      >
        <Calendar className="mr-2 h-4 w-4" />
        Calendar
      </Button>
    </nav>
  );
}
