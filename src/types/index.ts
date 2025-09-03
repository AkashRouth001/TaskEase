import type { LucideIcon } from 'lucide-react';

export type Priority = 'Low' | 'Medium' | 'High';

export type Category = {
  id: string;
  name: string;
  icon: LucideIcon;
};

export type Task = {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  dueDate?: Date;
  priority: Priority;
  categoryId: string;
};
