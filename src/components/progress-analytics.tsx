'use client';

import * as React from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { Category, Task } from '@/types';

interface ProgressAnalyticsProps {
  tasks: Task[];
  categories: Category[];
}

export function ProgressAnalytics({ tasks, categories }: ProgressAnalyticsProps) {
  const chartData = React.useMemo(() => {
    return categories.map((category) => {
      const categoryTasks = tasks.filter((task) => task.categoryId === category.id);
      const completedTasks = categoryTasks.filter((task) => task.completed).length;
      const totalTasks = categoryTasks.length;
      return {
        name: category.name,
        completed: completedTasks,
        total: totalTasks,
      };
    });
  }, [tasks, categories]);

  return (
    <section>
      <h2 className="text-2xl font-semibold mb-4">Progress Analytics</h2>
      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Task Completion by Category</CardTitle>
            <CardDescription>
              A summary of your completed vs. total tasks in each category.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    borderColor: 'hsl(var(--border))',
                  }}
                />
                <Legend />
                <Bar dataKey="total" fill="hsl(var(--secondary))" name="Total Tasks" />
                <Bar dataKey="completed" fill="hsl(var(--primary))" name="Completed Tasks" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        {/* Placeholder for other charts */}
        <Card className="flex flex-col items-center justify-center bg-muted/50">
           <CardHeader>
            <CardTitle className="text-muted-foreground">Skill Proficiency</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Radar chart coming soon</p>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
