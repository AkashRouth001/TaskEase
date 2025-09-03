import { format, isPast, isToday } from 'date-fns';
import {
  Calendar as CalendarIcon,
  ChevronUp,
  ChevronsUp,
  Circle,
  Edit,
  MoreVertical,
  Trash2,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import type { Category, Task } from '@/types';

interface TaskItemProps {
  task: Task;
  category?: Category;
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onEditTask: () => void;
}

const priorityIcons = {
  Low: <Circle className="h-4 w-4" />,
  Medium: <ChevronUp className="h-4 w-4" />,
  High: <ChevronsUp className="h-4 w-4" />,
};

const priorityColors = {
  Low: 'text-gray-500',
  Medium: 'text-yellow-500',
  High: 'text-red-500',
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
    const dateText = isToday(date)
      ? 'Today'
      : format(date, 'MMM d');
    const dateColor = isPast(date) && !task.completed && !isToday(date) ? 'text-destructive' : 'text-muted-foreground';
    return (
      <div className={cn('flex items-center text-sm', dateColor)}>
        <CalendarIcon className="mr-1.5 h-4 w-4" />
        {dateText}
      </div>
    );
  };

  return (
    <Card className={cn('transition-all', task.completed && 'opacity-60')}>
      <CardContent className="p-4 flex items-center gap-4">
        <Checkbox
          id={`task-${task.id}`}
          checked={task.completed}
          onCheckedChange={handleToggleCompletion}
          aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
        />
        <div className="flex-1 grid gap-1">
          <label
            htmlFor={`task-${task.id}`}
            className={cn('font-medium cursor-pointer', task.completed && 'line-through text-muted-foreground')}
          >
            {task.title}
          </label>
          {task.description && <p className="text-sm text-muted-foreground">{task.description}</p>}
          <div className="flex items-center gap-4 mt-1">
            <DateDisplay />
            {category && (
              <Badge variant="outline" className="py-1">
                <category.icon className="mr-1.5 h-3 w-3" />
                {category.name}
              </Badge>
            )}
          </div>
        </div>

        <div className={cn('flex items-center gap-2', priorityColors[task.priority])}>
            {priorityIcons[task.priority]}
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
      </CardContent>
    </Card>
  );
}
