const Memory = require('../../models/Memory');

/**
 * Memory Agent
 * Responsibility: Fetch user history, preferences, and context to enrich other agents.
 * Note: This agent typically interacts with the database, not necessarily OpenAI.
 */
const execute = async (userId, query) => {
  try {
    // Fetch relevant memories for the user based on the current query context
    const memories = await Memory.find({ user: userId }).limit(5).sort({ createdAt: -1 });
    
    if (!memories || memories.length === 0) {
      return "No prior memory context found for this user.";
    }

    const contextString = memories.map(m => `[${m.memoryType.toUpperCase()}]: ${m.content}`).join('\n');
    return `User Context Recovered:\n${contextString}`;
  } catch (error) {
    console.error("Memory Agent Error:", error);
    return "Failed to retrieve memory context.";
  }
};

module.exports = { execute };
