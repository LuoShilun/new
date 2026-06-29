import { create } from 'zustand';
import apiClient from '../api/client';
import type { Ticket, TicketListParams, PaginatedResponse, User } from '../types';

interface TicketState {
  tickets: Ticket[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  loading: boolean;
  params: TicketListParams;
  users: User[];
  fetchTickets: () => Promise<void>;
  fetchUsers: () => Promise<void>;
  setParams: (params: Partial<TicketListParams>) => void;
}

export const useTicketStore = create<TicketState>((set, get) => ({
  tickets: [],
  total: 0,
  page: 1,
  pageSize: 10,
  totalPages: 1,
  loading: false,
  params: { page: 1, page_size: 10, sort_order: 'desc' },
  users: [],

  fetchTickets: async () => {
    set({ loading: true });
    try {
      const { params } = get();
      const query: Record<string, string> = {
        page: String(params.page),
        page_size: String(params.page_size),
        sort_order: params.sort_order || 'desc',
      };
      if (params.status) query.status = params.status;
      if (params.priority) query.priority = params.priority;
      if (params.assignee_id) query.assignee_id = String(params.assignee_id);
      if (params.start_date) query.start_date = params.start_date;
      if (params.end_date) query.end_date = params.end_date;

      const res: any = await apiClient.get('/tickets', { params: query });
      const data = res.data as PaginatedResponse;
      set({
        tickets: data.items,
        total: data.total,
        page: data.page,
        pageSize: data.page_size,
        totalPages: data.total_pages,
      });
    } finally {
      set({ loading: false });
    }
  },

  fetchUsers: async () => {
    try {
      const res: any = await apiClient.get('/users');
      set({ users: res.data as User[] });
    } catch {
      // silent
    }
  },

  setParams: (newParams) => {
    set((state) => ({
      params: { ...state.params, ...newParams },
    }));
  },
}));
