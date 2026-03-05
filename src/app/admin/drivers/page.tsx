'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { App, Button, Modal, Space, Table, Tag, Typography } from 'antd';
import { DeleteOutlined, EditOutlined, EyeOutlined } from '@ant-design/icons';
import { AdminListLayout } from '@/shared/ui/admin/AdminListLayout';
import { useLocalAdminEntity } from '@/shared/hooks/useLocalAdminEntity';
import type { LocalDriver } from '@/lib/localAdminStore';

const { Text, Title } = Typography;

const statusColor: Record<LocalDriver['status'], string> = {
  active: 'green',
  on_leave: 'orange',
  inactive: 'default',
};

const statusLabel: Record<LocalDriver['status'], string> = {
  active: 'Активен',
  on_leave: 'В отпуске',
  inactive: 'Не активен',
};

const AdminDriversPage = () => {
  const router = useRouter();
  const { message, modal } = App.useApp();
  const { items, removeItem, isLoading } = useLocalAdminEntity('drivers');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewItem, setPreviewItem] = useState<LocalDriver | null>(null);

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return items;
    const q = searchQuery.toLowerCase();
    return items.filter((item) =>
      item.fullName.toLowerCase().includes(q) ||
      item.phone.toLowerCase().includes(q) ||
      item.licenseNumber.toLowerCase().includes(q)
    );
  }, [items, searchQuery]);

  const handleDelete = (id: string) => {
    modal.confirm({
      title: 'Удалить водителя?',
      content: 'Это действие нельзя отменить.',
      okText: 'Удалить',
      okType: 'danger',
      cancelText: 'Отмена',
      onOk: () => {
        removeItem(id);
        message.success('Водитель удален');
      },
    });
  };

  const columns = [
    {
      title: 'Водитель',
      dataIndex: 'fullName',
      key: 'fullName',
      render: (text: string, record: LocalDriver) => (
        <div>
          <div style={{ fontWeight: 600 }}>{text}</div>
          <Text type="secondary">{record.phone}</Text>
        </div>
      ),
    },
    {
      title: 'Удостоверение',
      dataIndex: 'licenseNumber',
      key: 'licenseNumber',
    },
    {
      title: 'Статус',
      key: 'status',
      render: (_: unknown, record: LocalDriver) => (
        <Tag color={statusColor[record.status]}>{statusLabel[record.status]}</Tag>
      ),
    },
    {
      title: 'Действия',
      key: 'actions',
      render: (_: unknown, record: LocalDriver) => (
        <Space>
          <Button type="text" icon={<EyeOutlined />} onClick={() => setPreviewItem(record)} />
          <Button type="text" icon={<EditOutlined />} onClick={() => router.push(`/admin/drivers/${record.id}`)} />
          <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record.id)} />
        </Space>
      ),
    },
  ];

  return (
    <>
      <AdminListLayout
        title="Водители"
        subtitle="Управление водителями"
        addHref="/admin/drivers/+"
        addLabel="Добавить водителя"
        searchPlaceholder="Поиск по ФИО, телефону"
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        stats={[
          { title: 'Всего', value: items.length, icon: <span>🧑‍✈️</span> },
          { title: 'Активные', value: items.filter((item) => item.status === 'active').length, icon: <span>✅</span> },
          { title: 'В отпуске', value: items.filter((item) => item.status === 'on_leave').length, icon: <span>🌴</span> },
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
        title="Просмотр водителя"
        open={!!previewItem}
        onCancel={() => setPreviewItem(null)}
        footer={null}
      >
        {previewItem && (
          <Space direction="vertical" size={8} style={{ width: '100%' }}>
            <Title level={4}>{previewItem.fullName}</Title>
            <Text>Телефон: {previewItem.phone}</Text>
            <Text>Удостоверение: {previewItem.licenseNumber}</Text>
            {previewItem.assignedBus && <Text>Назначенный автобус: {previewItem.assignedBus}</Text>}
            <Tag color={statusColor[previewItem.status]}>{statusLabel[previewItem.status]}</Tag>
          </Space>
        )}
      </Modal>
    </>
  );
};

export default AdminDriversPage;
