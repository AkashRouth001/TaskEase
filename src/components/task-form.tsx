'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, Wand2, Sparkles, AlertCircle } from 'lucide-react';
import * as React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { getTaskAssistanceAction, suggestCategoryAction } from '@/app/actions';
import type { AssistiveTaskPlannerOutput } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useDebounce } from '@/hooks/use-debounce';
import { cn } from '@/lib/utils';
import type { Category, Priority, Task } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

const taskFormSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  dueDate: z.date().optional(),
  priority: z.enum(['Low', 'Medium', 'High']),
  categoryId: z.string().min(1, 'Category is required'),
});

type TaskFormValues = z.infer<typeof taskFormSchema>;

interface TaskFormProps {
  task?: Task | null;
  categories: Category[];
  onSubmit: (data: Task) => void;
  onCancel: () => void;
}

export function TaskForm({ task, categories, onSubmit, onCancel }: TaskFormProps) {
  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: task?.title || '',
      description: task?.description || '',
      dueDate: task?.dueDate ? new Date(task.dueDate) : undefined,
      priority: task?.priority || 'Medium',
      categoryId: task?.categoryId || '',
    },
  });

  const [suggestion, setSuggestion] = React.useState<string | null>(null);
  const [isSuggesting, setIsSuggesting] = React.useState(false);
  
  const descriptionValue = form.watch('description');
  const debouncedDescription = useDebounce(descriptionValue, 1000);

  // AI Assistant State
  const [assistance, setAssistance] = React.useState<AssistiveTaskPlannerOutput | null>(null);
  const [isAssisting, setIsAssisting] = React.useState(false);
  const [assistanceError, setAssistanceError] = React.useState<string | null>(null);

  const taskTitle = form.watch('title');
  const debouncedTaskTitle = useDebounce(taskTitle, 1000);

  const handleGetAssistance = React.useCallback(async () => {
    const taskContent = form.getValues('description') || form.getValues('title');
    if (taskContent.trim().length < 10) {
      setAssistance(null);
      return;
    }

    setIsAssisting(true);
    setAssistance(null);
    setAssistanceError(null);

    try {
      const formData = new FormData();
      formData.append('task', taskContent);
      const result = await getTaskAssistanceAction(formData);
      if (result.success && result.assistance) {
        setAssistance(result.assistance);
      } else {
        setAssistanceError(result.error || 'Failed to get assistance.');
      }
    } catch (error) {
      setAssistanceError('An unexpected error occurred.');
    } finally {
      setIsAssisting(false);
    }
  }, [form]);


  React.useEffect(() => {
    handleGetAssistance();
  }, [debouncedTaskTitle, debouncedDescription, handleGetAssistance]);


  React.useEffect(() => {
    async function getSuggestion() {
      if (debouncedDescription && debouncedDescription.length > 10) {
        setIsSuggesting(true);
        const formData = new FormData();
        formData.append('description', debouncedDescription);
        const result = await suggestCategoryAction(formData);
        if (result.success && result.category) {
          const matchedCategory = categories.find(c => c.name.toLowerCase() === result.category!.toLowerCase());
          if (matchedCategory) {
            setSuggestion(matchedCategory.id);
          }
        }
        setIsSuggesting(false);
      } else {
        setSuggestion(null);
      }
    }
    getSuggestion();
  }, [debouncedDescription, categories]);

  const handleFormSubmit = (data: TaskFormValues) => {
    const submittedTask = {
      id: task?.id || new Date().toISOString(),
      completed: task?.completed || false,
      ...data,
    };
    onSubmit(submittedTask);
  };
  
  const useSuggestion = () => {
    if (suggestion) {
      form.setValue('categoryId', suggestion);
      setSuggestion(null);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Finish project report" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Add more details..." className="resize-none" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="space-y-4">
          {isAssisting && <p className="text-sm text-muted-foreground text-center">AI Assistant is analyzing...</p>}

          {assistanceError && (
             <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{assistanceError}</AlertDescription>
            </Alert>
          )}

          {assistance && (
            <Card className="bg-secondary/50">
              <CardHeader className="flex flex-row items-center gap-2 space-y-0 pb-2">
                 <Sparkles className="h-5 w-5 text-primary" />
                <CardTitle className="text-base font-semibold">AI Suggestions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm pt-4">
                <p><strong>Priority:</strong> {assistance.priority}</p>
                <p><strong>Best Time:</strong> {assistance.bestTime}</p>
                <p><strong>Duration:</strong> {assistance.duration}</p>
                <p><strong>Suggestions:</strong> {assistance.suggestions}</p>
                <p><strong>Motivation:</strong> <em className="italic">"{assistance.motivation}"</em></p>
              </CardContent>
            </Card>
          )}
        </div>


        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="dueDate"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Due Date</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={'outline'}
                        className={cn(
                          'w-full pl-3 text-left font-normal',
                          !field.value && 'text-muted-foreground'
                        )}
                      >
                        {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="priority"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Priority</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {(['Low', 'Medium', 'High'] as Priority[]).map((p) => (
                      <SelectItem key={p} value={p}>
                        {p}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="categoryId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <div className="flex items-center gap-2">
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        <div className="flex items-center">
                          <c.icon className="mr-2 h-4 w-4" />
                          {c.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                 {suggestion && suggestion !== field.value && (
                  <Button variant="outline" size="sm" onClick={useSuggestion} type="button">
                    <Wand2 className="mr-2 h-4 w-4" />
                    Use suggestion
                  </Button>
                )}
                {isSuggesting && <p className="text-sm text-muted-foreground">Checking...</p>}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit">{task ? 'Save Changes' : 'Create Task'}</Button>
        </div>
      </form>
    </Form>
  );
}
