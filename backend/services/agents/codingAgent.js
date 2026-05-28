const { OpenAI } = require('openai');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Coding Agent
 * Responsibility: Write, debug, and explain code snippets.
 */
const execute = async (query, context = {}) => {
  const prompt = `You are the Coding Agent. Your sole responsibility is to write, debug, and explain software code.
User Query: "${query}"
Context: ${JSON.stringify(context)}

Provide clean, modular code. If explaining code, keep it brief and focused on the technical implementation.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [{ role: 'system', content: prompt }],
    temperature: 0.2, // Low temperature for syntax accuracy
  });

  return response.choices[0].message.content;
};

module.exports = { execute };
