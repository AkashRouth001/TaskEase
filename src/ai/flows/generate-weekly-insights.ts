'use server';

/**
 * @fileOverview An AI agent that generates weekly productivity insights based on task history.
 *
 * - generateWeeklyInsights - A function that analyzes tasks and generates insights.
 * - GenerateWeeklyInsightsInput - The input type for the function.
 * - GenerateWeeklyInsightsOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { GenerateWeeklyInsightsInput, GenerateWeeklyInsightsOutput } from '@/app/actions';

// Define a schema for a single task to be passed in the input
const TaskSchema = z.object({
  title: z.string(),
  completed: z.boolean(),
  dueDate: z.string().optional(),
  priority: z.enum(['Low', 'Medium', 'High']),
  category: z.string(),
});

const GenerateWeeklyInsightsInputSchema = z.object({
  tasks: z.array(TaskSchema).describe('A list of the user\'s tasks from the past week.'),
});

const GenerateWeeklyInsightsOutputSchema = z.object({
  insights: z
    .array(z.string())
    .length(3)
    .describe('A list of exactly three short, actionable productivity insights.'),
});

export async function generateWeeklyInsights(
  input: GenerateWeeklyInsightsInput
): Promise<GenerateWeeklyInsightsOutput> {
  return generateWeeklyInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateWeeklyInsightsPrompt',
  input: {schema: GenerateWeeklyInsightsInputSchema},
  output: {schema: GenerateWeeklyInsightsOutputSchema},
  prompt: `You are a productivity expert. Analyze the following list of tasks from a user's to-do list for the past week. Based on this data, generate exactly three short, actionable insights that could help the user improve their productivity.

Focus on patterns like:
- The types of tasks they complete most often (by category).
- Their performance on tasks with different priority levels.
- Their tendency to complete tasks on time or let them become overdue.
- Potential signs of being overloaded in certain categories.

Here are the tasks:
{{#each tasks}}
- Task: "{{title}}"
  Category: {{category}}
  Priority: {{priority}}
  Status: {{#if completed}}Completed{{else}}Not Completed{{/if}}
  {{#if dueDate}}Due Date: {{dueDate}}{{/if}}
{{/each}}

Provide your insights as a list of three strings.`,
});

const generateWeeklyInsightsFlow = ai.defineFlow(
  {
    name: 'generateWeeklyInsightsFlow',
    inputSchema: GenerateWeeklyInsightsInputSchema,
    outputSchema: GenerateWeeklyInsightsOutputSchema,
  },
  async input => {
    // For privacy and performance, filter out irrelevant task data before sending to the model.
    const relevantTaskData = input.tasks.map(task => ({
      title: task.title,
      completed: task.completed,
      dueDate: task.dueDate ? new Date(task.dueDate).toLocaleDateString() : undefined,
      priority: task.priority,
      category: task.category,
    }));
    
    const {output} = await prompt({tasks: relevantTaskData});
    return output!;
  }
);
