'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  App,
  Button,
  Modal,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd';
import { CalendarOutlined, DeleteOutlined, EditOutlined, EyeOutlined, PlusOutlined, StarOutlined } from '@ant-design/icons';
import { AdminListLayout } from '@/shared/ui/admin/AdminListLayout';
import { useLocalAdminEntity } from '@/shared/hooks/useLocalAdminEntity';
import type { LocalNews } from '@/lib/localAdminStore';

const { Text, Title } = Typography;

const AdminNewsPage = () => {
  const router = useRouter();
  const { message, modal } = App.useApp();
  const { items, removeItem, isLoading } = useLocalAdminEntity('news');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewItem, setPreviewItem] = useState<LocalNews | null>(null);

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return items;
    const q = searchQuery.toLowerCase();
    return items.filter((item) =>
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.content.toLowerCase().includes(q) ||
      item.author.toLowerCase().includes(q) ||
      item.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }, [items, searchQuery]);

  const handleDelete = (id: string) => {
    modal.confirm({
      title: 'Удалить новость?',
      content: 'Это действие нельзя отменить.',
      okText: 'Удалить',
      okType: 'danger',
      cancelText: 'Отмена',
      onOk: () => {
        removeItem(id);
        message.success('Новость удалена');
      },
    });
  };

  const columns = [
    {
      title: 'Заголовок',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: LocalNews) => (
        <div>
          <div style={{ fontWeight: 600 }}>{text}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.summary.length > 100 ? `${record.summary.slice(0, 100)}...` : record.summary}
          </Text>
          <div style={{ marginTop: 8 }}>
            {record.tags.slice(0, 3).map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
            {record.tags.length > 3 && <Tag>+{record.tags.length - 3}</Tag>}
          </div>
        </div>
      ),
    },
    {
      title: 'Автор',
      dataIndex: 'author',
      key: 'author',
    },
    {
      title: 'Дата',
      dataIndex: 'publishDate',
      key: 'publishDate',
      render: (value: string) => (
        <Space size={4}>
          <CalendarOutlined />
          {new Date(value).toLocaleString('ru-RU')}
        </Space>
      ),
    },
    {
      title: 'Статус',
      key: 'status',
      render: (_: unknown, record: LocalNews) => (
        <Space direction="vertical" size={4}>
          <Tag color={record.status === 'published' ? 'green' : 'orange'}>
            {record.status === 'published' ? 'Опубликована' : 'Черновик'}
          </Tag>
        </Space>
      ),
    },
    {
      title: 'Действия',
      key: 'actions',
      render: (_: unknown, record: LocalNews) => (
        <Space>
          <Button type="text" icon={<EyeOutlined />} onClick={() => setPreviewItem(record)} />
          <Button type="text" icon={<EditOutlined />} onClick={() => router.push(`/admin/news/${record.id}`)} />
          <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record.id)} />
        </Space>
      ),
    },
  ];

  return (
    <>
      <AdminListLayout
        title="Новости"
        subtitle="Управление новостями"
        addHref="/admin/news/+"
        addLabel="Добавить новость"
        searchPlaceholder="Поиск по заголовку, автору, тегам"
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        stats={[
          { title: 'Всего', value: items.length, icon: <PlusOutlined /> },
          { title: 'Опубликовано', value: items.filter((item) => item.status === 'published').length, icon: <CalendarOutlined /> },
        ]}
      >
        <Table
          columns={columns}
          dataSource={filteredItems}
          rowKey="id"
          loading={isLoading}
          pagination={{ pageSize: 10, showSizeChanger: true }}
        />
      </AdminListLayout>

      <Modal
        title="Просмотр новости"
        open={!!previewItem}
        onCancel={() => setPreviewItem(null)}
        footer={null}
        width={800}
      >
        {previewItem && (
          <div>
            <Title level={4}>{previewItem.title}</Title>
            <Text type="secondary" style={{ display: 'block', marginBottom: 12 }}>
              {previewItem.summary}
            </Text>
            <Space direction="vertical" size={6} style={{ marginBottom: 12 }}>
              <Text>Автор: {previewItem.author}</Text>
              <Text>Дата: {new Date(previewItem.publishDate).toLocaleString('ru-RU')}</Text>
            </Space>
            <div style={{ whiteSpace: 'pre-wrap' }}>{previewItem.content}</div>
          </div>
        )}
      </Modal>
    </>
  );
};

export default AdminNewsPage;
