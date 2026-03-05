'use client';

import { FC, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  Table,
  Button,
  Input,
  Space,
  Tag,
  Typography,
  message,
  Empty,
  Tooltip,
  Popconfirm,
  Modal,
  Descriptions,
  Badge,
  Row,
  Col,
} from 'antd';
import {
  SearchOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  EyeOutlined,
  TableOutlined,
} from '@ant-design/icons';
import { Hall, HallModel, BaseEntityUtils } from '@/models';
import ticketingService from '@/services/ticketingService';

const { Title } = Typography;
const { Search } = Input;

type Props = {
  items: Hall[];
};

const HallsClient: FC<Props> = ({ items: initialItems }) => {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedHall, setSelectedHall] = useState<Hall | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);

  const filteredData = useMemo(() => {
    let filtered = items;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.description?.toLowerCase().includes(q) ||
          BaseEntityUtils.parseAddress(item.addressString || item.address || '').toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [items, searchQuery]);

  const handleRefresh = async () => {
    setLoading(true);
    try {
      const halls = await ticketingService.getHalls();
      setItems(halls);
      message.success('Список залов обновлен');
    } catch (error) {
      message.error('Ошибка при обновлении списка залов');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      // TODO: Добавить метод удаления зала в сервис, когда он будет доступен в API
      message.warning('Удаление залов пока не реализовано в API');
      // await ticketingService.deleteHall(id);
      // message.success('Зал успешно удален');
      // setItems(items.filter((item) => item.id !== id));
    } catch (error) {
      message.error('Ошибка при удалении зала');
    }
  };

  const handleViewDetails = async (hall: Hall) => {
    try {
      const fullHall = await ticketingService.getHall(hall.id);
      setSelectedHall(fullHall);
      setDetailModalVisible(true);
    } catch (error) {
      message.error('Ошибка при загрузке деталей зала');
    }
  };

  const handleViewSeats = (hallId: string) => {
    router.push(`/ticketing/halls/${hallId}/seats`);
  };

  const columns = [
    {
      title: 'Название',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Hall) => (
        <div>
          <div style={{ fontWeight: 500 }}>{text}</div>
          {record.description && (
            <div style={{ fontSize: '12px', color: '#999' }}>
              {record.description.length > 100
                ? `${record.description.substring(0, 100)}...`
                : record.description}
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Адрес',
      dataIndex: 'address',
      key: 'address',
      render: (_: any, record: Hall) =>
        BaseEntityUtils.parseAddress(record.addressString || record.address || '') || 'Не указан',
    },
    {
      title: 'План рассадки',
      dataIndex: 'seatingPlan',
      key: 'seatingPlan',
      render: (seatingPlan: any) => {
        if (!seatingPlan) {
          return <Tag color="default">Нет плана</Tag>;
        }
        return (
          <Space direction="vertical" size="small">
            <Tag color="success">{seatingPlan.name || 'План рассадки'}</Tag>
            {seatingPlan.totalSeats && (
              <Badge status="success" text={`${seatingPlan.totalSeats} мест`} />
            )}
          </Space>
        );
      },
    },
    {
      title: 'Места',
      dataIndex: 'seats',
      key: 'seats',
      render: (seats: any[], record: Hall) => {
        const totalSeats = HallModel.getSeatCount(record);
        const availableSeats = HallModel.getAvailableSeatCount(record);
        const reservedSeats = HallModel.getReservedSeatCount(record);
        const soldSeats = HallModel.getSoldSeatCount(record);
        return (
          <Space direction="vertical" size="small">
            <div>
              <Badge status="default" text={`Всего: ${totalSeats}`} />
            </div>
            <div>
              <Badge status="success" text={`Доступно: ${availableSeats}`} />
            </div>
            <div>
              <Badge status="warning" text={`Забронировано: ${reservedSeats}`} />
            </div>
            <div>
              <Badge status="error" text={`Продано: ${soldSeats}`} />
            </div>
          </Space>
        );
      },
    },
    {
      title: 'Действия',
      key: 'actions',
      render: (_: any, record: Hall) => (
        <Space>
          <Tooltip title="Просмотр деталей">
            <Button
              type="primary"
              icon={<EyeOutlined />}
              onClick={() => handleViewDetails(record)}
            />
          </Tooltip>
          <Tooltip title="Управление местами">
            <Button
              type="default"
              icon={<TableOutlined />}
              onClick={() => handleViewSeats(record.id)}
            />
          </Tooltip>
          <Tooltip title="Редактировать">
            <Button
              type="default"
              icon={<EditOutlined />}
              onClick={() => router.push(`/ticketing/halls/${record.id}/edit`)}
            />
          </Tooltip>
          <Popconfirm
            title="Удалить зал?"
            description="Вы уверены, что хотите удалить этот зал?"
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
        <Row gutter={[16, 16]} justify={"space-between"}>
          <Col>
            <Title level={2} style={{ color: 'var(--text-primary)', margin: 0 }}>
              Управление залами
            </Title>
          </Col>
          <Col>
            <Space>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => router.push('/ticketing/halls/+')}
                size="large"
              >
                Создать зал
              </Button>
              <Button
                icon={<ReloadOutlined />}
                onClick={handleRefresh}
                loading={loading}
                size="large"
              >
                Обновить
              </Button>
            </Space>
          </Col>
        </Row>
      </div>
      <br></br>
      <div className="mb-4">
        <Search
          placeholder="Поиск по названию, описанию или адресу"
          allowClear
          enterButton={<SearchOutlined />}
          size="large"
          onSearch={setSearchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>
      <br></br>
      {filteredData.length === 0 ? (
        <Empty description="Залы не найдены" />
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

      <Modal
        title="Детали зала"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={null}
        width={700}
      >
        {selectedHall && (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="Название">
              {selectedHall.name}
            </Descriptions.Item>
            <Descriptions.Item label="Описание">
              {selectedHall.description || 'Не указано'}
            </Descriptions.Item>
            <Descriptions.Item label="Адрес">
              {BaseEntityUtils.parseAddress(selectedHall.addressString || selectedHall.address || '') || 'Не указан'}
            </Descriptions.Item>
            <Descriptions.Item label="Всего мест">
              {HallModel.getSeatCount(selectedHall)}
            </Descriptions.Item>
            <Descriptions.Item label="Доступно мест">
              {HallModel.getAvailableSeatCount(selectedHall)}
            </Descriptions.Item>
            <Descriptions.Item label="Забронировано мест">
              {HallModel.getReservedSeatCount(selectedHall)}
            </Descriptions.Item>
            <Descriptions.Item label="Продано мест">
              {HallModel.getSoldSeatCount(selectedHall)}
            </Descriptions.Item>
            <Descriptions.Item label="Дата создания">
              {new Date(selectedHall.createdAt).toLocaleString('ru-RU')}
            </Descriptions.Item>
            <Descriptions.Item label="Последнее обновление">
              {new Date(selectedHall.updatedAt).toLocaleString('ru-RU')}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div >
  );
};

export default HallsClient;
