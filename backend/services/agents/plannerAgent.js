const { OpenAI } = require('openai');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Planner Agent
 * Responsibility: Break down complex goals into step-by-step strategic plans.
 */
const execute = async (query, context = {}) => {
  const prompt = `You are the Planner Agent. Your sole responsibility is to break down complex goals into logical, step-by-step strategic plans.
Do not write code or do research. Just plan.
User Goal: "${query}"
Context: ${JSON.stringify(context)}

Provide a clear, actionable 3-step plan.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [{ role: 'system', content: prompt }],
    temperature: 0.5,
  });

  return response.choices[0].message.content;
};

module.exports = { execute };
