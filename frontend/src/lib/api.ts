import axios from 'axios';
import Cookies from 'js-cookie';

// Create axios instance
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = Cookies.get('refreshToken');
        if (refreshToken) {
          const response = await axios.post(
            `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/auth/refresh-token`,
            { refreshToken }
          );

          const { accessToken, refreshToken: newRefreshToken } = response.data.data;
          
          Cookies.set('accessToken', accessToken, { expires: 1 }); // 1 day
          Cookies.set('refreshToken', newRefreshToken, { expires: 7 }); // 7 days

          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        Cookies.remove('accessToken');
        Cookies.remove('refreshToken');
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

// API Functions
export const employeeAPI = {
  getAll: (params?: { page?: number; limit?: number; search?: string; department?: string; status?: string }) => 
    api.get('/employees', { params }),
  getById: (id: string) => api.get(`/employees/${id}`),
  getStats: () => api.get('/employees/stats'),
  create: (data: any) => api.post('/employees', data),
  update: (id: string, data: any) => api.put(`/employees/${id}`, data),
  delete: (id: string) => api.delete(`/employees/${id}`),
};

export const analyticsAPI = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getWorkforce: () => api.get('/analytics/workforce'),
  getPerformance: () => api.get('/analytics/performance'),
  getAttendance: () => api.get('/analytics/attendance'),
  getEngagement: () => api.get('/analytics/engagement'),
  getBurnout: () => api.get('/analytics/burnout'),
  getProductivity: () => api.get('/analytics/productivity'),
  getDepartment: () => api.get('/analytics/department'),
  getPredictive: () => api.get('/analytics/predictive'),
};

export const payrollAPI = {
  getAll: () => api.get('/payroll'),
  getById: (id: string) => api.get(`/payroll/${id}`),
  getSummary: () => api.get('/payroll/summary'),
  process: (data: any) => api.post('/payroll/process', data),
  getReports: () => api.get('/payroll/reports'),
};

export const collaborationAPI = {
  getTeams: () => api.get('/collaboration/teams'),
  getRecognitions: () => api.get('/collaboration/recognitions'),
  getInsights: () => api.get('/collaboration/insights'),
  giveRecognition: (data: any) => api.post('/collaboration/recognitions', data),
};

export const growthAPI = {
  getSkills: () => api.get('/growth/skills'),
  getLearningPaths: () => api.get('/growth/learning-paths'),
  getAchievements: () => api.get('/growth/achievements'),
  getRecommendations: () => api.get('/growth/recommendations'),
  getMilestones: () => api.get('/growth/milestones'),
};

export default api;