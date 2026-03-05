'use client';

import { FC, useMemo, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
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
  Popconfirm,
  Select,
  Modal,
  Descriptions,
  App,
  Row,
  Col,
} from 'antd';
import {
  SearchOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  DeleteOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { Ticket, TicketModel, TicketStatus } from '@/models';
import ticketingService from '@/services/ticketingService';

const { Title } = Typography;
const { Search } = Input;
const { Option } = Select;

type Props = {
  items?: Ticket[];
};

const TicketsClient: FC<Props> = ({ items: initialItems = [] }) => {
  const { message } = App.useApp();
  const router = useRouter();
  const [items, setItems] = useState<Ticket[]>(initialItems);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TicketStatus | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);

  const filteredData = useMemo(() => {
    let filtered = items;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.ticketNumber.toLowerCase().includes(q) ||
          item.customerEmail?.toLowerCase().includes(q) ||
          item.customerName?.toLowerCase().includes(q) ||
          item.event?.name.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== undefined) {
      filtered = filtered.filter((item) => item.status === statusFilter);
    }
    return filtered;
  }, [items, searchQuery, statusFilter]);

  const handleRefresh = useCallback(async (page: number = 1, pageSize: number = 10) => {
    setLoading(true);
    try {
      const data = await ticketingService.getTickets({ page, limit: pageSize });
      setItems(data.tickets || []);
      setPagination(data.pagination || { page: 1, limit: 10, total: 0, totalPages: 0 });
      if (page === 1) {
        message.success('Список билетов обновлен');
      }
    } catch (error) {
      console.error('Ошибка при загрузке билетов:', error);
      message.error('Ошибка при обновлении списка билетов');
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => {
    handleRefresh();
  }, [handleRefresh]);

  const handleValidate = async (id: string) => {
    try {
      await ticketingService.validateTicket(id);
      message.success('Билет успешно валидирован');
      handleRefresh();
    } catch (error) {
      message.error('Ошибка при валидации билета');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await ticketingService.deleteTicket(id);
      message.success('Билет успешно удален');
      setItems(items.filter((item) => item.id !== id));
    } catch (error) {
      message.error('Ошибка при удалении билета');
    }
  };

  const handleViewDetails = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setDetailModalVisible(true);
  };

  const columns = [
    {
      title: 'Номер билета',
      dataIndex: 'ticketNumber',
      key: 'ticketNumber',
      render: (text: string, record: Ticket) => {
        const eventName = record.event?.name || record.event?.name || (record as any).event_title || 'Событие не указано';
        return (
          <div>
            <div style={{ fontWeight: 500 }}>{text}</div>
            <div style={{ fontSize: '12px', color: '#999' }}>
              {eventName}
            </div>
          </div>
        );
      },
    },
    {
      title: 'Покупатель',
      dataIndex: 'customerName',
      key: 'customerName',
      render: (name: string, record: Ticket) => (
        <div>
          <div>{name || 'Не указано'}</div>
          <div style={{ fontSize: '12px', color: '#999' }}>
            {record.customerEmail || ''}
          </div>
        </div>
      ),
    },
    {
      title: 'Тип',
      dataIndex: 'type',
      key: 'type',
      render: (type: string) => (
        <Tag>{TicketModel.getTypeText({ type } as Ticket)}</Tag>
      ),
    },
    {
      title: 'Место',
      dataIndex: 'seat',
      key: 'seat',
      render: (_: any, record: Ticket) => {
        if (TicketModel.hasSeat(record)) {
          return <Tag color="blue">{TicketModel.getSeatInfo(record)}</Tag>;
        }
        return <Tag>Без места</Tag>;
      },
    },
    {
      title: 'Цена',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => TicketModel.formatPrice({ price } as Ticket),
    },
    {
      title: 'Статус',
      dataIndex: 'status',
      key: 'status',
      render: (status: TicketStatus, record: Ticket) => (
        <Tag color={TicketModel.getStatusColor(record)}>
          {TicketModel.getStatusText(record)}
        </Tag>
      ),
    },
    {
      title: 'Действия',
      key: 'actions',
      render: (_: any, record: Ticket) => (
        <Space>
          <Tooltip title="Просмотр деталей">
            <Button
              type="primary"
              icon={<EyeOutlined />}
              onClick={() => handleViewDetails(record)}
            />
          </Tooltip>
          {TicketModel.isActive(record) && (
            <Tooltip title="Валидировать">
              <Popconfirm
                title="Валидировать билет?"
                description="Билет будет помечен как использованный"
                onConfirm={() => handleValidate(record.id)}
                okText="Да"
                cancelText="Нет"
              >
                <Button
                  type="default"
                  icon={<CheckCircleOutlined />}
                  style={{ color: '#52c41a' }}
                />
              </Popconfirm>
            </Tooltip>
          )}
          <Popconfirm
            title="Удалить билет?"
            description="Вы уверены, что хотите удалить этот билет?"
            onConfirm={() => handleDelete(record.id)}
            okText="Да"
            cancelText="Нет"
          >
            <Tooltip title="Удалить">
              <Button danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '16px' }}>
      <div className="mb-8">
        <Row gutter={[16, 16]} justify="space-between">
          <Col>
            <Title level={2} style={{ color: 'var(--text-primary)', margin: 0 }}>
              Управление билетами
            </Title>
          </Col>
          <Col>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => handleRefresh(pagination.page, pagination.limit)}
              loading={loading}
              size="large"
            >
              Обновить
            </Button>
          </Col>
        </Row>
      </div>

      <br></br>

      <Card className="glass-card" styles={{ body: { padding: '24px' } }}>
        <Row gutter={[16, 16]} justify={"space-between"}>
          <Col span={16}>
            <Search
              placeholder="Поиск по номеру билета, email, имени или событию"
              // allowClear
              enterButton={<SearchOutlined />}
              size="large"
              style={{ flex: 1 }}
              onSearch={setSearchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </Col>
          <Col span={8}>
            <Select
              placeholder="Фильтр по статусу"
              allowClear
              style={{ width: 200 }}
              value={statusFilter}
              onChange={(value) => setStatusFilter(value || undefined)}
            >
              <Option value={TicketStatus.ACTIVE}>Активен</Option>
              <Option value={TicketStatus.USED}>Использован</Option>
              <Option value={TicketStatus.CANCELLED}>Отменен</Option>
              <Option value={TicketStatus.EXPIRED}>Истек</Option>
              <Option value={TicketStatus.RESERVED}>Забронирован</Option>
            </Select>
          </Col>
        </Row>

        <br></br>

        {filteredData.length === 0 ? (
          <Empty description="Билеты не найдены" />
        ) : (
          <Table
            columns={columns}
            dataSource={filteredData}
            rowKey="id"
            pagination={{
              current: pagination.page,
              pageSize: pagination.limit,
              total: pagination.total,
              showSizeChanger: true,
              showTotal: (total) => `Всего: ${total}`,
              onChange: (page, pageSize) => {
                handleRefresh(page, pageSize);
              },
              onShowSizeChange: (current, size) => {
                handleRefresh(1, size);
              },
            }}
            loading={loading}
          />
        )}
      </Card>

      <Modal
        title="Детали билета"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={null}
        width={600}
      >
        {selectedTicket && (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="Номер билета">
              {selectedTicket.ticketNumber}
            </Descriptions.Item>
            <Descriptions.Item label="Событие">
              {selectedTicket.event?.name || selectedTicket.event?.name || (selectedTicket as any).event_title || 'Не указано'}
            </Descriptions.Item>
            <Descriptions.Item label="Тип">
              {TicketModel.getTypeText(selectedTicket)}
            </Descriptions.Item>
            <Descriptions.Item label="Статус">
              <Tag color={TicketModel.getStatusColor(selectedTicket)}>
                {TicketModel.getStatusText(selectedTicket)}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Покупатель">
              {selectedTicket.customerName || 'Не указано'}
            </Descriptions.Item>
            <Descriptions.Item label="Email">
              {selectedTicket.customerEmail || 'Не указано'}
            </Descriptions.Item>
            <Descriptions.Item label="Телефон">
              {selectedTicket.customerPhone || 'Не указано'}
            </Descriptions.Item>
            {TicketModel.hasSeat(selectedTicket) && (
              <Descriptions.Item label="Место">
                {TicketModel.getSeatInfo(selectedTicket)}
              </Descriptions.Item>
            )}
            <Descriptions.Item label="Цена">
              {TicketModel.formatPrice(selectedTicket)}
            </Descriptions.Item>
            <Descriptions.Item label="Дата создания">
              {new Date(selectedTicket.createdAt).toLocaleString('ru-RU')}
            </Descriptions.Item>
            {selectedTicket.validatedAt && (
              <Descriptions.Item label="Дата валидации">
                {new Date(selectedTicket.validatedAt).toLocaleString('ru-RU')}
              </Descriptions.Item>
            )}
            {selectedTicket.reservedUntil && (
              <Descriptions.Item label="Бронирование до">
                {new Date(selectedTicket.reservedUntil).toLocaleString('ru-RU')}
              </Descriptions.Item>
            )}
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default TicketsClient;

