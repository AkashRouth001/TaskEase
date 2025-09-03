'use client';

import { BrainCircuit } from 'lucide-react';
import React, { useEffect, useState } from 'react';

import { generateInsightsAction } from '@/app/actions';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { Category, Task } from '@/types';

interface WeeklyInsightsProps {
  tasks: Task[];
  categories: Category[];
}

export function WeeklyInsights({ tasks, categories }: WeeklyInsightsProps) {
  const [insights, setInsights] = useState<string[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInsights = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // We only need to pass tasks, as categories are handled on the server
        const result = await generateInsightsAction(tasks);
        if (result.success && result.insights) {
          setInsights(result.insights);
        } else {
          setError(result.error || 'Could not generate insights.');
        }
      } catch (e) {
        setError('An unexpected error occurred.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchInsights();
  }, [tasks]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-4">
        <div className="p-2 bg-primary/10 rounded-full">
          <BrainCircuit className="w-6 h-6 text-primary" />
        </div>
        <div>
          <CardTitle>Weekly Insights</CardTitle>
          <CardDescription>AI-powered tips based on your activity</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-5 w-full" />
          </div>
        ) : error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : (
          <ul className="space-y-3 list-disc list-inside">
            {insights?.map((insight, index) => <li key={index} className="text-sm text-foreground">{insight}</li>)}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
