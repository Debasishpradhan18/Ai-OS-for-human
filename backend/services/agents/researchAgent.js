const { OpenAI } = require('openai');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Research Agent
 * Responsibility: Gather deep context, explain concepts, and provide factual information.
 */
const execute = async (query, context = {}) => {
  const prompt = `You are the Research Agent. Your sole responsibility is to explain concepts deeply and provide factual information.
Do not plan or write code. Just explain and research.
User Query: "${query}"
Context: ${JSON.stringify(context)}

Provide a concise, accurate explanation or research summary.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [{ role: 'system', content: prompt }],
    temperature: 0.3, // Lower temperature for more factual output
  });

  return response.choices[0].message.content;
};

module.exports = { execute };
