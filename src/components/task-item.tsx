import { format, isPast, isToday } from 'date-fns';
import {
  Calendar as CalendarIcon,
  Check,
  Edit,
  MoreVertical,
  Trash2,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Category, Task } from '@/types';

interface TaskItemProps {
  task: Task;
  category?: Category;
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onEditTask: () => void;
}

const priorityClasses = {
  Low: 'bg-gray-400',
  Medium: 'bg-yellow-500',
  High: 'bg-destructive',
};

export function TaskItem({
  task,
  category,
  onUpdateTask,
  onDeleteTask,
  onEditTask,
}: TaskItemProps) {
  const handleToggleCompletion = () => {
    onUpdateTask({ ...task, completed: !task.completed });
  };

  const DateDisplay = () => {
    if (!task.dueDate) return null;
    const date = new Date(task.dueDate);
    const dateText = isToday(date) ? 'Today' : format(date, 'MMM d');
    const dateColor = isPast(date) && !task.completed && !isToday(date) ? 'text-destructive' : 'text-muted-foreground';
    return (
      <div className={cn('flex items-center text-sm', dateColor)}>
        <CalendarIcon className="mr-1.5 h-4 w-4" />
        {dateText}
      </div>
    );
  };

  return (
    <div
      className={cn(
        'group bg-card rounded-lg p-4 shadow-sm border border-transparent transition-all duration-200 ease-in-out hover:-translate-y-1 hover:shadow-lg hover:shadow-[hsl(var(--primary)/0.1)]',
        task.completed && 'opacity-60'
      )}
    >
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 pt-1">
            <input
              type="checkbox"
              id={`task-${task.id}`}
              checked={task.completed}
              onChange={handleToggleCompletion}
              className="peer appearance-none h-6 w-6 rounded-full border-2 border-muted/20 checked:bg-gradient-to-br checked:from-primary checked:to-secondary checked:border-transparent cursor-pointer transition-all"
              aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
            />
            <Check className="h-3.5 w-3.5 text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 peer-checked:opacity-100 transition-opacity" style={{ top: '23px', left: '23px' }}/>
        </div>

        <div className="flex-1 grid gap-1">
          <label
            htmlFor={`task-${task.id}`}
            className={cn(
              'font-semibold text-base text-foreground cursor-pointer truncate',
              task.completed && 'line-through text-muted-foreground'
            )}
          >
            {task.title}
          </label>
          {task.description && <p className="text-sm text-muted-foreground line-clamp-1">{task.description}</p>}
          <div className="flex items-center gap-4 mt-2">
            <DateDisplay />
            {category && (
              <div className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs bg-background">
                <category.icon className="h-3 w-3" />
                {category.name}
              </div>
            )}
             <div className="flex items-center gap-2">
                <div className={cn("w-2 h-2 rounded-full", priorityClasses[task.priority])} />
                <span className="text-sm font-medium text-muted-foreground">{task.priority}</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                <MoreVertical className="h-4 w-4" />
                <span className="sr-only">More options</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEditTask}>
                <Edit className="mr-2 h-4 w-4" />
                <span>Edit</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDeleteTask(task.id)} className="text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                <span>Delete</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
