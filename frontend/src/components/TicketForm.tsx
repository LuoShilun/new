import { useEffect, useState } from 'react';
import { Modal, Form, Input, Select, DatePicker, App } from 'antd';
import type { Ticket, TicketPriority, User } from '../types';
import dayjs from 'dayjs';

interface Props {
  open: boolean;
  editingTicket: Ticket | null;
  users: User[];
  onClose: () => void;
  onSubmit: (values: any) => Promise<void>;
}

const TicketForm = ({ open, editingTicket, users, onClose, onSubmit }: Props) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const { message } = App.useApp();

  useEffect(() => {
    if (open) {
      if (editingTicket) {
        form.setFieldsValue({
          title: editingTicket.title,
          description: editingTicket.description,
          status: editingTicket.status,
          priority: editingTicket.priority,
          assignee_id: editingTicket.assignee?.id,
          due_date: editingTicket.due_date ? dayjs(editingTicket.due_date) : null,
        });
      } else {
        form.resetFields();
      }
    }
  }, [open, editingTicket, form]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      const payload = {
        ...values,
        due_date: values.due_date ? values.due_date.format('YYYY-MM-DD') : null,
        assignee_id: values.assignee_id ?? undefined,
      };
      await onSubmit(payload);
      onClose();
    } catch (err: any) {
      if (err.errorFields) return; // validation error
      message.error(err.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={editingTicket ? 'Edit Ticket' : 'Create Ticket'}
      open={open}
      onOk={handleOk}
      onCancel={onClose}
      confirmLoading={loading}
      destroyOnClose
      width={560}
    >
      <Form form={form} layout="vertical" initialValues={{ priority: 'medium', status: 'open' }}>
        <Form.Item name="title" label="Title" rules={[{ required: true, message: 'Title is required' }]}>
          <Input placeholder="Enter ticket title" />
        </Form.Item>
        <Form.Item name="description" label="Description">
          <Input.TextArea rows={3} placeholder="Optional description" />
        </Form.Item>
        {editingTicket && (
          <Form.Item name="status" label="Status" rules={[{ required: true }]}>
            <Select>
              <Select.Option value="open">Open</Select.Option>
              <Select.Option value="in_progress">In Progress</Select.Option>
              <Select.Option value="resolved">Resolved</Select.Option>
              <Select.Option value="closed">Closed</Select.Option>
            </Select>
          </Form.Item>
        )}
        <Form.Item name="priority" label="Priority" rules={[{ required: true }]}>
          <Select>
            <Select.Option value="low">Low</Select.Option>
            <Select.Option value="medium">Medium</Select.Option>
            <Select.Option value="high">High</Select.Option>
            <Select.Option value="critical">Critical</Select.Option>
          </Select>
        </Form.Item>
        <Form.Item name="assignee_id" label="Assignee">
          <Select allowClear placeholder="Select assignee">
            {users.map((u) => (
              <Select.Option key={u.id} value={u.id}>
                {u.name}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item
          name="due_date"
          label="Due Date"
          rules={[
            {
              validator: (_, value) => {
                if (value && value.isBefore(dayjs().startOf('day'))) {
                  return Promise.reject(new Error('Due date cannot be in the past'));
                }
                return Promise.resolve();
              },
            },
          ]}
        >
          <DatePicker style={{ width: '100%' }} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default TicketForm;
