import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Descriptions, Button, Select, Space, Spin, App, Divider } from 'antd';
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
      message.success('Status updated');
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
    return <div style={{ padding: 24, textAlign: 'center' }}>Ticket not found</div>;
  }

  return (
    <div style={{ padding: 24, maxWidth: 800, margin: '0 auto' }}>
      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/')} style={{ marginBottom: 16 }}>
        Back
      </Button>

      <Card title={`Ticket #${ticket.id}`}>
        <Descriptions column={1} bordered size="small">
          <Descriptions.Item label="Title">{ticket.title}</Descriptions.Item>
          <Descriptions.Item label="Description">{ticket.description || '-'}</Descriptions.Item>
          <Descriptions.Item label="Status">
            <Space>
              <StatusTag status={ticket.status} />
              <Select
                size="small"
                value={ticket.status}
                style={{ width: 130 }}
                loading={statusUpdating}
                onChange={handleStatusChange as any}
              >
                <Select.Option value="open">Open</Select.Option>
                <Select.Option value="in_progress">In Progress</Select.Option>
                <Select.Option value="resolved">Resolved</Select.Option>
                <Select.Option value="closed">Closed</Select.Option>
              </Select>
            </Space>
          </Descriptions.Item>
          <Descriptions.Item label="Priority">
            <PriorityTag priority={ticket.priority} />
          </Descriptions.Item>
          <Descriptions.Item label="Assignee">{ticket.assignee?.name || '-'}</Descriptions.Item>
          <Descriptions.Item label="Creator">{ticket.creator.name}</Descriptions.Item>
          <Descriptions.Item label="Due Date">{ticket.due_date || '-'}</Descriptions.Item>
          <Descriptions.Item label="Created At">{new Date(ticket.created_at).toLocaleString()}</Descriptions.Item>
          <Descriptions.Item label="Updated At">{new Date(ticket.updated_at).toLocaleString()}</Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  );
};

export default TicketDetail;
