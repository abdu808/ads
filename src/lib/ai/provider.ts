import { createOpenAI } from '@ai-sdk/openai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createGoogleGenerativeAI } from '@ai-sdk/google';

export function getAIModel(provider: 'openai' | 'anthropic' | 'gemini' = 'openai') {
  if (provider === 'openai') {
    const openai = createOpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    return openai('gpt-4o');
  }

  if (provider === 'anthropic') {
    const anthropic = createAnthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
    return anthropic('claude-3-5-sonnet-20240620');
  }

  if (provider === 'gemini') {
    const google = createGoogleGenerativeAI({
      apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
    });
    return google('gemini-1.5-pro');
  }

  throw new Error('Invalid AI provider');
}
