import type { Category, Task } from '@/types';
import { Book, Briefcase, Home } from 'lucide-react';

export const categories: Category[] = [
  { id: 'personal', name: 'Personal', icon: Home },
  { id: 'work', name: 'Work', icon: Briefcase },
  { id: 'study', name: 'Study', icon: Book },
];

export const tasks: Task[] = [
  {
    id: '1',
    title: 'Finalize Q3 report presentation',
    description: 'Gather all the data from marketing and sales teams, create slides, and practice the presentation.',
    completed: false,
    dueDate: new Date(new Date().setDate(new Date().getDate() + 3)),
    priority: 'High',
    categoryId: 'work',
  },
  {
    id: '2',
    title: 'Schedule dentist appointment',
    description: '',
    completed: true,
    dueDate: new Date(new Date().setDate(new Date().getDate() - 5)),
    priority: 'Medium',
    categoryId: 'personal',
  },
  {
    id: '3',
    title: 'Read chapter 5 of "Atomic Habits"',
    description: 'Focus on the section about habit stacking.',
    completed: true,
    dueDate: new Date(new Date().setDate(new Date().getDate() - 2)),
    priority: 'Low',
    categoryId: 'study',
  },
  {
    id: '4',
    title: 'Pay monthly credit card bill',
    description: 'Due by the end of the week.',
    completed: false,
    dueDate: new Date(new Date().setDate(new Date().getDate() + 5)),
    priority: 'High',
    categoryId: 'personal',
  },
  {
    id: '5',
    title: 'Team brainstorming session for new project',
    description: 'Prepare ideas and topics to discuss.',
    completed: true,
    dueDate: new Date(new Date().setDate(new Date().getDate() - 1)),
    priority: 'Medium',
    categoryId: 'work',
  },
];
