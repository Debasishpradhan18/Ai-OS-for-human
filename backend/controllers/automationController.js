const { executeWorkflow } = require('../services/automation/workflowEngine');
const { scheduleFutureWorkflow } = require('../services/automation/scheduler');

/**
 * @desc    Start an AI automated workflow
 * @route   POST /api/automation/start
 * @access  Private
 */
const startWorkflow = async (req, res, next) => {
  try {
    const { goal } = req.body;
    const userId = req.user._id || req.user.id;

    if (!goal) {
      res.status(400);
      throw new Error('A goal is required to start a workflow');
    }

    // Pass the goal to the Workflow Engine. This runs asynchronously and chains multiple AI agents.
    const result = await executeWorkflow(goal, userId);

    res.status(200).json({
      success: true,
      message: "Workflow executed successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Schedule a future AI workflow
 * @route   POST /api/automation/schedule
 * @access  Private
 */
const scheduleWorkflow = async (req, res, next) => {
  try {
    const { goal, executionDate } = req.body;
    const userId = req.user._id || req.user.id;

    if (!goal || !executionDate) {
      res.status(400);
      throw new Error('Goal and execution date are required');
    }

    scheduleFutureWorkflow(userId, goal, executionDate);

    res.status(200).json({
      success: true,
      message: `Workflow scheduled for ${executionDate}`
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  startWorkflow,
  scheduleWorkflow
};
