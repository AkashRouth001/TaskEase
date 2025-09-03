import type { Category, Task } from '@/types';
import { Book, Briefcase, Home } from 'lucide-react';

export const categories: Category[] = [
  { id: 'personal', name: 'Personal', icon: Home },
  { id: 'work', name: 'Work', icon: Briefcase },
  { id: 'study', name: 'Study', icon: Book },
];

export const tasks: Task[] = [];
