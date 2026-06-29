import { Tag } from 'antd';
import type { TicketStatus } from '../types';

const statusConfig: Record<TicketStatus, { color: string; label: string }> = {
  open: { color: 'blue', label: 'Open' },
  in_progress: { color: 'processing', label: 'In Progress' },
  resolved: { color: 'success', label: 'Resolved' },
  closed: { color: 'default', label: 'Closed' },
};

const StatusTag = ({ status }: { status: TicketStatus }) => {
  const config = statusConfig[status] || { color: 'default', label: status };
  return <Tag color={config.color}>{config.label}</Tag>;
};

export default StatusTag;
