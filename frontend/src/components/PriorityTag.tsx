import { Tag } from 'antd';
import type { TicketPriority } from '../types';

const priorityConfig: Record<TicketPriority, { color: string; label: string }> = {
  low: { color: 'green', label: 'Low' },
  medium: { color: 'orange', label: 'Medium' },
  high: { color: 'red', label: 'High' },
  critical: { color: 'volcano', label: 'Critical' },
};

const PriorityTag = ({ priority }: { priority: TicketPriority }) => {
  const config = priorityConfig[priority] || { color: 'default', label: priority };
  return <Tag color={config.color}>{config.label}</Tag>;
};

export default PriorityTag;
