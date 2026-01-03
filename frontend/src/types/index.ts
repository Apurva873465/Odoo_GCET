// Global type definitions for DayFlow

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  department?: string;
  joinDate: string;
  status: 'active' | 'inactive' | 'remote';
}

export interface Employee extends User {
  baseSalary: number;
  performance: number;
  skills: string[];
  manager?: string;
  directReports?: string[];
}

export interface Metric {
  id: string;
  title: string;
  value: string | number;
  change: string;
  trend: 'up' | 'down' | 'neutral';
  icon: string;
}

export interface DashboardCard {
  id: string;
  title: string;
  type: 'metric' | 'chart' | 'list' | 'custom';
  data: any;
  position: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actions?: NotificationAction[];
}

export interface NotificationAction {
  label: string;
  action: () => void;
  type: 'primary' | 'secondary';
}

export interface PayrollEntry {
  id: string;
  employeeId: string;
  employee: string;
  role: string;
  baseSalary: number;
  overtime: number;
  bonuses: number;
  deductions: number;
  netPay: number;
  status: 'processed' | 'pending' | 'review';
  period: string;
}

export interface CollaborationTeam {
  id: string;
  name: string;
  members: string[];
  activity: 'high' | 'medium' | 'low';
  connections: number;
  projects: number;
  efficiency: number;
}

export interface Recognition {
  id: string;
  from: string;
  to: string;
  type: string;
  message: string;
  timestamp: string;
  icon: string;
}

export interface AnalyticsInsight {
  id: string;
  title: string;
  description: string;
  confidence: number;
  impact: 'high' | 'medium' | 'low';
  category: 'performance' | 'engagement' | 'retention' | 'growth';
  actionable: boolean;
  recommendations?: string[];
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  status: 'present' | 'absent' | 'late' | 'remote' | 'leave';
  hours: number;
  location?: string;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  type: 'vacation' | 'sick' | 'personal' | 'maternity' | 'paternity';
  startDate: string;
  endDate: string;
  days: number;
  reason?: string;
  status: 'pending' | 'approved' | 'rejected';
  approver?: string;
  submittedAt: string;
}

export interface GrowthPlan {
  id: string;
  employeeId: string;
  currentRole: string;
  targetRole: string;
  skills: {
    current: string[];
    required: string[];
    gap: string[];
  };
  milestones: Milestone[];
  timeline: string;
  progress: number;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  completed: boolean;
  completedAt?: string;
}

export interface Settings {
  profile: {
    name: string;
    email: string;
    phone: string;
    jobTitle: string;
    bio: string;
    avatar?: string;
  };
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
    desktop: boolean;
    categories: string[];
  };
  security: {
    twoFactorEnabled: boolean;
    lastPasswordChange: string;
    activeSessions: Session[];
  };
  appearance: {
    theme: 'light' | 'dark' | 'auto';
    animations: boolean;
    particles: boolean;
    language: string;
  };
}

export interface Session {
  id: string;
  device: string;
  browser: string;
  location: string;
  lastActive: string;
  current: boolean;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Component Props types
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

export interface AnimatedComponentProps extends BaseComponentProps {
  delay?: number;
  duration?: number;
  animate?: boolean;
}

// Theme types
export interface ThemeColors {
  primary: Record<string, string>;
  accent: Record<string, string>;
  neural: Record<string, string>;
  cyber: Record<string, string>;
}

// Navigation types
export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: any;
  badge?: string | number;
  children?: NavItem[];
}

// Chart data types
export interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

export interface TimeSeriesData {
  timestamp: string;
  value: number;
  category?: string;
}

// Form types
export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'number' | 'select' | 'textarea' | 'checkbox' | 'radio';
  required?: boolean;
  placeholder?: string;
  options?: { label: string; value: string }[];
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
    message?: string;
  };
}

export interface FormData {
  [key: string]: any;
}

// Error types
export interface AppError {
  code: string;
  message: string;
  details?: any;
  timestamp: string;
}

// Feature flags
export interface FeatureFlags {
  analytics: boolean;
  particles: boolean;
  animations: boolean;
  collaboration: boolean;
  payroll: boolean;
  growth: boolean;
  debugMode: boolean;
}