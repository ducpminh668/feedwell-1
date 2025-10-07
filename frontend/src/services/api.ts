import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  login: (credentials: { email: string; password: string }) =>
    api.post('/auth/login', credentials).then(res => res.data),
  
  register: (userData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) => api.post('/auth/register', userData).then(res => res.data),
  
  getProfile: () => api.get('/auth/profile').then(res => res.data),
};

// Teams API
export const teamsApi = {
  getTeams: () => api.get('/teams').then(res => res.data),
  
  createTeam: (teamData: { name: string; description?: string }) =>
    api.post('/teams', teamData).then(res => res.data),
  
  getTeam: (id: string) => api.get(`/teams/${id}`).then(res => res.data),
  
  joinTeam: (code: string) => api.post('/teams/join', { code }).then(res => res.data),
  
  addMember: (teamId: string, email: string) =>
    api.post(`/teams/${teamId}/members`, { email }).then(res => res.data),
  
  removeMember: (teamId: string, memberId: string) =>
    api.delete(`/teams/${teamId}/members/${memberId}`).then(res => res.data),
};

// Todos API
export const todosApi = {
  getTodos: (teamId?: string) => {
    const params = teamId ? { teamId } : {};
    return api.get('/todos', { params }).then(res => res.data);
  },
  
  getTeamTodos: (teamId: string) => api.get(`/todos/team/${teamId}`).then(res => res.data),
  
  getTodo: (id: string) => api.get(`/todos/${id}`).then(res => res.data),
  
  createTodo: (todoData: {
    title: string;
    description?: string;
    priority?: 'low' | 'medium' | 'high' | 'urgent';
    dueDate?: string;
    assigneeId?: string;
    teamId: string;
  }) => api.post('/todos', todoData).then(res => res.data),
  
  updateTodo: (id: string, updateData: any) =>
    api.patch(`/todos/${id}`, updateData).then(res => res.data),
  
  deleteTodo: (id: string) => api.delete(`/todos/${id}`).then(res => res.data),
  
  assignTodo: (id: string, assigneeId?: string) =>
    api.patch(`/todos/${id}/assign`, { assigneeId }).then(res => res.data),
};

// AI API
export const aiApi = {
  prioritizeTask: (todoId: string) =>
    api.post('/ai/prioritize', { todoId }).then(res => res.data),
  
  analyzeWorkload: (teamId: string) =>
    api.get(`/ai/workload/${teamId}`).then(res => res.data),
};

export default api;
