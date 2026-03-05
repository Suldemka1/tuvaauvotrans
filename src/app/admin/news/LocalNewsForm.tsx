'use client';

import { FC } from 'react';
import { Button, DatePicker, Form, Input, Select, Space, Switch } from 'antd';
import dayjs from 'dayjs';
import { AdminFormLayout } from '@/shared/ui/admin/AdminFormLayout';
import { RichTextEditor } from '@/shared/RichTextEditor';

const { TextArea } = Input;

export interface LocalNewsFormValues {
  title: string;
  summary: string;
  content: string;
  author: string;
  publishDate: string;
  isPremium: boolean;
  tags: string[];
  status: 'draft' | 'published';
}

interface LocalNewsFormProps {
  title: string;
  subtitle: string;
  initialValues: LocalNewsFormValues;
  onSubmit: (values: LocalNewsFormValues) => void;
  onCancel: () => void;
  loading?: boolean;
}

const LocalNewsForm: FC<LocalNewsFormProps> = ({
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
        onFinish={(values) => {
          const publishDate = values.publishDate?.toISOString?.() || initialValues.publishDate;
          onSubmit({
            ...values,
            publishDate,
          });
        }}
        initialValues={{
          ...initialValues,
          publishDate: initialValues.publishDate ? dayjs(initialValues.publishDate) : dayjs(),
          tags: initialValues.tags ?? [],
          status: initialValues.status ?? 'published',
        }}
        size="large"
      >
        <Form.Item name="title" label="Заголовок" rules={[{ required: true, message: 'Введите заголовок' }]}>
          <Input placeholder="Заголовок новости" />
        </Form.Item>
        <Form.Item name="summary" label="Краткое описание" rules={[{ required: true, message: 'Введите описание' }]}>
          <TextArea rows={3} placeholder="Краткое описание" />
        </Form.Item>
        <Form.Item name="content" label="Содержание" rules={[{ required: true, message: 'Введите содержание' }]}>
          <RichTextEditor
            value={form.getFieldValue('content') || ''}
            onChange={(value) => form.setFieldValue('content', value)}
          />
        </Form.Item>
        <Form.Item name="author" label="Автор" rules={[{ required: true, message: 'Введите автора' }]}>
          <Input placeholder="Администратор" />
        </Form.Item>
        <Form.Item name="publishDate" label="Дата публикации" rules={[{ required: true, message: 'Выберите дату' }]}>
          <DatePicker showTime style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="tags" label="Теги">
          <Select mode="tags" placeholder="Добавьте теги" />
        </Form.Item>
        <Form.Item name="status" label="Статус" rules={[{ required: true, message: 'Выберите статус' }]}> 
          <Select
            options={[
              { value: 'published', label: 'Опубликована' },
              { value: 'draft', label: 'Черновик' },
            ]}
          />
        </Form.Item>
        <Form.Item>
          <Space>
            <Button size="large" onClick={onCancel}>
              Отмена
            </Button>
            <Button type="primary" htmlType="submit" size="large" loading={loading}>
              {loading ? 'Сохранение...' : 'Сохранить'}
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </AdminFormLayout>
  );
};

export default LocalNewsForm;
