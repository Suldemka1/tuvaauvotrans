'use client';

import { FC, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Table, Button, Space, Tag, Typography, message, Empty, Tooltip, Popconfirm } from 'antd';
import {
  SearchOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
  StarOutlined,
  CalendarOutlined,
  TagOutlined,
} from '@ant-design/icons';
import { Event as EventModel, EventModel as EventUtils } from '@/models';
import { useEventStore } from '@/stores/eventStore';
import { AdminListLayout } from '@/shared/ui/admin/AdminListLayout';
import httpClient from '@/lib/httpClient';
import { API_ENDPOINTS } from '@/config/api';

const { Text } = Typography;

interface Props {
  items: EventModel[];
}

const EventsClient: FC<Props> = ({ items }) => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [data, setData] = useState<EventModel[]>(items || []);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const deleteEvent = useEventStore((state) => state.delete);

  useEffect(() => {
    setData(items || []);
  }, [items]);

  const filteredEvents = useMemo(() => {
    if (!searchQuery.trim()) return data;
    const q = searchQuery.toLowerCase();
    return data.filter((event: EventModel) =>
      event.name.toLowerCase().includes(q) ||
      event.description.toLowerCase().includes(q) ||
      (event.category && event.category.toLowerCase().includes(q)) ||
      event.tags.some((tag: string) => tag.toLowerCase().includes(q))
    );
  }, [data, searchQuery]);

  const handleToggleActive = async (record: EventModel) => {
    if (!record?.id) return;
    const nextVisibility = !record.isActive;
    setUpdatingId(record.id);
    try {
      const endpoint = API_ENDPOINTS.TICKETING.EVENTS.UPDATE_VISIBILITY(record.id);
      const response = await httpClient.patch(endpoint, { visibility: nextVisibility });
      const updatedRaw = response?.data ?? response;
      const updatedEvent = EventUtils.fromJson(updatedRaw);

      setData((prev) =>
        prev.map((item) => (item.id === record.id ? { ...item, ...updatedEvent } : item))
      );
      message.success(nextVisibility ? 'Событие стало видимым' : 'Событие скрыто');
    } catch (error: any) {
      console.error('Ошибка при обновлении видимости события:', error);
      const apiMessage =
        error?.response?.data?.message ||
        error?.message ||
        'Не удалось обновить видимость';
      message.error(apiMessage);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteEvent(id);
      setData((prev) => prev.filter((item) => item.id !== id));
      message.success('Событие успешно удалено');
    } catch (error) {
      console.error('Ошибка при удалении события:', error);
      message.error('Ошибка при удалении события');
    }
  };

  const columns = [
    {
      title: 'Название',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: EventModel) => (
        <div>
          <div style={{ fontWeight: 500, marginBottom: 4 }}>{text}</div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {record.description.length > 100 ? `${record.description.substring(0, 100)}...` : record.description}
          </Text>
          {record.tags.length > 0 && (
            <div style={{ marginTop: 8 }}>
              {record.tags.slice(0, 3).map((tag, index) => (
                <Tag key={index} icon={<TagOutlined />}> {tag} </Tag>
              ))}
              {record.tags.length > 3 && <Tag>+{record.tags.length - 3}</Tag>}
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Категория',
      dataIndex: 'category',
      key: 'category',
      render: (category: string) => category || 'Не указана',
    },
    {
      title: 'Даты проведения',
      dataIndex: 'schedules',
      key: 'schedules',
      render: (_: unknown, record: EventModel) => {
        if (record.schedules && Array.isArray(record.schedules) && record.schedules.length > 0) {
          const dates = record.schedules
            .map((schedule) => {
              const date = schedule.startDate ? new Date(schedule.startDate) : null;
              return date ? date.toLocaleDateString('ru-RU') : null;
            })
            .filter((d): d is string => d !== null)
            .sort();
          const uniqueDates = Array.from(new Set(dates));
          return (
            <div>
              {uniqueDates.map((date, index) => (
                <Tag key={index} icon={<CalendarOutlined />} style={{ marginBottom: 4 }}>
                  {date}
                </Tag>
              ))}
            </div>
          );
        }
        if (record.startDate) {
          return (
            <Tag icon={<CalendarOutlined />}>
              {new Date(record.startDate).toLocaleDateString('ru-RU')}
            </Tag>
          );
        }
        return <Text type="secondary">Не указана</Text>;
      },
    },
    {
      title: 'Статус',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'green' : 'red'}>{isActive ? 'Активно' : 'Неактивно'}</Tag>
      ),
    },
    {
      title: 'Рейтинг',
      dataIndex: 'rating',
      key: 'rating',
      render: (rating: number) => (
        <Space>
          <StarOutlined style={{ color: '#faad14' }} />
          <Text>{rating.toFixed(1)}</Text>
        </Space>
      ),
    },
    {
      title: 'Цена',
      dataIndex: 'price',
      key: 'price',
      render: (_: number, record: EventModel) => <Text>{EventUtils.formatPrice(record)}</Text>,
    },
    {
      title: 'Действия',
      key: 'actions',
      render: (_: unknown, record: EventModel) => (
        <Space>
          <Tooltip title={record.isActive ? 'Деактивировать' : 'Активировать'}>
            <Button
              type="text"
              icon={record.isActive ? <EyeInvisibleOutlined /> : <EyeOutlined />}
              onClick={() => handleToggleActive(record)}
              loading={updatingId === record.id}
              style={{ color: record.isActive ? '#52c41a' : '#ff4d4f' }}
            />
          </Tooltip>
          <Tooltip title="Редактировать">
            <Button type="text" icon={<EditOutlined />} onClick={() => router.push(`/ticketing/events/${record.id}/edit`)} />
          </Tooltip>
          <Popconfirm
            title="Удалить событие?"
            description="Вы уверены, что хотите удалить это событие?"
            onConfirm={() => handleDelete(record.id)}
            okText="Да"
            cancelText="Нет"
          >
            <Tooltip title="Удалить">
              <Button type="text" danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const stats = [
    { title: 'Всего', value: data?.length || 0, icon: <CalendarOutlined style={{ color: 'var(--text-primary)' }} /> },
    {
      title: 'Активные',
      value: data?.filter((item) => item.isActive).length || 0,
      icon: <EyeOutlined style={{ color: '#3f8600' }} />,
      valueStyle: { color: '#3f8600', margin: 0 },
    },
    {
      title: 'Популярные',
      value: data?.filter((item) => item.isPopular).length || 0,
      icon: <StarOutlined style={{ color: '#faad14' }} />,
      valueStyle: { color: '#faad14', margin: 0 },
    },
  ];

  return (
    <AdminListLayout
      title="События"
      subtitle="Создание событий, редактирование, управление маркетингом"
      addHref="/ticketing/events/+"
      addLabel="Добавить событие"
      searchPlaceholder="Поиск по названию, описанию, категории..."
      searchValue={searchQuery}
      onSearchChange={setSearchQuery}
      stats={stats}
    >
      {filteredEvents?.length === 0 ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={searchQuery ? 'События не найдены' : 'Нет событий'}
        >
          {!searchQuery && (
            <Link href="/ticketing/events/+">
              <Button type="primary" icon={<PlusOutlined />}>Добавить событие</Button>
            </Link>
          )}
        </Empty>
      ) : (
        <Table
          columns={columns}
          dataSource={filteredEvents}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} из ${total} событий`,
          }}
          scroll={{ x: 900 }}
        />
      )}
    </AdminListLayout>
  );
};

export default EventsClient;
