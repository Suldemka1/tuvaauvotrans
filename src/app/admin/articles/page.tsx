'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  App,
  Button,
  Modal,
  Space,
  Table,
  Typography,
} from 'antd';
import { CalendarOutlined, DeleteOutlined, EditOutlined, EyeOutlined } from '@ant-design/icons';
import { AdminListLayout } from '@/shared/ui/admin/AdminListLayout';
import { useLocalAdminEntity } from '@/shared/hooks/useLocalAdminEntity';
import type { LocalArticle } from '@/lib/localAdminStore';

const { Text, Title } = Typography;

const AdminArticlesPage = () => {
  const router = useRouter();
  const { message, modal } = App.useApp();
  const { items, removeItem, isLoading } = useLocalAdminEntity('articles');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewItem, setPreviewItem] = useState<LocalArticle | null>(null);

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return items;
    const q = searchQuery.toLowerCase();
    return items.filter((item) =>
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.content.toLowerCase().includes(q) ||
      item.author.toLowerCase().includes(q)
    );
  }, [items, searchQuery]);

  const handleDelete = (id: string) => {
    modal.confirm({
      title: 'Удалить статью?',
      content: 'Это действие нельзя отменить.',
      okText: 'Удалить',
      okType: 'danger',
      cancelText: 'Отмена',
      onOk: () => {
        removeItem(id);
        message.success('Статья удалена');
      },
    });
  };

  const columns = [
    {
      title: 'Заголовок',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: LocalArticle) => (
        <div>
          <div style={{ fontWeight: 600 }}>{text}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.summary.length > 120 ? `${record.summary.slice(0, 120)}...` : record.summary}
          </Text>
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
      title: 'Действия',
      key: 'actions',
      render: (_: unknown, record: LocalArticle) => (
        <Space>
          <Button type="text" icon={<EyeOutlined />} onClick={() => setPreviewItem(record)} />
          <Button type="text" icon={<EditOutlined />} onClick={() => router.push(`/admin/articles/${record.id}`)} />
          <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record.id)} />
        </Space>
      ),
    },
  ];

  return (
    <>
      <AdminListLayout
        title="Статьи"
        subtitle="Управление статьями"
        addHref="/admin/articles/+"
        addLabel="Добавить статью"
        searchPlaceholder="Поиск по заголовку, автору"
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        stats={[
          { title: 'Всего', value: items.length, icon: <CalendarOutlined /> },
          { title: 'Опубликовано', value: items.length, icon: <CalendarOutlined /> },
          { title: 'Черновики', value: 0, icon: <CalendarOutlined /> },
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
        title="Просмотр статьи"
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

export default AdminArticlesPage;
