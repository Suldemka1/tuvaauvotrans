'use client';

import { FC } from 'react';
import { Button, DatePicker, Form, Input, Space } from 'antd';
import dayjs from 'dayjs';
import { AdminFormLayout } from '@/shared/ui/admin/AdminFormLayout';
import { RichTextEditor } from '@/shared/RichTextEditor';

const { TextArea } = Input;

export interface LocalArticleFormValues {
  title: string;
  summary: string;
  content: string;
  author: string;
  publishDate: string;
}

interface LocalArticleFormProps {
  title: string;
  subtitle: string;
  initialValues: LocalArticleFormValues;
  onSubmit: (values: LocalArticleFormValues) => void;
  onCancel: () => void;
  loading?: boolean;
}

const LocalArticleForm: FC<LocalArticleFormProps> = ({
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
        }}
        size="large"
      >
        <Form.Item name="title" label="Заголовок" rules={[{ required: true, message: 'Введите заголовок' }]}>
          <Input placeholder="Заголовок статьи" />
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
          <Input placeholder="Редакция" />
        </Form.Item>
        <Form.Item name="publishDate" label="Дата публикации" rules={[{ required: true, message: 'Выберите дату' }]}>
          <DatePicker showTime style={{ width: '100%' }} />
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

export default LocalArticleForm;
