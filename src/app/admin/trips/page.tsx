'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { App, Button, Modal, Space, Table, Tag, Typography } from 'antd';
import { CalendarOutlined, DeleteOutlined, EditOutlined, EyeOutlined } from '@ant-design/icons';
import { AdminListLayout } from '@/shared/ui/admin/AdminListLayout';
import { useLocalAdminEntity } from '@/shared/hooks/useLocalAdminEntity';
import type { LocalTrip } from '@/lib/localAdminStore';

const { Text, Title } = Typography;

const statusColor: Record<LocalTrip['status'], string> = {
  scheduled: 'green',
  delayed: 'orange',
  cancelled: 'red',
};

const statusLabel: Record<LocalTrip['status'], string> = {
  scheduled: 'Запланирован',
  delayed: 'Задержан',
  cancelled: 'Отменен',
};

const AdminTripsPage = () => {
  const router = useRouter();
  const { message, modal } = App.useApp();
  const { items, removeItem, isLoading } = useLocalAdminEntity('trips');
  const { items: buses } = useLocalAdminEntity('buses');
  const { items: drivers } = useLocalAdminEntity('drivers');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewItem, setPreviewItem] = useState<LocalTrip | null>(null);

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return items;
    const q = searchQuery.toLowerCase();
    return items.filter((item) =>
      item.routeNumber.toLowerCase().includes(q) ||
      item.from.toLowerCase().includes(q) ||
      item.to.toLowerCase().includes(q)
    );
  }, [items, searchQuery]);

  const handleDelete = (id: string) => {
    modal.confirm({
      title: 'Удалить рейс?',
      content: 'Это действие нельзя отменить.',
      okText: 'Удалить',
      okType: 'danger',
      cancelText: 'Отмена',
      onOk: () => {
        removeItem(id);
        message.success('Рейс удален');
      },
    });
  };

  const columns = [
    {
      title: 'Рейс',
      dataIndex: 'routeNumber',
      key: 'routeNumber',
      render: (text: string, record: LocalTrip) => (
        <div>
          <div style={{ fontWeight: 600 }}>{text}</div>
          <Text type="secondary">{record.from} → {record.to}</Text>
        </div>
      ),
    },
    {
      title: 'Отправление',
      dataIndex: 'departureTime',
      key: 'departureTime',
      render: (value: string) => (
        <Space size={4}>
          <CalendarOutlined />
          {new Date(value).toLocaleString('ru-RU')}
        </Space>
      ),
    },
    {
      title: 'Стоимость',
      dataIndex: 'price',
      key: 'price',
      render: (value: number) => `${value} ₽`,
    },
    {
      title: 'Автобус',
      key: 'bus',
      render: (_: unknown, record: LocalTrip) => {
        const bus = buses.find((item) => item.id === record.busId);
        return bus ? `${bus.fleetNumber} · ${bus.model}` : '—';
      },
    },
    {
      title: 'Водитель',
      key: 'driver',
      render: (_: unknown, record: LocalTrip) => {
        const driver = drivers.find((item) => item.id === record.driverId);
        return driver ? driver.fullName : '—';
      },
    },
    {
      title: 'Статус',
      key: 'status',
      render: (_: unknown, record: LocalTrip) => (
        <Tag color={statusColor[record.status]}>{statusLabel[record.status]}</Tag>
      ),
    },
    {
      title: 'Действия',
      key: 'actions',
      render: (_: unknown, record: LocalTrip) => (
        <Space>
          <Button type="text" icon={<EyeOutlined />} onClick={() => setPreviewItem(record)} />
          <Button type="text" icon={<EditOutlined />} onClick={() => router.push(`/admin/trips/${record.id}`)} />
          <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record.id)} />
        </Space>
      ),
    },
  ];

  return (
    <>
      <AdminListLayout
        title="Рейсы"
        subtitle="Управление рейсами"
        addHref="/admin/trips/+"
        addLabel="Добавить рейс"
        searchPlaceholder="Поиск по номеру рейса, направлениям"
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        stats={[
          { title: 'Всего', value: items.length, icon: <CalendarOutlined /> },
          { title: 'Запланировано', value: items.filter((item) => item.status === 'scheduled').length, icon: <CalendarOutlined /> },
          { title: 'Задержаны', value: items.filter((item) => item.status === 'delayed').length, icon: <CalendarOutlined /> },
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
        title="Просмотр рейса"
        open={!!previewItem}
        onCancel={() => setPreviewItem(null)}
        footer={null}
      >
        {previewItem && (
          <Space direction="vertical" size={8} style={{ width: '100%' }}>
            <Title level={4}>{previewItem.routeNumber}</Title>
            <Text>Маршрут: {previewItem.from} → {previewItem.to}</Text>
            <Text>Отправление: {new Date(previewItem.departureTime).toLocaleString('ru-RU')}</Text>
            <Text>Прибытие: {new Date(previewItem.arrivalTime).toLocaleString('ru-RU')}</Text>
            <Text>Стоимость: {previewItem.price} ₽</Text>
            <Text>Автобус: {buses.find((item) => item.id === previewItem.busId)?.fleetNumber || '—'}</Text>
            <Text>Водитель: {drivers.find((item) => item.id === previewItem.driverId)?.fullName || '—'}</Text>
            {previewItem.stops.length > 0 && (
              <div>
                <Text strong>Остановки:</Text>
                <ul style={{ paddingLeft: 18, marginTop: 6 }}>
                  {previewItem.stops.map((stop, index) => (
                    <li key={`${stop.name}-${index}`}>
                      {stop.name} · {new Date(stop.time).toLocaleString('ru-RU')} · {stop.durationMinutes} мин
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <Tag color={statusColor[previewItem.status]}>{statusLabel[previewItem.status]}</Tag>
          </Space>
        )}
      </Modal>
    </>
  );
};

export default AdminTripsPage;
