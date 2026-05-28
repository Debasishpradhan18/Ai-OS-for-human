import api from './api';

const register = async (userData) => {
  // userData should contain { name, email, password }
  const response = await api.post('/auth/register', userData);
  
  // If the backend returns a token, securely store it in the browser
  if (response.data.token) {
    localStorage.setItem('token', response.data.token);
  }
  return response.data;
};

const login = async (userData) => {
  // userData should contain { email, password }
  const response = await api.post('/auth/login', userData);
  
  // Store the token immediately upon successful login
  if (response.data.token) {
    localStorage.setItem('token', response.data.token);
  }
  return response.data;
};

const logout = () => {
  // Remove the VIP pass (token) from the browser
  localStorage.removeItem('token');
};

const getMe = async () => {
  // The 'api' instance automatically attaches the token to this request!
  const response = await api.get('/auth/me');
  return response.data;
};

export const authService = {
  register,
  login,
  logout,
  getMe
};
