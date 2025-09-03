import type { Task, Category } from '@/types';
import { TaskItem } from './task-item';

interface TaskListProps {
  tasks: Task[];
  categories: Category[];
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onEditTask: (task: Task) => void;
}

export function TaskList({
  tasks,
  categories,
  onUpdateTask,
  onDeleteTask,
  onEditTask,
}: TaskListProps) {
  const incompleteTasks = tasks.filter((task) => !task.completed);
  const completedTasks = tasks.filter((task) => task.completed);

  if (tasks.length === 0) {
    return <p className="text-muted-foreground text-sm">No tasks in this view.</p>
  }

  return (
    <div className="space-y-8">
      {incompleteTasks.length > 0 && (
        <div>
          <h2 className="font-headline text-xl font-semibold text-foreground mb-4">To-Do</h2>
          <div className="space-y-4">
            {incompleteTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                category={categories.find((c) => c.id === task.categoryId)}
                onUpdateTask={onUpdateTask}
                onDeleteTask={onDeleteTask}
                onEditTask={() => onEditTask(task)}
              />
            ))}
          </div>
        </div>
      )}
      
      {completedTasks.length > 0 && (
        <div>
          <h2 className="font-headline text-xl font-semibold text-foreground mb-4">Completed</h2>
          <div className="space-y-4">
            {completedTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                category={categories.find((c) => c.id === task.categoryId)}
                onUpdateTask={onUpdateTask}
                onDeleteTask={onDeleteTask}
                onEditTask={() => onEditTask(task)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
