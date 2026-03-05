'use client';

import { FC } from 'react';
import { Button, Form, Input, Select, Space } from 'antd';
import { AdminFormLayout } from '@/shared/ui/admin/AdminFormLayout';

export interface LocalDriverFormValues {
  fullName: string;
  phone: string;
  licenseNumber: string;
  status: 'active' | 'on_leave' | 'inactive';
  assignedBus?: string;
}

interface LocalDriverFormProps {
  title: string;
  subtitle: string;
  initialValues: LocalDriverFormValues;
  onSubmit: (values: LocalDriverFormValues) => void;
  onCancel: () => void;
  loading?: boolean;
}

const LocalDriverForm: FC<LocalDriverFormProps> = ({
  title,
  subtitle,
  initialValues,
  onSubmit,
  onCancel,
  loading = false,
}) => {
  const [form] = Form.useForm();

  return (
    <AdminFormLayout title={title} subtitle={subtitle} onBack={onCancel}>
      <Form
        form={form}
        layout="vertical"
        onFinish={(values) => onSubmit({
          ...values,
          assignedBus: values.assignedBus || '',
        })}
        initialValues={initialValues}
        size="large"
      >
        <Form.Item name="fullName" label="ФИО" rules={[{ required: true, message: 'Введите ФИО' }]}>
          <Input placeholder="Салчак Ооржак" />
        </Form.Item>
        <Form.Item name="phone" label="Телефон" rules={[{ required: true, message: 'Введите телефон' }]}>
          <Input placeholder="+7 (999) 000-00-00" />
        </Form.Item>
        <Form.Item name="licenseNumber" label="Номер удостоверения" rules={[{ required: true, message: 'Введите номер удостоверения' }]}>
          <Input placeholder="77AA123456" />
        </Form.Item>
        <Form.Item name="assignedBus" label="Назначенный автобус">
          <Input placeholder="A-12" />
        </Form.Item>
        <Form.Item name="status" label="Статус" rules={[{ required: true, message: 'Выберите статус' }]}>
          <Select
            options={[
              { value: 'active', label: 'Активен' },
              { value: 'on_leave', label: 'В отпуске' },
              { value: 'inactive', label: 'Не активен' },
            ]}
          />
        </Form.Item>
        <Form.Item>
          <Space>
            <Button size="large" onClick={onCancel}>Отмена</Button>
            <Button type="primary" htmlType="submit" size="large" loading={loading}>
              {loading ? 'Сохранение...' : 'Сохранить'}
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </AdminFormLayout>
  );
};

export default LocalDriverForm;
