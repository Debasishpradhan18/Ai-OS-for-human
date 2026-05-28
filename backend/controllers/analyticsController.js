const Task = require('../models/Task');
const Goal = require('../models/Goal');
const aiService = require('../services/aiService');

/**
 * @desc    Get productivity analytics and AI insights
 * @route   GET /api/analytics/productivity
 * @access  Private
 */
const getProductivityAnalytics = async (req, res, next) => {
  try {
    const userId = req.user._id || req.user.id;

    // Fetch all tasks for the user
    const tasks = await Task.find({ user: userId });

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'Completed').length;
    const pendingTasks = tasks.filter(t => t.status === 'Todo' || t.status === 'In Progress').length;
    
    // Calculate Overdue (Tasks with a deadline before today that aren't completed)
    const today = new Date();
    const overdueTasks = tasks.filter(t => t.deadline && new Date(t.deadline) < today && t.status !== 'Completed').length;

    // Calculate basic Productivity Score (0-100)
    const productivityScore = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    // Fetch Active Goals count
    const activeGoals = await Goal.countDocuments({ user: userId, status: 'Active' });

    // Format data for Recharts (e.g., tasks completed by status)
    const chartData = [
      { name: 'Completed', value: completedTasks },
      { name: 'Pending', value: pendingTasks },
      { name: 'Overdue', value: overdueTasks },
    ];

    // Generate AI Insight based on stats
    const statsObj = {
      activeGoals,
      totalTasks,
      completedTasks,
      pendingTasks,
      overdueTasks,
      productivityScore
    };
    
    let aiInsight = "Keep up the good work! Add more tasks to get AI insights.";
    if (totalTasks > 0) {
      aiInsight = await aiService.generateProductivityInsight(statsObj);
    }

    res.status(200).json({
      success: true,
      data: {
        stats: statsObj,
        chartData,
        insight: aiInsight,
      }
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProductivityAnalytics,
};
