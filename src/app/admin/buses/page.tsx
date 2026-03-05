'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { App, Button, Modal, Space, Table, Tag, Typography } from 'antd';
import { DeleteOutlined, EditOutlined, EyeOutlined } from '@ant-design/icons';
import { AdminListLayout } from '@/shared/ui/admin/AdminListLayout';
import { useLocalAdminEntity } from '@/shared/hooks/useLocalAdminEntity';
import type { LocalBus } from '@/lib/localAdminStore';

const { Text, Title } = Typography;

const statusColor: Record<LocalBus['status'], string> = {
  active: 'green',
  maintenance: 'orange',
  inactive: 'default',
};

const statusLabel: Record<LocalBus['status'], string> = {
  active: 'Активен',
  maintenance: 'На обслуживании',
  inactive: 'Не активен',
};

const AdminBusesPage = () => {
  const router = useRouter();
  const { message, modal } = App.useApp();
  const { items, removeItem, isLoading } = useLocalAdminEntity('buses');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewItem, setPreviewItem] = useState<LocalBus | null>(null);

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return items;
    const q = searchQuery.toLowerCase();
    return items.filter((item) =>
      item.fleetNumber.toLowerCase().includes(q) ||
      item.model.toLowerCase().includes(q) ||
      item.plateNumber.toLowerCase().includes(q)
    );
  }, [items, searchQuery]);

  const handleDelete = (id: string) => {
    modal.confirm({
      title: 'Удалить автобус?',
      content: 'Это действие нельзя отменить.',
      okText: 'Удалить',
      okType: 'danger',
      cancelText: 'Отмена',
      onOk: () => {
        removeItem(id);
        message.success('Автобус удален');
      },
    });
  };

  const columns = [
    {
      title: 'Автобус',
      dataIndex: 'fleetNumber',
      key: 'fleetNumber',
      render: (text: string, record: LocalBus) => (
        <div>
          <div style={{ fontWeight: 600 }}>{text}</div>
          <Text type="secondary">{record.model}</Text>
        </div>
      ),
    },
    {
      title: 'Госномер',
      dataIndex: 'plateNumber',
      key: 'plateNumber',
    },
    {
      title: 'Места',
      dataIndex: 'seats',
      key: 'seats',
    },
    {
      title: 'Статус',
      key: 'status',
      render: (_: unknown, record: LocalBus) => (
        <Tag color={statusColor[record.status]}>{statusLabel[record.status]}</Tag>
      ),
    },
    {
      title: 'Действия',
      key: 'actions',
      render: (_: unknown, record: LocalBus) => (
        <Space>
          <Button type="text" icon={<EyeOutlined />} onClick={() => setPreviewItem(record)} />
          <Button type="text" icon={<EditOutlined />} onClick={() => router.push(`/admin/buses/${record.id}`)} />
          <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record.id)} />
        </Space>
      ),
    },
  ];

  return (
    <>
      <AdminListLayout
        title="Автобусы"
        subtitle="Управление автобусами"
        addHref="/admin/buses/+"
        addLabel="Добавить автобус"
        searchPlaceholder="Поиск по номеру или модели"
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        stats={[
          { title: 'Всего', value: items.length, icon: <span>🚌</span> },
          { title: 'Активные', value: items.filter((item) => item.status === 'active').length, icon: <span>✅</span> },
          { title: 'На обслуживании', value: items.filter((item) => item.status === 'maintenance').length, icon: <span>🛠️</span> },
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
        title="Просмотр автобуса"
        open={!!previewItem}
        onCancel={() => setPreviewItem(null)}
        footer={null}
      >
        {previewItem && (
          <Space direction="vertical" size={8} style={{ width: '100%' }}>
            <Title level={4}>{previewItem.fleetNumber}</Title>
            <Text>Модель: {previewItem.model}</Text>
            <Text>Госномер: {previewItem.plateNumber}</Text>
            <Text>Количество мест: {previewItem.seats}</Text>
            {previewItem.assignedRoute && <Text>Назначенный рейс: {previewItem.assignedRoute}</Text>}
            <Tag color={statusColor[previewItem.status]}>{statusLabel[previewItem.status]}</Tag>
          </Space>
        )}
      </Modal>
    </>
  );
};

export default AdminBusesPage;
