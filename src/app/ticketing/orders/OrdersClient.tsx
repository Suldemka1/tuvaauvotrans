'use client';

import { FC, useMemo, useState, useEffect, useCallback } from 'react';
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
  Badge,
  App,
  Row,
  Col,
} from 'antd';
import {
  SearchOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  DeleteOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { Order, OrderModel, OrderStatus } from '@/models';
import ticketingService from '@/services/ticketingService';

const { Title } = Typography;
const { Search } = Input;
const { Option } = Select;

type Props = {
  items?: Order[];
};

const OrdersClient: FC<Props> = ({ items: initialItems = [] }) => {
  const { message } = App.useApp();
  const [items, setItems] = useState<Order[]>(initialItems);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);

  const handleRefresh = useCallback(async (page: number = 1, pageSize: number = 10) => {
    setLoading(true);
    try {
      const data = await ticketingService.getOrders({ page, limit: pageSize });
      const orders = data.orders || [];
      setItems(orders);
      setPagination(data.pagination || { page: 1, limit: 10, total: 0, totalPages: 0 });
      if (page === 1) {
        message.success('Список заказов обновлен');
      }
    } catch (error) {
      console.error('Ошибка при загрузке заказов:', error);
      message.error('Ошибка при обновлении списка заказов');
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => {
    handleRefresh();
  }, [handleRefresh]);

  const filteredData = useMemo(() => {
    let filtered = items;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.id.toLowerCase().includes(q) ||
          item.customerEmail.toLowerCase().includes(q) ||
          item.customerName.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== undefined) {
      filtered = filtered.filter((item) => item.status === statusFilter);
    }
    return filtered;
  }, [items, searchQuery, statusFilter]);

  const handleUpdateStatus = async (id: string, status: OrderStatus) => {
    try {
      await ticketingService.updateOrderStatus(id, status);
      message.success('Статус заказа обновлен');
      handleRefresh();
    } catch (error) {
      message.error('Ошибка при обновлении статуса заказа');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await ticketingService.deleteOrder(id);
      message.success('Заказ успешно удален');
      setItems(items.filter((item) => item.id !== id));
    } catch (error) {
      message.error('Ошибка при удалении заказа');
    }
  };

  const handleViewDetails = (order: Order) => {
    setSelectedOrder(order);
    setDetailModalVisible(true);
  };

  const columns = [
    {
      title: 'ID заказа',
      dataIndex: 'id',
      key: 'id',
      render: (text: string) => (
        <div style={{ fontFamily: 'monospace', fontSize: '12px' }}>
          {text.substring(0, 8)}...
        </div>
      ),
    },
    {
      title: 'Покупатель',
      dataIndex: 'customerName',
      key: 'customerName',
      render: (name: string, record: Order) => (
        <div>
          <div>{name}</div>
          <div style={{ fontSize: '12px', color: '#999' }}>
            {record.customerEmail}
          </div>
        </div>
      ),
    },
    {
      title: 'Количество билетов',
      dataIndex: 'tickets',
      key: 'tickets',
      render: (tickets: any[]) => (
        <Badge count={tickets.length} showZero>
          <span>{tickets.length}</span>
        </Badge>
      ),
    },
    {
      title: 'Сумма',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      render: (amount: number) => OrderModel.formatPrice({ totalAmount: amount } as Order),
    },
    {
      title: 'Статус',
      dataIndex: 'status',
      key: 'status',
      render: (status: OrderStatus, record: Order) => (
        <Tag color={OrderModel.getStatusColor(record)}>
          {OrderModel.getStatusText(record)}
        </Tag>
      ),
    },
    {
      title: 'Дата заказа',
      dataIndex: 'orderDate',
      key: 'orderDate',
      render: (date: string) => new Date(date).toLocaleDateString('ru-RU'),
    },
    {
      title: 'Действия',
      key: 'actions',
      render: (_: any, record: Order) => (
        <Space>
          <Tooltip title="Просмотр деталей">
            <Button
              type="primary"
              icon={<EyeOutlined />}
              onClick={() => handleViewDetails(record)}
            />
          </Tooltip>
          {OrderModel.isPending(record) && (
            <>
              <Tooltip title="Подтвердить">
                <Popconfirm
                  title="Подтвердить заказ?"
                  onConfirm={() => handleUpdateStatus(record.id, OrderStatus.CONFIRMED)}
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
              <Tooltip title="Отменить">
                <Popconfirm
                  title="Отменить заказ?"
                  onConfirm={() => handleUpdateStatus(record.id, OrderStatus.CANCELLED)}
                  okText="Да"
                  cancelText="Нет"
                >
                  <Button
                    type="default"
                    icon={<CloseCircleOutlined />}
                    style={{ color: '#ff4d4f' }}
                  />
                </Popconfirm>
              </Tooltip>
            </>
          )}
          <Popconfirm
            title="Удалить заказ?"
            description="Вы уверены, что хотите удалить этот заказ?"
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
            <Title level={2} style={{ color: 'white', margin: 0 }}>
              Управление заказами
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

      <Card className="glass-card" styles={{ body: { padding: '24px' } }}>
        <div className="mb-4 flex gap-4">
          <Search
            placeholder="Поиск по ID заказа, email или имени покупателя"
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
            onChange={(value) => setStatusFilter(value || undefined)}
          >
            <Option value={OrderStatus.PENDING}>Ожидает оплаты</Option>
            <Option value={OrderStatus.PAID}>Оплачен</Option>
            <Option value={OrderStatus.CONFIRMED}>Подтвержден</Option>
            <Option value={OrderStatus.CANCELLED}>Отменен</Option>
          </Select>
        </div>

        {filteredData.length === 0 ? (
          <Empty description="Заказы не найдены" />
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
        title="Детали заказа"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={null}
        width={800}
      >
        {selectedOrder && (
          <>
            <Descriptions column={1} bordered style={{ marginBottom: '24px' }}>
              <Descriptions.Item label="ID заказа">
                {selectedOrder.id}
              </Descriptions.Item>
              <Descriptions.Item label="Покупатель">
                {selectedOrder.customerName}
              </Descriptions.Item>
              <Descriptions.Item label="Email">
                {selectedOrder.customerEmail}
              </Descriptions.Item>
              <Descriptions.Item label="Сумма">
                {OrderModel.formatPrice(selectedOrder)}
              </Descriptions.Item>
              <Descriptions.Item label="Статус">
                <Tag color={OrderModel.getStatusColor(selectedOrder)}>
                  {OrderModel.getStatusText(selectedOrder)}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Способ оплаты">
                {selectedOrder.paymentMethod || 'Не указан'}
              </Descriptions.Item>
              <Descriptions.Item label="Дата заказа">
                {new Date(selectedOrder.orderDate).toLocaleString('ru-RU')}
              </Descriptions.Item>
            </Descriptions>
            <Title level={5}>Билеты в заказе ({selectedOrder.tickets.length})</Title>
            <Table
              dataSource={selectedOrder.tickets}
              rowKey="id"
              pagination={false}
              size="small"
              columns={[
                {
                  title: 'Номер билета',
                  dataIndex: 'ticketNumber',
                  key: 'ticketNumber',
                  render: (text: string) => text || 'Не указан',
                },
                {
                  title: 'Событие',
                  dataIndex: ['event', 'name'],
                  key: 'eventName',
                  render: (_: any, record: any) => {
                    const eventName = record?.event?.name || record?.event?.title || record?.eventName || record?.event_title || 'Не указано';
                    return eventName;
                  },
                },
                {
                  title: 'Цена',
                  dataIndex: 'price',
                  key: 'price',
                  render: (price: number) => `${(price || 0).toFixed(2)} ₽`,
                },
              ]}
            />
          </>
        )}
      </Modal>
    </div>
  );
};

export default OrdersClient;

