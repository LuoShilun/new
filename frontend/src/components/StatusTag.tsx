import { Tag } from 'antd';
import type { TicketStatus } from '../types';

const statusConfig: Record<TicketStatus, { color: string; label: string }> = {
  open: { color: 'blue', label: '待处理' },
  in_progress: { color: 'processing', label: '进行中' },
  resolved: { color: 'success', label: '已解决' },
  closed: { color: 'default', label: '已关闭' },
};

const StatusTag = ({ status }: { status: TicketStatus }) => {
  const config = statusConfig[status] || { color: 'default', label: status };
  return <Tag color={config.color}>{config.label}</Tag>;
};

export default StatusTag;
