'use server';

import { suggestTaskCategory } from '@/ai/flows/suggest-task-category';
import { z } from 'zod';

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
