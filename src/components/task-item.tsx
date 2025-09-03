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
  Low: 'bg-gray-300 dark:bg-gray-600',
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
    const dateColor = isPast(date) && !task.completed && !isToday(date) ? 'text-destructive' : 'text-muted';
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
        'group bg-card rounded-lg p-4 shadow-[0_4px_12px_rgba(0,0,0,0.04)] border border-transparent transition-all duration-200 ease-[cubic-bezier(.22,.9,.35,1)] hover:-translate-y-1 hover:shadow-lg hover:shadow-[hsl(var(--primary)/0.1)]',
        task.completed && 'opacity-60 scale-[0.99]'
      )}
    >
      <div className="flex items-start gap-4">
        <div className="flex-1 grid gap-1">
          <label
            htmlFor={`task-${task.id}`}
            className={cn(
              'font-semibold text-base text-foreground cursor-pointer',
              task.completed && 'line-through text-muted'
            )}
          >
            {task.title}
          </label>
          {task.description && <p className="text-sm text-muted">{task.description}</p>}
          <div className="flex items-center gap-4 mt-2">
            <DateDisplay />
            {category && (
              <div className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs bg-secondary">
                <category.icon className="h-3 w-3" />
                {category.name}
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="flex-shrink-0 relative">
            <input
              type="checkbox"
              id={`task-${task.id}`}
              checked={task.completed}
              onChange={handleToggleCompletion}
              className="peer appearance-none h-6 w-6 rounded-full border-2 border-muted/20 checked:bg-gradient-to-r checked:from-[hsl(var(--primary))] checked:to-[hsl(246,100%,65%)] checked:border-transparent cursor-pointer transition-all"
              aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
            />
            <Check className="h-3.5 w-3.5 text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 peer-checked:opacity-100 transition-opacity" />
          </div>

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
      <div className="flex items-center justify-start mt-4 pt-4 border-t">
        <div className={cn("w-2.5 h-2.5 rounded-full", priorityClasses[task.priority])} />
        <span className="ml-2 text-sm font-medium text-muted">{task.priority} Priority</span>
      </div>
    </div>
  );
}
