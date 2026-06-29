export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at: string;
}

export interface UserBrief {
  id: number;
  name: string;
}

export interface Ticket {
  id: number;
  title: string;
  description: string | null;
  status: TicketStatus;
  priority: TicketPriority;
  assignee: UserBrief | null;
  creator: UserBrief;
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';

export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';

export interface TicketListParams {
  page: number;
  page_size: number;
  status?: TicketStatus;
  priority?: TicketPriority;
  assignee_id?: number;
  start_date?: string;
  end_date?: string;
  sort_order?: 'asc' | 'desc';
}

export interface PaginatedResponse {
  items: Ticket[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export interface DashboardStats {
  total_tickets: number;
  pending_tickets: number;
  overdue_tickets: number;
  completion_rate: number;
}

export interface AssigneeDistribution {
  name: string;
  count: number;
}

export interface DailyTrend {
  date: string;
  count: number;
}

export interface DashboardCharts {
  assignee_distribution: AssigneeDistribution[];
  daily_trend: DailyTrend[];
}
