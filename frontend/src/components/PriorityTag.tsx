import { Tag } from 'antd';
import type { TicketPriority } from '../types';

const priorityConfig: Record<TicketPriority, { color: string; label: string }> = {
  low: { color: 'green', label: '低' },
  medium: { color: 'orange', label: '中' },
  high: { color: 'red', label: '高' },
  critical: { color: 'volcano', label: '紧急' },
};

const PriorityTag = ({ priority }: { priority: TicketPriority }) => {
  const config = priorityConfig[priority] || { color: 'default', label: priority };
  return <Tag color={config.color}>{config.label}</Tag>;
};

export default PriorityTag;
