'use server';

/**
 * @fileOverview An AI agent that suggests task categories based on task descriptions.
 *
 * - suggestTaskCategory - A function that suggests a category for a given task description.
 * - SuggestTaskCategoryInput - The input type for the suggestTaskCategory function.
 * - SuggestTaskCategoryOutput - The return type for the suggestTaskCategory function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestTaskCategoryInputSchema = z.object({
  description: z
    .string()
    .describe('The description of the task for which to suggest a category.'),
});
export type SuggestTaskCategoryInput = z.infer<typeof SuggestTaskCategoryInputSchema>;

const SuggestTaskCategoryOutputSchema = z.object({
  category: z
    .string()
    .describe('The suggested category for the task, such as Work, Personal, or Study.'),
});
export type SuggestTaskCategoryOutput = z.infer<typeof SuggestTaskCategoryOutputSchema>;

export async function suggestTaskCategory(input: SuggestTaskCategoryInput): Promise<SuggestTaskCategoryOutput> {
  return suggestTaskCategoryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestTaskCategoryPrompt',
  input: {schema: SuggestTaskCategoryInputSchema},
  output: {schema: SuggestTaskCategoryOutputSchema},
  prompt: `Given the following task description, suggest an appropriate category for the task.  The category should be one of "Work", "Personal", or "Study", unless the description clearly indicates that another category is more appropriate.

Task Description: {{{description}}}`,
});

const suggestTaskCategoryFlow = ai.defineFlow(
  {
    name: 'suggestTaskCategoryFlow',
    inputSchema: SuggestTaskCategoryInputSchema,
    outputSchema: SuggestTaskCategoryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
