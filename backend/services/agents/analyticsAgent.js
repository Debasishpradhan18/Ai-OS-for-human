const { OpenAI } = require('openai');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Analytics Agent
 * Responsibility: Evaluate data, identify trends, and provide productivity insights.
 */
const execute = async (statsData) => {
  const prompt = `You are the Analytics Agent. Your sole responsibility is to evaluate raw data and provide actionable productivity insights.
Raw Data: ${JSON.stringify(statsData)}

Identify one major bottleneck and suggest one actionable improvement.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [{ role: 'system', content: prompt }],
    temperature: 0.6,
  });

  return response.choices[0].message.content;
};

module.exports = { execute };
