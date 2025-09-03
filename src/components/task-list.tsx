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

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-medium text-foreground mb-4">To-Do</h2>
        {incompleteTasks.length > 0 ? (
          <div className="space-y-3">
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
        ) : (
          <p className="text-muted-foreground text-sm">No tasks to do. Great job!</p>
        )}
      </div>
      {completedTasks.length > 0 && (
        <div>
          <h2 className="text-lg font-medium text-foreground mb-4">Completed</h2>
          <div className="space-y-3">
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
