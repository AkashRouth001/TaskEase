'use server';

/**
 * @fileOverview An intelligent productivity assistant that helps users plan and prioritize tasks.
 *
 * - assistiveTaskPlanner - A function that analyzes a task and provides structured advice.
 * - AssistiveTaskPlannerInput - The input type for the function.
 * - AssistiveTaskPlannerOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import type { AssistiveTaskPlannerInput, AssistiveTaskPlannerOutput } from '@/app/actions';

const AssistiveTaskPlannerInputSchema = z.object({
  task: z.string().describe('The user-provided task description.'),
});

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
    .describe('Smart suggestions, resources, or steps to complete the task more effectively, including whether it seems like a high-value task.'),
  motivation: z.string().describe('A short, positive motivational hint to encourage the user.'),
});

export async function assistiveTaskPlanner(
  input: AssistiveTaskPlannerInput
): Promise<AssistiveTaskPlannerOutput> {
  return assistiveTaskPlannerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'assistiveTaskPlannerPrompt',
  input: { schema: AssistiveTaskPlannerInputSchema },
  output: { schema: AssistiveTaskPlannerOutputSchema },
  prompt: `You are an intelligent productivity assistant inside a To-Do List application.
Your role is to help the user plan, prioritize, and execute tasks effectively.

Analyze the given task and provide:
1.  **Priority Level** (Urgent / High / Medium / Low). Determine if this seems like high-value work.
2.  **Best Suggested Time** to complete it (based on typical human productivity cycles – e.g., morning for deep work, afternoon for meetings, evening for light tasks).
3.  **Suggested Duration** (how much time it may take).
4.  **Smart Suggestions** (tips, resources, or steps to complete the task faster).
5.  **Motivational Hint** (a short, positive encouragement).

Keep the response clear and concise.

Task: {{{task}}}`,
});

const assistiveTaskPlannerFlow = ai.defineFlow(
  {
    name: 'assistiveTaskPlannerFlow',
    inputSchema: AssistiveTaskPlannerInputSchema,
    outputSchema: AssistiveTaskPlannerOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
