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
      <h2 className="text-2xl font-semibold mb-4 font-headline">Progress Analytics</h2>
      <div className="grid gap-6 md:grid-cols-1">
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
                    borderRadius: 'var(--radius)',
                  }}
                />
                <Legend />
                <Bar dataKey="total" fill="hsl(var(--chart-2))" name="Total Tasks" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completed" fill="hsl(var(--chart-1))" name="Completed Tasks" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
