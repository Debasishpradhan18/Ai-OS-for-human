const { OpenAI } = require('openai');
const plannerAgent = require('./agents/plannerAgent');
const researchAgent = require('./agents/researchAgent');
const codingAgent = require('./agents/codingAgent');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * AI Workflow Orchestrator
 * Responsibility: Acts as the "Router". Evaluates the user query and routes it to the correct specialized agent.
 */
const orchestrateQuery = async (query, context = {}) => {
  // Step 1: LLM Routing Logic
  // We use a fast, cheap model to classify the user's intent.
  const routerPrompt = `You are the Master Orchestrator. Analyze the user's query and classify it into EXACTLY ONE of the following categories:
- PLANNER: If the user needs a roadmap, strategy, or goal breakdown.
- RESEARCH: If the user is asking a factual question, needs a concept explained, or wants deep information.
- CODING: If the user needs software code written, debugged, or reviewed.

User Query: "${query}"

Respond with ONLY ONE word: PLANNER, RESEARCH, or CODING.`;

  const routeResponse = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [{ role: 'system', content: routerPrompt }],
    temperature: 0, // 0 temperature for strict routing deterministic output
  });

  const selectedAgent = routeResponse.choices[0].message.content.trim().toUpperCase();
  console.log(`[Orchestrator] Routing query to: ${selectedAgent} AGENT`);

  // Step 2: Route to the specialized agent
  let finalAnswer = "";

  switch (selectedAgent) {
    case 'PLANNER':
      finalAnswer = await plannerAgent.execute(query, context);
      break;
    case 'RESEARCH':
      finalAnswer = await researchAgent.execute(query, context);
      break;
    case 'CODING':
      finalAnswer = await codingAgent.execute(query, context);
      break;
    default:
      // Fallback if the router gets confused
      finalAnswer = await researchAgent.execute(query, context);
      break;
  }

  return {
    handledBy: selectedAgent,
    response: finalAnswer
  };
};

module.exports = {
  orchestrateQuery,
};
