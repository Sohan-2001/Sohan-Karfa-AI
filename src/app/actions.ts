'use server';

import { answerSimpleQuestion, AnswerSimpleQuestionInput } from '@/ai/flows/answer-simple-questions';

export async function getAiResponse(question: string): Promise<string> {
  if (!question || !question.trim()) {
    return "I didn't catch that. Could you please say it again?";
  }

  try {
    const input: AnswerSimpleQuestionInput = { question };
    const result = await answerSimpleQuestion(input);
    return result.answer;
  } catch (error) {
    console.error('Error getting AI response:', error);
    return "I'm sorry, I'm having trouble connecting right now. Please try again in a moment.";
  }
}
