'use client';

import { FC } from 'react';
import { Button, Form, Input, InputNumber, Select, Space } from 'antd';
import { AdminFormLayout } from '@/shared/ui/admin/AdminFormLayout';

export interface LocalBusFormValues {
  fleetNumber: string;
  model: string;
  plateNumber: string;
  seats: number;
  status: 'active' | 'maintenance' | 'inactive';
  assignedRoute?: string;
}

interface LocalBusFormProps {
  title: string;
  subtitle: string;
  initialValues: LocalBusFormValues;
  onSubmit: (values: LocalBusFormValues) => void;
  onCancel: () => void;
  loading?: boolean;
}

const LocalBusForm: FC<LocalBusFormProps> = ({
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
          seats: Number(values.seats || 0),
          assignedRoute: values.assignedRoute || '',
        })}
        initialValues={initialValues}
        size="large"
      >
        <Form.Item name="fleetNumber" label="Номер автопарка" rules={[{ required: true, message: 'Введите номер автопарка' }]}>
          <Input placeholder="A-12" />
        </Form.Item>
        <Form.Item name="model" label="Модель" rules={[{ required: true, message: 'Введите модель автобуса' }]}>
          <Input placeholder="ПАЗ Вектор Next" />
        </Form.Item>
        <Form.Item name="plateNumber" label="Госномер" rules={[{ required: true, message: 'Введите госномер' }]}>
          <Input placeholder="А123ТУ17" />
        </Form.Item>
        <Form.Item name="seats" label="Количество мест" rules={[{ required: true, message: 'Укажите количество мест' }]}>
          <InputNumber min={0} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="assignedRoute" label="Назначенный рейс">
          <Input placeholder="ТТ-101" />
        </Form.Item>
        <Form.Item name="status" label="Статус" rules={[{ required: true, message: 'Выберите статус' }]}>
          <Select
            options={[
              { value: 'active', label: 'Активен' },
              { value: 'maintenance', label: 'На обслуживании' },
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

export default LocalBusForm;
