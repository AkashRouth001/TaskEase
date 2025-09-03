'use server';

/**
 * @fileOverview A conversational AI assistant for a To-Do application.
 *
 * - chatAssistant - A function that provides conversational responses to user queries.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ChatAssistantInputSchema = z.object({
  message: z.string().describe('The user\'s message or question.'),
});

const ChatAssistantOutputSchema = z.object({
  reply: z.string().describe('The AI\'s helpful and concise reply.'),
});

export async function chatAssistant(
  input: z.infer<typeof ChatAssistantInputSchema>
): Promise<z.infer<typeof ChatAssistantOutputSchema>> {
  return chatAssistantFlow(input);
}

const prompt = ai.definePrompt({
  name: 'chatAssistantPrompt',
  input: { schema: ChatAssistantInputSchema },
  output: { schema: ChatAssistantOutputSchema },
  prompt: `You are a friendly and helpful AI chat assistant inside a to-do list application.
Your goal is to help users figure out what to do.
Keep your responses encouraging, concise, and actionable.
If the user asks for ideas, provide 2-3 specific and simple suggestions.

User's message: {{{message}}}`,
});

const chatAssistantFlow = ai.defineFlow(
  {
    name: 'chatAssistantFlow',
    inputSchema: ChatAssistantInputSchema,
    outputSchema: ChatAssistantOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
