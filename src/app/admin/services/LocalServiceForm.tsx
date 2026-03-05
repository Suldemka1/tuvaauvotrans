'use client';

import { FC } from 'react';
import { Button, Form, Input, InputNumber, Select, Space } from 'antd';
import { AdminFormLayout } from '@/shared/ui/admin/AdminFormLayout';

const { TextArea } = Input;

export interface LocalServiceFormValues {
  title: string;
  description: string;
  price: number;
  status: 'active' | 'inactive';
}

interface LocalServiceFormProps {
  title: string;
  subtitle: string;
  initialValues: LocalServiceFormValues;
  onSubmit: (values: LocalServiceFormValues) => void;
  onCancel: () => void;
  loading?: boolean;
}

const LocalServiceForm: FC<LocalServiceFormProps> = ({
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
          price: Number(values.price || 0),
        })}
        initialValues={initialValues}
        size="large"
      >
        <Form.Item name="title" label="Название" rules={[{ required: true, message: 'Введите название' }]}>
          <Input placeholder="Онлайн-покупка билетов" />
        </Form.Item>
        <Form.Item name="description" label="Описание" rules={[{ required: true, message: 'Введите описание' }]}>
          <TextArea rows={4} placeholder="Описание сервиса" />
        </Form.Item>
        <Form.Item name="price" label="Стоимость" rules={[{ required: true, message: 'Укажите стоимость' }]}>
          <InputNumber min={0} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="status" label="Статус" rules={[{ required: true, message: 'Выберите статус' }]}>
          <Select
            options={[
              { value: 'active', label: 'Активен' },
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

export default LocalServiceForm;
