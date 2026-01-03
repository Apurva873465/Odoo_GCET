import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from './api';
import { authAPI, isAuthenticated } from './auth';

// Query keys
export const queryKeys = {
  user: ['user'],
  dashboard: ['dashboard'],
  employees: ['employees'],
  attendance: ['attendance'],
  analytics: ['analytics'],
  payroll: ['payroll'],
  collaboration: ['collaboration'],
  growth: ['growth'],
};

// Auth queries
export const useUser = () => {
  return useQuery({
    queryKey: queryKeys.user,
    queryFn: authAPI.getProfile,
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Dashboard queries
export const useDashboardAnalytics = () => {
  return useQuery({
    queryKey: queryKeys.dashboard,
    queryFn: async () => {
      const response = await api.get('/analytics/dashboard');
      return response.data;
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

// Employee queries
export const useEmployees = (params?: { page?: number; limit?: number; search?: string }) => {
  return useQuery({
    queryKey: [...queryKeys.employees, params],
    queryFn: async () => {
      const response = await api.get('/employees', { params });
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useEmployee = (id: string) => {
  return useQuery({
    queryKey: [...queryKeys.employees, id],
    queryFn: async () => {
      const response = await api.get(`/employees/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
};

// Attendance queries
export const useAttendance = (date?: string) => {
  return useQuery({
    queryKey: [...queryKeys.attendance, date],
    queryFn: async () => {
      const response = await api.get(`/attendance/${date || ''}`);
      return response.data;
    },
    staleTime: 1 * 60 * 1000, // 1 minute
  });
};

export const useAttendanceHistory = (params?: { page?: number; limit?: number }) => {
  return useQuery({
    queryKey: [...queryKeys.attendance, 'history', params],
    queryFn: async () => {
      const response = await api.get('/attendance/history', { params });
      return response.data;
    },
  });
};

export const useAttendanceStats = (period?: string) => {
  return useQuery({
    queryKey: [...queryKeys.attendance, 'stats', period],
    queryFn: async () => {
      const response = await api.get('/attendance/stats', { params: { period } });
      return response.data;
    },
  });
};

// Analytics queries
export const useWorkforceAnalytics = (period?: string) => {
  return useQuery({
    queryKey: [...queryKeys.analytics, 'workforce', period],
    queryFn: async () => {
      const response = await api.get('/analytics/workforce', { params: { period } });
      return response.data;
    },
  });
};

export const usePerformanceAnalytics = () => {
  return useQuery({
    queryKey: [...queryKeys.analytics, 'performance'],
    queryFn: async () => {
      const response = await api.get('/analytics/performance');
      return response.data;
    },
  });
};

// Payroll queries
export const usePayrollSummary = () => {
  return useQuery({
    queryKey: [...queryKeys.payroll, 'summary'],
    queryFn: async () => {
      const response = await api.get('/payroll/summary');
      return response.data;
    },
  });
};

export const usePayrollHistory = (months?: number) => {
  return useQuery({
    queryKey: [...queryKeys.payroll, 'history', months],
    queryFn: async () => {
      const response = await api.get('/payroll/history', { params: { months } });
      return response.data;
    },
  });
};

// Collaboration queries
export const useTeamNetwork = () => {
  return useQuery({
    queryKey: [...queryKeys.collaboration, 'network'],
    queryFn: async () => {
      const response = await api.get('/collaboration/network');
      return response.data;
    },
  });
};

export const useRecognitions = (params?: { page?: number; limit?: number }) => {
  return useQuery({
    queryKey: [...queryKeys.collaboration, 'recognitions', params],
    queryFn: async () => {
      const response = await api.get('/collaboration/recognitions', { params });
      return response.data;
    },
  });
};

// Growth queries
export const useGrowthDashboard = () => {
  return useQuery({
    queryKey: [...queryKeys.growth, 'dashboard'],
    queryFn: async () => {
      const response = await api.get('/growth/dashboard');
      return response.data;
    },
  });
};

export const useSkillAssessment = () => {
  return useQuery({
    queryKey: [...queryKeys.growth, 'skills'],
    queryFn: async () => {
      const response = await api.get('/growth/skills');
      return response.data;
    },
  });
};

export const useLearningPaths = (params?: { category?: string; level?: string }) => {
  return useQuery({
    queryKey: [...queryKeys.growth, 'learning-paths', params],
    queryFn: async () => {
      const response = await api.get('/growth/learning-paths', { params });
      return response.data;
    },
  });
};

// Mutations
export const useCheckIn = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: { location?: { coordinates: number[] }; method?: string; notes?: string }) => {
      const response = await api.post('/attendance/checkin', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.attendance });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
};

export const useCheckOut = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: { location?: { coordinates: number[] }; notes?: string }) => {
      const response = await api.post('/attendance/checkout', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.attendance });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
};

export const useCreateRecognition = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: { recipientId: string; category: string; message: string; badges?: string[] }) => {
      const response = await api.post('/collaboration/recognitions', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...queryKeys.collaboration, 'recognitions'] });
    },
  });
};

export const useUpdateSkills = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (skills: Array<{ name: string; level: string; verified?: boolean }>) => {
      const response = await api.put('/growth/skills', { skills });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...queryKeys.growth, 'skills'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.user });
    },
  });
};