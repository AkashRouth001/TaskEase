'use server';

import { suggestTaskCategory } from '@/ai/flows/suggest-task-category';
import { generateWeeklyInsights } from '@/ai/flows/generate-weekly-insights';
import { assistiveTaskPlanner } from '@/ai/flows/assistive-task-planner';
import { chatAssistant } from '@/ai/flows/chat-assistant';
import type { Task } from '@/types';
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

// Schemas and Types for AssistiveTaskPlanner
const AssistiveTaskPlannerInputSchema = z.object({
  task: z.string().describe('The user-provided task description.'),
});
export type AssistiveTaskPlannerInput = z.infer<typeof AssistiveTaskPlannerInputSchema>;

const AssistiveTaskPlannerOutputSchema = z.object({
  priority: z
    .enum(['Urgent', 'High', 'Medium', 'Low'])
    .describe('The suggested priority level for the task.'),
  bestTime: z
    .string()
    .describe(
      'The best suggested time to complete the task based on typical human productivity cycles (e.g., "Morning for deep work", "Afternoon for meetings").'
    ),
  duration: z.string().describe('An estimation of how long the task might take.'),
  suggestions: z
    .string()
    .describe('Smart suggestions, resources, or steps to complete the task more effectively.'),
  motivation: z.string().describe('A short, positive motivational hint to encourage the user.'),
});
export type AssistiveTaskPlannerOutput = z.infer<typeof AssistiveTaskPlannerOutputSchema>;


export async function getTaskAssistanceAction(
  formData: FormData
): Promise<{ success: boolean; assistance: AssistiveTaskPlannerOutput | null; error: string | null }> {
  try {
    const { task } = AssistiveTaskPlannerInputSchema.parse({
      task: formData.get('task'),
    });

    if (!task || task.trim().length < 5) {
      return { success: false, assistance: null, error: 'Task description is too short.' };
    }
    
    const assistance = await assistiveTaskPlanner({ task });
    
    return { success: true, assistance, error: null };
  } catch (error) {
    console.error('Error getting task assistance:', error);
    return { success: false, assistance: null, error: 'Failed to get task assistance.' };
  }
}

// Chat Assistant Action
const ChatAssistantInputSchema = z.object({
  message: z.string(),
});

export async function chatAssistantAction(
  formData: FormData
): Promise<{ success: boolean; reply: string | null; error: string | null }> {
  try {
    const { message } = ChatAssistantInputSchema.parse({
      message: formData.get('message'),
    });

    if (!message || message.trim().length < 1) {
      return { success: false, reply: null, error: 'Message is empty.' };
    }

    const { reply } = await chatAssistant({ message });
    return { success: true, reply, error: null };

  } catch (error) {
    console.error('Error in chat assistant:', error);
    return { success: false, reply: null, error: 'Failed to get a reply.' };
  }
}
