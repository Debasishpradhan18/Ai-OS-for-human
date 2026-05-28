const aiService = require('../services/aiService');
const Task = require('../models/Task');
const Goal = require('../models/Goal');

/**
 * @desc    Handle chat requests to the AI
 * @route   POST /api/ai/chat
 * @access  Private (Assuming JWT middleware is added in routes)
 */
const handleChat = async (req, res, next) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      res.status(400);
      throw new Error('Prompt is required');
    }

    // Construct the messages array for the AI
    // The system prompt sets the context and behavior of the AI
    const messages = [
      {
        role: 'system',
        content: 'You are a helpful and intelligent assistant for the AI Operating System. Provide concise, clear, and actionable responses.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ];

    // Delegate the OpenAI API call to the service layer
    const aiResponse = await aiService.generateChatResponse(messages);

    // Send successful response back to the client
    res.status(200).json({
      success: true,
      data: aiResponse,
    });
  } catch (error) {
    // Pass errors to the central Express error handler middleware
    next(error);
  }
};

/**
 * @desc    Generate a goal roadmap and save tasks
 * @route   POST /api/ai/generate-roadmap
 * @access  Private
 */
const generateRoadmap = async (req, res, next) => {
  try {
    const { goal } = req.body;

    if (!goal) {
      res.status(400);
      throw new Error('Goal is required');
    }

    // Call the AI Service to generate the structured roadmap
    const aiData = await aiService.generateRoadmap(goal);

    // AI returns structured JSON. We iterate over the tasks to attach the current user.
    const taskDocs = aiData.tasks.map(task => ({
      user: req.user._id || req.user.id, // Support different JWT payload structures
      title: task.title,
      description: task.description,
      priority: task.priority || 'Medium', // Fallback
      status: 'Todo'
    }));

    // Save the high-level goal to the database
    const newGoal = await Goal.create({
      user: req.user._id || req.user.id,
      title: goal,
      status: 'Active'
    });

    // Save all generated tasks to MongoDB
    const savedTasks = await Task.insertMany(taskDocs);

    res.status(200).json({
      success: true,
      data: {
        goalId: newGoal._id,
        roadmapTitle: aiData.roadmapTitle,
        suggestedWorkflow: aiData.suggestedWorkflow,
        tasksSaved: savedTasks.length,
        tasks: savedTasks,
      }
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  handleChat,
  generateRoadmap,
};
