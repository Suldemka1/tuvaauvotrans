'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { App, Button, Modal, Space, Table, Tag, Typography } from 'antd';
import { DeleteOutlined, EditOutlined, EyeOutlined } from '@ant-design/icons';
import { AdminListLayout } from '@/shared/ui/admin/AdminListLayout';
import { useLocalAdminEntity } from '@/shared/hooks/useLocalAdminEntity';
import type { LocalService } from '@/lib/localAdminStore';

const { Text, Title } = Typography;

const statusColor: Record<LocalService['status'], string> = {
  active: 'green',
  inactive: 'default',
};

const statusLabel: Record<LocalService['status'], string> = {
  active: 'Активен',
  inactive: 'Не активен',
};

const AdminServicesPage = () => {
  const router = useRouter();
  const { message, modal } = App.useApp();
  const { items, removeItem, isLoading } = useLocalAdminEntity('services');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewItem, setPreviewItem] = useState<LocalService | null>(null);

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return items;
    const q = searchQuery.toLowerCase();
    return items.filter((item) =>
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q)
    );
  }, [items, searchQuery]);

  const handleDelete = (id: string) => {
    modal.confirm({
      title: 'Удалить сервис?',
      content: 'Это действие нельзя отменить.',
      okText: 'Удалить',
      okType: 'danger',
      cancelText: 'Отмена',
      onOk: () => {
        removeItem(id);
        message.success('Сервис удален');
      },
    });
  };

  const columns = [
    {
      title: 'Сервис',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: LocalService) => (
        <div>
          <div style={{ fontWeight: 600 }}>{text}</div>
          <Text type="secondary">{record.description}</Text>
        </div>
      ),
    },
    {
      title: 'Стоимость',
      dataIndex: 'price',
      key: 'price',
      render: (value: number) => `${value} ₽`,
    },
    {
      title: 'Статус',
      key: 'status',
      render: (_: unknown, record: LocalService) => (
        <Tag color={statusColor[record.status]}>{statusLabel[record.status]}</Tag>
      ),
    },
    {
      title: 'Действия',
      key: 'actions',
      render: (_: unknown, record: LocalService) => (
        <Space>
          <Button type="text" icon={<EyeOutlined />} onClick={() => setPreviewItem(record)} />
          <Button type="text" icon={<EditOutlined />} onClick={() => router.push(`/admin/services/${record.id}`)} />
          <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record.id)} />
        </Space>
      ),
    },
  ];

  return (
    <>
      <AdminListLayout
        title="Сервисы"
        subtitle="Управление сервисами"
        addHref="/admin/services/+"
        addLabel="Добавить сервис"
        searchPlaceholder="Поиск по названию"
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        stats={[
          { title: 'Всего', value: items.length, icon: <span>🛠️</span> },
          { title: 'Активные', value: items.filter((item) => item.status === 'active').length, icon: <span>✅</span> },
          { title: 'Не активные', value: items.filter((item) => item.status === 'inactive').length, icon: <span>⏸️</span> },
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
        title="Просмотр сервиса"
        open={!!previewItem}
        onCancel={() => setPreviewItem(null)}
        footer={null}
      >
        {previewItem && (
          <Space direction="vertical" size={8} style={{ width: '100%' }}>
            <Title level={4}>{previewItem.title}</Title>
            <Text>{previewItem.description}</Text>
            <Text>Стоимость: {previewItem.price} ₽</Text>
            <Tag color={statusColor[previewItem.status]}>{statusLabel[previewItem.status]}</Tag>
          </Space>
        )}
      </Modal>
    </>
  );
};

export default AdminServicesPage;
