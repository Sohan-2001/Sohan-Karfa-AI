// src/ai/flows/answer-simple-questions.ts
'use server';

/**
 * @fileOverview A flow that allows the AI to answer simple questions.
 *
 * - answerSimpleQuestion - A function that answers a simple question.
 * - AnswerSimpleQuestionInput - The input type for the answerSimpleQuestion function.
 * - AnswerSimpleQuestionOutput - The return type for the answerSimpleQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnswerSimpleQuestionInputSchema = z.object({
  question: z.string().describe('The simple question to answer.'),
});

export type AnswerSimpleQuestionInput = z.infer<typeof AnswerSimpleQuestionInputSchema>;

const AnswerSimpleQuestionOutputSchema = z.object({
  answer: z.string().describe('The answer to the question.'),
});

export type AnswerSimpleQuestionOutput = z.infer<typeof AnswerSimpleQuestionOutputSchema>;

export async function answerSimpleQuestion(input: AnswerSimpleQuestionInput): Promise<AnswerSimpleQuestionOutput> {
  return answerSimpleQuestionFlow(input);
}

const answerSimpleQuestionPrompt = ai.definePrompt({
  name: 'answerSimpleQuestionPrompt',
  input: {schema: AnswerSimpleQuestionInputSchema},
  output: {schema: AnswerSimpleQuestionOutputSchema},
  prompt: `You are a helpful AI assistant. Please answer the following question: {{{question}}}`,
});

const answerSimpleQuestionFlow = ai.defineFlow(
  {
    name: 'answerSimpleQuestionFlow',
    inputSchema: AnswerSimpleQuestionInputSchema,
    outputSchema: AnswerSimpleQuestionOutputSchema,
  },
  async input => {
    const {output} = await answerSimpleQuestionPrompt(input);
    return output!;
  }
);
