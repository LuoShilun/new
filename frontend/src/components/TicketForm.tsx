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
      if (err.errorFields) return; // 表单验证错误，不提示
      message.error(err.message || '操作失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={editingTicket ? '编辑工单' : '创建工单'}
      open={open}
      onOk={handleOk}
      onCancel={onClose}
      confirmLoading={loading}
      destroyOnClose
      width={560}
    >
      <Form form={form} layout="vertical" initialValues={{ priority: 'medium', status: 'open' }}>
        <Form.Item name="title" label="标题" rules={[{ required: true, message: '请输入标题' }]}>
          <Input placeholder="请输入工单标题" />
        </Form.Item>
        <Form.Item name="description" label="描述">
          <Input.TextArea rows={3} placeholder="可选，输入工单描述" />
        </Form.Item>
        {editingTicket && (
          <Form.Item name="status" label="状态" rules={[{ required: true }]}>
            <Select>
              <Select.Option value="open">待处理</Select.Option>
              <Select.Option value="in_progress">进行中</Select.Option>
              <Select.Option value="resolved">已解决</Select.Option>
              <Select.Option value="closed">已关闭</Select.Option>
            </Select>
          </Form.Item>
        )}
        <Form.Item name="priority" label="优先级" rules={[{ required: true }]}>
          <Select>
            <Select.Option value="low">低</Select.Option>
            <Select.Option value="medium">中</Select.Option>
            <Select.Option value="high">高</Select.Option>
            <Select.Option value="critical">紧急</Select.Option>
          </Select>
        </Form.Item>
        <Form.Item name="assignee_id" label="负责人">
          <Select allowClear placeholder="选择负责人">
            {users.map((u) => (
              <Select.Option key={u.id} value={u.id}>
                {u.name}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item
          name="due_date"
          label="截止日期"
          rules={[
            {
              validator: (_, value) => {
                if (value && value.isBefore(dayjs().startOf('day'))) {
                  return Promise.reject(new Error('截止日期不能早于今天'));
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
