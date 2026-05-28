import api from './api';

// Fetch all tasks for the logged-in user
const getTasks = async () => {
  const response = await api.get('/tasks');
  return response.data; // Returns an array of tasks
};

// Create a new task
const createTask = async (taskData) => {
  // taskData should contain { title, description, priority, status }
  const response = await api.post('/tasks', taskData);
  return response.data; // Returns the newly created task
};

// Update an existing task
const updateTask = async (taskId, taskData) => {
  const response = await api.put(`/tasks/${taskId}`, taskData);
  return response.data; // Returns the updated task
};

// Delete a task
const deleteTask = async (taskId) => {
  const response = await api.delete(`/tasks/${taskId}`);
  return response.data;
};

export const taskService = {
  getTasks,
  createTask,
  updateTask,
  deleteTask
};
