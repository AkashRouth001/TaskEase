'use server';

import { suggestTaskCategory } from '@/ai/flows/suggest-task-category';
import { generateWeeklyInsights } from '@/ai/flows/generate-weekly-insights';
import type { Task, Category } from '@/types';
import { z } from 'zod';
import { categories as mockCategories } from '@/lib/mock-data';

const suggestCategorySchema = z.object({
  description: z.string(),
});

export async function suggestCategoryAction(formData: FormData) {
  try {
    const { description } = suggestCategorySchema.parse({
      description: formData.get('description'),
    });

    if (!description || description.trim().length < 10) {
      return { success: false, category: null, error: 'Description too short.' };
    }
    
    const { category } = await suggestTaskCategory({ description });
    
    return { success: true, category, error: null };
  } catch (error) {
    console.error('Error suggesting category:', error);
    return { success: false, category: null, error: 'Failed to suggest category.' };
  }
}


// Define a schema for a single task to be passed in the input for insights
const TaskInsightSchema = z.object({
  title: z.string(),
  completed: z.boolean(),
  dueDate: z.string().optional(),
  priority: z.enum(['Low', 'Medium', 'High']),
  category: z.string(),
});

const GenerateWeeklyInsightsInputSchema = z.object({
  tasks: z.array(TaskInsightSchema).describe('A list of the user\'s tasks from the past week.'),
});
export type GenerateWeeklyInsightsInput = z.infer<typeof GenerateWeeklyInsightsInputSchema>;

const GenerateWeeklyInsightsOutputSchema = z.object({
  insights: z
    .array(z.string())
    .length(3)
    .describe('A list of exactly three short, actionable productivity insights.'),
});
export type GenerateWeeklyInsightsOutput = z.infer<typeof GenerateWeeklyInsightsOutputSchema>;


export async function generateInsightsAction(tasks: Task[]) {
  try {
    if (tasks.length === 0) {
      return { success: false, insights: null, error: 'Not enough data for insights.' };
    }
    
    // Map categoryId to category name for the AI
    const tasksWithCategoryNames = tasks.map(task => {
      const category = mockCategories.find(c => c.id === task.categoryId);
      return {
        title: task.title,
        completed: task.completed,
        dueDate: task.dueDate?.toISOString(),
        priority: task.priority,
        category: category ? category.name : 'Uncategorized',
      };
    });

    const result = await generateWeeklyInsights({ tasks: tasksWithCategoryNames });
    return { success: true, insights: result.insights, error: null };
  } catch (error) {
    console.error('Error generating insights:', error);
    return { success: false, insights: null, error: 'Failed to generate insights.' };
  }
}
