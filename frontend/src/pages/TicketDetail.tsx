import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Descriptions, Button, Select, Space, Spin, App } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import apiClient from '../api/client';
import StatusTag from '../components/StatusTag';
import PriorityTag from '../components/PriorityTag';
import type { Ticket, TicketStatus } from '../types';

const TicketDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusUpdating, setStatusUpdating] = useState(false);

  useEffect(() => {
    fetchTicket();
  }, [id]);

  const fetchTicket = async () => {
    setLoading(true);
    try {
      const res: any = await apiClient.get(`/tickets/${id}`);
      setTicket(res.data as Ticket);
    } catch (err: any) {
      message.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (status: TicketStatus) => {
    setStatusUpdating(true);
    try {
      await apiClient.put(`/tickets/${id}`, { status });
      message.success('状态已更新');
      fetchTicket();
    } catch (err: any) {
      message.error(err.message);
    } finally {
      setStatusUpdating(false);
    }
  };

  if (loading) {
    return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;
  }

  if (!ticket) {
    return <div style={{ padding: 24, textAlign: 'center' }}>工单不存在</div>;
  }

  return (
    <div style={{ padding: 24, maxWidth: 800, margin: '0 auto' }}>
      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/')} style={{ marginBottom: 16 }}>
        返回
      </Button>

      <Card title={`工单 #${ticket.id}`}>
        <Descriptions column={1} bordered size="small">
          <Descriptions.Item label="标题">{ticket.title}</Descriptions.Item>
          <Descriptions.Item label="描述">{ticket.description || '-'}</Descriptions.Item>
          <Descriptions.Item label="状态">
            <Space>
              <StatusTag status={ticket.status} />
              <Select
                size="small"
                value={ticket.status}
                style={{ width: 110 }}
                loading={statusUpdating}
                onChange={handleStatusChange as any}
              >
                <Select.Option value="open">待处理</Select.Option>
                <Select.Option value="in_progress">进行中</Select.Option>
                <Select.Option value="resolved">已解决</Select.Option>
                <Select.Option value="closed">已关闭</Select.Option>
              </Select>
            </Space>
          </Descriptions.Item>
          <Descriptions.Item label="优先级">
            <PriorityTag priority={ticket.priority} />
          </Descriptions.Item>
          <Descriptions.Item label="负责人">{ticket.assignee?.name || '-'}</Descriptions.Item>
          <Descriptions.Item label="创建人">{ticket.creator.name}</Descriptions.Item>
          <Descriptions.Item label="截止日期">{ticket.due_date || '-'}</Descriptions.Item>
          <Descriptions.Item label="创建时间">{new Date(ticket.created_at).toLocaleString('zh-CN')}</Descriptions.Item>
          <Descriptions.Item label="更新时间">{new Date(ticket.updated_at).toLocaleString('zh-CN')}</Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  );
};

export default TicketDetail;
