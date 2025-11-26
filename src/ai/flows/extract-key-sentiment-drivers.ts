// Extracs keywords driving sentiment scores and summarizes correlation with sentiment outcome.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractKeySentimentDriversInputSchema = z.object({
  text: z.string().describe('The text to extract keywords and sentiment drivers from.'),
  sentiment: z.string().describe('The overall sentiment of the text (positive, negative, or neutral).'),
});

export type ExtractKeySentimentDriversInput = z.infer<
  typeof ExtractKeySentimentDriversInputSchema
>;

const ExtractKeySentimentDriversOutputSchema = z.object({
  keywords: z
    .array(z.string())
    .describe('Keywords that drive the sentiment score.'),
  summary: z.string().describe(
    'A summary of the correlation between the keywords and the sentiment outcome.'
  ),
});

export type ExtractKeySentimentDriversOutput = z.infer<
  typeof ExtractKeySentimentDriversOutputSchema
>;

export async function extractKeySentimentDrivers(
  input: ExtractKeySentimentDriversInput
): Promise<ExtractKeySentimentDriversOutput> {
  return extractKeySentimentDriversFlow(input);
}

const extractKeySentimentDriversPrompt = ai.definePrompt({
  name: 'extractKeySentimentDriversPrompt',
  input: {schema: ExtractKeySentimentDriversInputSchema},
  output: {schema: ExtractKeySentimentDriversOutputSchema},
  prompt: `You are an AI expert in sentiment analysis.

  Given the following text and its sentiment, extract the keywords that drive the sentiment score and summarize the correlation between the keywords and the sentiment outcome.

  Text: {{{text}}}
  Sentiment: {{{sentiment}}}

  Keywords:
  Summary:`,
});

const extractKeySentimentDriversFlow = ai.defineFlow(
  {
    name: 'extractKeySentimentDriversFlow',
    inputSchema: ExtractKeySentimentDriversInputSchema,
    outputSchema: ExtractKeySentimentDriversOutputSchema,
  },
  async input => {
    const {output} = await extractKeySentimentDriversPrompt(input);
    return output!;
  }
);
