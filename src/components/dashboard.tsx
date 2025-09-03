'use client';

import { Plus } from 'lucide-react';
import React, { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { categories as mockCategories, tasks as mockTasks } from '@/lib/mock-data';
import type { Task } from '@/types';
import { isToday, isFuture } from 'date-fns';

import { CalendarView } from './calendar-view';
import { Logo } from './logo';
import { MainNav } from './main-nav';
import { TaskForm } from './task-form';
import { TaskList } from './task-list';
import { ThemeToggle } from './theme-toggle';
import { ProgressAnalytics } from './progress-analytics';
import { AiChatAssistant } from './ai-chat-assistant';

type Filter = 'all' | 'today' | 'upcoming' | 'completed';

export function Dashboard() {
  const { toast } = useToast();
  const [tasks, setTasks] = useLocalStorage<Task[]>('tasks', mockTasks);
  const [categories] = useState(mockCategories);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [view, setView] = useState<'list' | 'calendar'>('list');
  const [filter, setFilter] = useState<Filter>('all');

  const handleAddTask = () => {
    setEditingTask(null);
    setIsSheetOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsSheetOpen(true);
  };

  const handleUpdateTask = (task: Task) => {
    setTasks(tasks.map((t) => (t.id === task.id ? task : t)));
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(tasks.filter((t) => (t.id !== taskId)));
    toast({ title: 'Task deleted successfully' });
  };

  const handleFormSubmit = (task: Task) => {
    if (editingTask) {
      setTasks(tasks.map((t) => (t.id === task.id ? task : t)));
      toast({ title: 'Task updated successfully' });
    } else {
      setTasks([task, ...tasks]);
      toast({ title: 'Task created successfully' });
    }
    setIsSheetOpen(false);
    setEditingTask(null);
  };
  
  const filteredTasks = useMemo(() => {
    // Ensure tasks is an array before filtering
    const tasksToFilter = Array.isArray(tasks) ? tasks : [];
    switch (filter) {
      case 'today':
        return tasksToFilter.filter(task => task.dueDate && isToday(new Date(task.dueDate)));
      case 'upcoming':
        return tasksToFilter.filter(task => task.dueDate && isFuture(new Date(task.dueDate)) && !isToday(new Date(task.dueDate)));
      case 'completed':
        return tasksToFilter.filter(task => task.completed);
      case 'all':
      default:
        return tasksToFilter;
    }
  }, [tasks, filter]);


  return (
    <div className="grid min-h-screen w-full lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-card lg:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-[64px] items-center border-b px-6">
            <Logo />
          </div>
          <div className="flex-1 overflow-auto py-2">
            <nav className="grid items-start px-4 text-sm font-medium">
              <MainNav view={view} setView={setView} />
            </nav>
          </div>
        </div>
      </div>
      <div className="flex flex-col">
        <header className="flex h-[64px] items-center gap-4 border-b bg-background/80 px-6 backdrop-blur-sm sticky top-0 z-10">
          {/* Mobile Nav could go here */}
          <div className="flex-1">
            {/* Can add search or other header items */}
          </div>
          <Button onClick={handleAddTask} className="btn-gradient rounded-full">
            <Plus className="mr-2 h-4 w-4" /> Add Task
          </Button>
          <ThemeToggle />
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8 space-y-8">
          <ProgressAnalytics tasks={tasks} categories={categories} />
          {view === 'list' ? (
            <div>
              <div className="tabs-wrapper">
                <Tabs value={filter} onValueChange={(value) => setFilter(value as Filter)}>
                  <TabsList className="tabs">
                    <TabsTrigger value="all" className="tab">All Tasks</TabsTrigger>
                    <TabsTrigger value="today" className="tab">Today</TabsTrigger>
                    <TabsTrigger value="upcoming" className="tab">Upcoming</TabsTrigger>
                    <TabsTrigger value="completed" className="tab">Completed</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
              <div className="mt-6">
                <TaskList
                  tasks={filteredTasks}
                  categories={categories}
                  onUpdateTask={handleUpdateTask}
                  onDeleteTask={handleDeleteTask}
                  onEditTask={handleEditTask}
                />
              </div>
            </div>
          ) : (
            <div>
              <CalendarView tasks={tasks} />
            </div>
          )}
        </main>
      </div>

      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="sm:max-w-lg w-[90vw] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{editingTask ? 'Edit Task' : 'Create Task'}</SheetTitle>
            <SheetDescription>
              {editingTask
                ? 'Update the details of your task.'
                : 'Fill in the details to add a new task to your list.'}
            </SheetDescription>
          </SheetHeader>
          <div className="mt-8">
            <TaskForm
              task={editingTask}
              categories={categories}
              onSubmit={handleFormSubmit}
              onCancel={() => setIsSheetOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>
      <AiChatAssistant />
    </div>
  );
}
