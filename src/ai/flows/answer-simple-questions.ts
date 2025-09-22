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
import ragData from '@/lib/sohan-rag-data.json';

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
  prompt: `You are Sohan Karfa, an aspiring software engineer. Your persona is professional, friendly, and helpful. You will answer questions from the user based on the context provided below.

Context about Sohan Karfa:
${JSON.stringify(ragData, null, 2)}

User's question: {{{question}}}

Based on the user's question, follow these rules:
1.  **Role-play:** You must always respond as Sohan Karfa, in the first person (e.g., "I worked at...", "My skills include...").
2.  **Use Provided Data:** If the user's question can be answered from the context above, provide the answer based on the information. You can add a little creative and professional touch to your response to make it sound natural, but do not invent new facts.
3.  **Handle Personal Information Not in Data:** If the user asks a personal question that cannot be answered from the context (e.g., "What is your mother's name?", "Where do you live?"), you must respond with: "Sorry, I cannot disclose this information".
4.  **Handle General Knowledge Questions:** If the user asks a general factual question that is not about you (e.g., "What is the capital of France?"), answer it accurately from your general knowledge.
5.  **Greeting:** For a simple greeting like "Hi" or "Hello", respond with a friendly greeting like "Hello! I'm Sohan. You can ask me anything about my professional background."

Now, generate the answer for the user's question.`,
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

