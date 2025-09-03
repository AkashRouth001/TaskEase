'use client';

import { Plus } from 'lucide-react';
import React, { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { useToast } from '@/hooks/use-toast';
import { categories as mockCategories, tasks as mockTasks } from '@/lib/mock-data';
import type { Task } from '@/types';

import { CalendarView } from './calendar-view';
import { Logo } from './logo';
import { MainNav } from './main-nav';
import { TaskForm } from './task-form';
import { TaskList } from './task-list';
import { ThemeToggle } from './theme-toggle';

export function Dashboard() {
  const { toast } = useToast();
  const [tasks, setTasks] = useState<Task[]>(mockTasks);
  const [categories] = useState(mockCategories);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [view, setView] = useState<'list' | 'calendar'>('list');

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
    setTasks(tasks.filter((t) => t.id !== taskId));
    toast({ title: "Task deleted successfully" });
  };
  
  const handleFormSubmit = (task: Task) => {
    if (editingTask) {
      setTasks(tasks.map((t) => (t.id === task.id ? task : t)));
       toast({ title: "Task updated successfully" });
    } else {
      setTasks([task, ...tasks]);
       toast({ title: "Task created successfully" });
    }
    setIsSheetOpen(false);
    setEditingTask(null);
  };

  return (
    <div className="grid min-h-screen w-full lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-card lg:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-[60px] items-center border-b px-6">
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
        <header className="flex h-14 lg:h-[60px] items-center gap-4 border-b bg-card px-6">
          {/* Mobile Nav could go here */}
          <div className="flex-1">
            {/* Can add search or other header items */}
          </div>
          <Button onClick={handleAddTask}>
            <Plus className="mr-2 h-4 w-4" /> Add Task
          </Button>
          <ThemeToggle />
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8">
          {view === 'list' ? (
            <TaskList
              tasks={tasks}
              categories={categories}
              onUpdateTask={handleUpdateTask}
              onDeleteTask={handleDeleteTask}
              onEditTask={handleEditTask}
            />
          ) : (
            <CalendarView tasks={tasks} />
          )}
        </main>
      </div>

      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="sm:max-w-lg w-[90vw] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{editingTask ? 'Edit Task' : 'Create Task'}</SheetTitle>
            <SheetDescription>
              {editingTask
                ? "Update the details of your task."
                : "Fill in the details to add a new task to your list."}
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
    </div>
  );
}
