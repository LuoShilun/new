import { useEffect, useState } from 'react';
import {
  Table, Button, Space, Select, DatePicker, Input, Card, App, Popconfirm, Row, Col,
} from 'antd';
import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { useTicketStore } from '../store/ticketStore';
import StatusTag from '../components/StatusTag';
import PriorityTag from '../components/PriorityTag';
import TicketForm from '../components/TicketForm';
import apiClient from '../api/client';
import type { Ticket, TicketStatus, TicketPriority, TicketListParams } from '../types';
const { RangePicker } = DatePicker;

const TicketList = () => {
  const { tickets, total, page, pageSize, totalPages, loading, params, users, fetchTickets, fetchUsers, setParams } = useTicketStore();
  const { message } = App.useApp();

  const [formOpen, setFormOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [params]);

  const handleCreate = () => {
    setEditingTicket(null);
    setFormOpen(true);
  };

  const handleEdit = (ticket: Ticket) => {
    setEditingTicket(ticket);
    setFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await apiClient.delete(`/tickets/${id}`);
      message.success('Ticket deleted');
      fetchTickets();
    } catch (err: any) {
      message.error(err.message);
    }
  };

  const handleSubmit = async (values: any) => {
    if (editingTicket) {
      await apiClient.put(`/tickets/${editingTicket.id}`, values);
      message.success('Ticket updated');
    } else {
      await apiClient.post('/tickets', { ...values, creator_id: 1 });
      message.success('Ticket created');
    }
    fetchTickets();
  };

  const handleFilterChange = (key: keyof TicketListParams, value: any) => {
    setParams({ [key]: value || undefined, page: 1 });
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
    },
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: TicketStatus) => <StatusTag status={status} />,
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      width: 100,
      render: (priority: TicketPriority) => <PriorityTag priority={priority} />,
    },
    {
      title: 'Assignee',
      dataIndex: ['assignee', 'name'],
      key: 'assignee',
      width: 100,
      render: (name: string) => name || '-',
    },
    {
      title: 'Created',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 170,
      sorter: true,
      render: (date: string) => new Date(date).toLocaleString(),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 180,
      render: (_: any, record: Ticket) => (
        <Space>
          <Button type="link" size="small" onClick={() => window.open(`/tickets/${record.id}`, '_blank')}>
            View
          </Button>
          <Button type="link" size="small" onClick={() => handleEdit(record)}>
            Edit
          </Button>
          <Popconfirm title="Delete this ticket?" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" size="small" danger>
              Delete
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <h2 style={{ margin: 0 }}>Tickets</h2>
        </Col>
        <Col>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            Create Ticket
          </Button>
        </Col>
      </Row>

      <Card size="small" style={{ marginBottom: 16 }}>
        <Row gutter={[12, 12]}>
          <Col>
            <Select
              placeholder="Status"
              allowClear
              style={{ width: 130 }}
              value={params.status}
              onChange={(v) => handleFilterChange('status', v)}
            >
              <Select.Option value="open">Open</Select.Option>
              <Select.Option value="in_progress">In Progress</Select.Option>
              <Select.Option value="resolved">Resolved</Select.Option>
              <Select.Option value="closed">Closed</Select.Option>
            </Select>
          </Col>
          <Col>
            <Select
              placeholder="Priority"
              allowClear
              style={{ width: 130 }}
              value={params.priority}
              onChange={(v) => handleFilterChange('priority', v)}
            >
              <Select.Option value="low">Low</Select.Option>
              <Select.Option value="medium">Medium</Select.Option>
              <Select.Option value="high">High</Select.Option>
              <Select.Option value="critical">Critical</Select.Option>
            </Select>
          </Col>
          <Col>
            <Select
              placeholder="Assignee"
              allowClear
              style={{ width: 150 }}
              value={params.assignee_id}
              onChange={(v) => handleFilterChange('assignee_id', v)}
            >
              {users.map((u) => (
                <Select.Option key={u.id} value={u.id}>{u.name}</Select.Option>
              ))}
            </Select>
          </Col>
          <Col>
            <RangePicker
              onChange={(dates) => {
                setParams({
                  start_date: dates?.[0]?.format('YYYY-MM-DD'),
                  end_date: dates?.[1]?.format('YYYY-MM-DD'),
                  page: 1,
                });
              }}
            />
          </Col>
          <Col>
            <Select
              placeholder="Sort"
              style={{ width: 120 }}
              value={params.sort_order}
              onChange={(v) => setParams({ sort_order: v, page: 1 })}
            >
              <Select.Option value="desc">Newest First</Select.Option>
              <Select.Option value="asc">Oldest First</Select.Option>
            </Select>
          </Col>
        </Row>
      </Card>

      <Table
        dataSource={tickets}
        columns={columns}
        rowKey="id"
        loading={loading}
        pagination={{
          current: page,
          pageSize,
          total,
          showSizeChanger: true,
          pageSizeOptions: ['5', '10', '20', '50'],
          onChange: (p, ps) => setParams({ page: p, page_size: ps }),
        }}
      />

      <TicketForm
        open={formOpen}
        editingTicket={editingTicket}
        users={users}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
      />
    </div>
  );
};

export default TicketList;
