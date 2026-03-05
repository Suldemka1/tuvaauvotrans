'use client';

import { FC, useMemo, useState } from 'react';
import {
  Card,
  Table,
  Button,
  Input,
  Space,
  Tag,
  Typography,
  Empty,
  Tooltip,
  Select,
} from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { Booking, BookingModel, BookingStatus, BookingType } from '@/models';

const { Title } = Typography;
const { Search } = Input;
const { Option } = Select;

type Props = {
  items: Booking[];
};

const BookingsClient: FC<Props> = ({ items }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<BookingStatus | null>(null);

  const filteredData = useMemo(() => {
    let filtered = items;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.userName.toLowerCase().includes(q) ||
          item.userEmail.toLowerCase().includes(q) ||
          (item.confirmationNumber && item.confirmationNumber.toLowerCase().includes(q))
      );
    }
    if (statusFilter) {
      filtered = filtered.filter((item) => item.status === statusFilter);
    }
    return filtered;
  }, [items, searchQuery, statusFilter]);

  const columns = [
    {
      title: 'Пользователь',
      key: 'user',
      render: (_: any, record: Booking) => (
        <div>
          <div style={{ fontWeight: 500 }}>{record.userName}</div>
          <div style={{ fontSize: '12px', color: '#999' }}>{record.userEmail}</div>
        </div>
      ),
    },
    {
      title: 'Тип',
      dataIndex: 'type',
      key: 'type',
      render: (type: BookingType, record: Booking) => (
        <Space>
          <span>{BookingModel.getTypeIcon(record)}</span>
          <span>{BookingModel.getTypeText(record)}</span>
        </Space>
      ),
    },
    {
      title: 'Статус',
      dataIndex: 'status',
      key: 'status',
      render: (status: BookingStatus, record: Booking) => (
        <Tag color={BookingModel.getStatusColor(record)}>
          {BookingModel.getStatusText(record)}
        </Tag>
      ),
    },
    {
      title: 'Даты',
      key: 'dates',
      render: (_: any, record: Booking) => BookingModel.getCheckInOutDates(record),
    },
    {
      title: 'Сумма',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      render: (amount: number, record: Booking) => BookingModel.formatTotalAmount(record),
    },
    {
      title: 'Номер бронирования',
      key: 'confirmation',
      render: (_: any, record: Booking) => BookingModel.getConfirmationInfo(record),
    },
  ];

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Title level={2}>Бронирования</Title>
      </div>

      <Card>
        <div className="mb-4 flex gap-4">
          <Search
            placeholder="Поиск по имени, email или номеру бронирования"
            allowClear
            enterButton={<SearchOutlined />}
            size="large"
            style={{ flex: 1 }}
            onSearch={setSearchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Select
            placeholder="Фильтр по статусу"
            allowClear
            style={{ width: 200 }}
            value={statusFilter}
            onChange={(value) => setStatusFilter(value || null)}
          >
            <Option value={BookingStatus.PENDING}>Ожидает</Option>
            <Option value={BookingStatus.CONFIRMED}>Подтверждено</Option>
            <Option value={BookingStatus.CANCELLED}>Отменено</Option>
            <Option value={BookingStatus.COMPLETED}>Завершено</Option>
          </Select>
        </div>

        {filteredData.length === 0 ? (
          <Empty description="Бронирования не найдены" />
        ) : (
          <Table
            columns={columns}
            dataSource={filteredData}
            rowKey="id"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => `Всего: ${total}`,
            }}
          />
        )}
      </Card>
    </div>
  );
};

export default BookingsClient;

