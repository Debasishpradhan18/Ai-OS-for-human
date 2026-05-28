const orchestrator = require('../orchestratorService');
const { autoCreateTasks } = require('./taskAutomation');
const { pushNotification } = require('./notificationEngine');

/**
 * Workflow Engine
 * Responsibility: Chains together multiple AI agents to execute a complex pipeline.
 */
const executeWorkflow = async (goal, userId) => {
  try {
    pushNotification(userId, `Starting AI Workflow for: "${goal}"`);

    // Step 1: Force the Planner Agent to break down the goal
    // We bypass the orchestrator's router and call the agent directly if we want a strict pipeline,
    // or we can use the orchestrator by passing specific prompts. For this pipeline, we route via orchestrator.
    const planResponse = await orchestrator.orchestrateQuery(`Create a roadmap for: ${goal}. I need a plan.`);
    
    // Step 2: Automate Task Creation
    // In a real system, we'd parse the planResponse into JSON. For now, we simulate task generation.
    await autoCreateTasks(userId, goal, planResponse.response);
    pushNotification(userId, `Tasks generated and saved to your dashboard.`);

    // Step 3: Trigger Research Agent for the first major hurdle
    const researchResponse = await orchestrator.orchestrateQuery(`Research the best practices for this goal: ${goal}. I need deep facts.`);
    pushNotification(userId, `Research complete. AI Insights are ready.`);

    return {
      status: "SUCCESS",
      pipeline: [
        { phase: "Planning", result: planResponse.response },
        { phase: "Research", result: researchResponse.response }
      ]
    };
  } catch (error) {
    console.error("Workflow Engine Error:", error);
    pushNotification(userId, `Workflow failed: ${error.message}`);
    throw error;
  }
};

module.exports = {
  executeWorkflow,
};
