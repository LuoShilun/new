import { useEffect, useState } from 'react';
import {
  Table, Button, Space, Select, DatePicker, Card, App, Popconfirm, Row, Col,
} from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useTicketStore } from '../store/ticketStore';
import StatusTag from '../components/StatusTag';
import PriorityTag from '../components/PriorityTag';
import TicketForm from '../components/TicketForm';
import apiClient from '../api/client';
import type { Ticket, TicketStatus, TicketPriority, TicketListParams } from '../types';
const { RangePicker } = DatePicker;

const TicketList = () => {
  const { tickets, total, page, pageSize, loading, params, users, fetchTickets, fetchUsers, setParams } = useTicketStore();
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
      message.success('工单已删除');
      fetchTickets();
    } catch (err: any) {
      message.error(err.message);
    }
  };

  const handleSubmit = async (values: any) => {
    if (editingTicket) {
      await apiClient.put(`/tickets/${editingTicket.id}`, values);
      message.success('工单已更新');
    } else {
      await apiClient.post('/tickets', { ...values, creator_id: 1 });
      message.success('工单已创建');
    }
    fetchTickets();
  };

  const handleFilterChange = (key: keyof TicketListParams, value: any) => {
    setParams({ [key]: value || undefined, page: 1 });
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    { title: '标题', dataIndex: 'title', key: 'title', ellipsis: true },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: TicketStatus) => <StatusTag status={status} />,
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      width: 80,
      render: (priority: TicketPriority) => <PriorityTag priority={priority} />,
    },
    {
      title: '负责人',
      dataIndex: ['assignee', 'name'],
      key: 'assignee',
      width: 100,
      render: (name: string) => name || '-',
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 170,
      render: (date: string) => new Date(date).toLocaleString('zh-CN'),
    },
    {
      title: '操作',
      key: 'actions',
      width: 180,
      render: (_: any, record: Ticket) => (
        <Space>
          <Button type="link" size="small" onClick={() => window.open(`/tickets/${record.id}`, '_blank')}>
            查看
          </Button>
          <Button type="link" size="small" onClick={() => handleEdit(record)}>
            编辑
          </Button>
          <Popconfirm title="确认删除该工单？" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" size="small" danger>
              删除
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
          <h2 style={{ margin: 0 }}>工单列表</h2>
        </Col>
        <Col>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            创建工单
          </Button>
        </Col>
      </Row>

      <Card size="small" style={{ marginBottom: 16 }}>
        <Row gutter={[12, 12]}>
          <Col>
            <Select
              placeholder="状态"
              allowClear
              style={{ width: 110 }}
              value={params.status}
              onChange={(v) => handleFilterChange('status', v)}
            >
              <Select.Option value="open">待处理</Select.Option>
              <Select.Option value="in_progress">进行中</Select.Option>
              <Select.Option value="resolved">已解决</Select.Option>
              <Select.Option value="closed">已关闭</Select.Option>
            </Select>
          </Col>
          <Col>
            <Select
              placeholder="优先级"
              allowClear
              style={{ width: 110 }}
              value={params.priority}
              onChange={(v) => handleFilterChange('priority', v)}
            >
              <Select.Option value="low">低</Select.Option>
              <Select.Option value="medium">中</Select.Option>
              <Select.Option value="high">高</Select.Option>
              <Select.Option value="critical">紧急</Select.Option>
            </Select>
          </Col>
          <Col>
            <Select
              placeholder="负责人"
              allowClear
              style={{ width: 130 }}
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
              placeholder="排序"
              style={{ width: 120 }}
              value={params.sort_order}
              onChange={(v) => setParams({ sort_order: v, page: 1 })}
            >
              <Select.Option value="desc">最新优先</Select.Option>
              <Select.Option value="asc">最早优先</Select.Option>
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
        locale={{ emptyText: '暂无工单' }}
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
