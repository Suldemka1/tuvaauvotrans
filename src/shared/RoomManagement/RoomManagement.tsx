'use client';

import { FC, useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Switch,
  Space,
  Tag,
  Typography,
  message,
  Popconfirm,
  Row,
  Col,
  Checkbox,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import { Room, RoomCreateInput, RoomType, RoomStatus, RoomModel } from '@/models';
import { API_ENDPOINTS } from '@/config/api';
import httpClient from '@/lib/httpClient';
import TinyMCEEditor from '@/shared/TinyMCEEditor';

const { Title, Text } = Typography;
const { Option } = Select;

interface RoomManagementProps {
  hotelId: string;
}

const RoomManagement: FC<RoomManagementProps> = ({ hotelId }) => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchRooms();
  }, [hotelId]);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const data = await httpClient.get(API_ENDPOINTS.ADMIN.HOTELS.ROOMS.LIST(hotelId));
      const roomsList = Array.isArray(data) ? data : (data?.data || []);
      setRooms(RoomModel.fromList(roomsList));
    } catch (error) {
      console.error('Error fetching rooms:', error);
      message.error('Ошибка загрузки номеров');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingRoom(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (room: Room) => {
    setEditingRoom(room);
    form.setFieldsValue({
      ...room,
      amenities: room.amenities?.join(', ') || '',
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (roomId: string) => {
    try {
      await httpClient.delete(API_ENDPOINTS.ADMIN.HOTELS.ROOMS.DELETE(hotelId, roomId));
      message.success('Номер успешно удален');
      fetchRooms();
    } catch (error) {
      message.error('Ошибка при удалении номера');
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      const roomData: RoomCreateInput = {
        ...values,
        amenities: values.amenities 
          ? values.amenities.split(',').map((a: string) => a.trim()).filter(Boolean)
          : [],
      };

      if (editingRoom) {
        await httpClient.put(
          API_ENDPOINTS.ADMIN.HOTELS.ROOMS.UPDATE(hotelId, editingRoom.id),
          RoomModel.toJson(roomData)
        );
        message.success('Номер успешно обновлен');
      } else {
        await httpClient.post(
          API_ENDPOINTS.ADMIN.HOTELS.ROOMS.CREATE(hotelId),
          RoomModel.toJson(roomData)
        );
        message.success('Номер успешно создан');
      }

      setIsModalVisible(false);
      form.resetFields();
      fetchRooms();
    } catch (error) {
      message.error(editingRoom ? 'Ошибка при обновлении номера' : 'Ошибка при создании номера');
    }
  };

  const columns = [
    {
      title: 'Название',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Room) => (
        <div>
          <div style={{ fontWeight: 500, color: '#FFFFFF' }}>{text}</div>
          {record.roomNumber && (
            <Text style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.6)' }}>
              № {record.roomNumber}
            </Text>
          )}
        </div>
      ),
    },
    {
      title: 'Тип',
      dataIndex: 'type',
      key: 'type',
      render: (type: RoomType, record: Room) => (
        <Tag style={{ background: 'rgba(99, 102, 241, 0.2)', borderColor: 'rgba(99, 102, 241, 0.4)', color: '#FFFFFF' }}>
          {RoomModel.getTypeText(record)}
        </Tag>
      ),
    },
    {
      title: 'Вместимость',
      key: 'occupancy',
      render: (_: any, record: Room) => (
        <Text style={{ color: '#FFFFFF' }}>
          {record.maxOccupancy} {record.maxOccupancy === 1 ? 'чел.' : 'чел.'}
        </Text>
      ),
    },
    {
      title: 'Количество',
      dataIndex: 'roomCount',
      key: 'roomCount',
      render: (count: number) => (
        <Text style={{ color: '#FFFFFF' }}>{count}</Text>
      ),
    },
    {
      title: 'Цена за ночь',
      dataIndex: 'pricePerNight',
      key: 'pricePerNight',
      render: (price: number, record: Room) => (
        <Text style={{ color: '#FFFFFF', fontWeight: 600 }}>
          {RoomModel.formatPrice(record)}
        </Text>
      ),
    },
    {
      title: 'Статус',
      dataIndex: 'status',
      key: 'status',
      render: (status: RoomStatus, record: Room) => (
        <Tag 
          color={RoomModel.getStatusColor(record)}
          style={{ 
            background: `${RoomModel.getStatusColor(record)}33`,
            borderColor: RoomModel.getStatusColor(record),
            color: '#FFFFFF',
          }}
        >
          {RoomModel.getStatusText(record)}
        </Tag>
      ),
    },
    {
      title: 'Действия',
      key: 'actions',
      render: (_: any, record: Room) => (
        <Space>
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            size="small"
          >
            Редактировать
          </Button>
          <Popconfirm
            title="Удалить номер?"
            description="Вы уверены, что хотите удалить этот номер?"
            onConfirm={() => handleDelete(record.id)}
            okText="Да"
            cancelText="Нет"
          >
            <Button
              danger
              icon={<DeleteOutlined />}
              size="small"
            >
              Удалить
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-4 flex justify-between items-center">
        <Title level={4} style={{ color: '#FFFFFF', margin: 0 }}>
          Номерной фонд
        </Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleCreate}
        >
          Добавить номер
        </Button>
      </div>

      <Card className="glass-card">
        <Table
          columns={columns}
          dataSource={rooms}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `Всего: ${total}`,
          }}
        />
      </Card>

      <Modal
        title={
          <span style={{ color: '#FFFFFF', fontWeight: 600 }}>
            {editingRoom ? 'Редактировать номер' : 'Добавить номер'}
          </span>
        }
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false);
          form.resetFields();
        }}
        onOk={() => form.submit()}
        width={800}
        styles={{
          content: {
            background: 'rgba(15, 23, 42, 0.98)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '20px',
            boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.4)',
            padding: 0,
          },
          body: {
            background: 'transparent',
            padding: '24px',
          },
          header: {
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '20px 20px 0 0',
            padding: '20px 24px',
            margin: 0,
          },
          footer: {
            background: 'rgba(255, 255, 255, 0.05)',
            backdropFilter: 'blur(10px)',
            borderTop: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '0 0 20px 20px',
            padding: '16px 24px',
            margin: 0,
          },
          mask: {
            background: 'rgba(0, 0, 0, 0.6)',
            backdropFilter: 'blur(4px)',
          },
        }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            type: RoomType.DOUBLE,
            maxOccupancy: 2,
            bedCount: 1,
            roomCount: 1,
            pricePerNight: 0,
            isActive: true,
            status: RoomStatus.AVAILABLE,
          }}
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label={<span style={{ color: 'rgba(255, 255, 255, 0.9)', fontWeight: 500 }}>Название номера</span>}
                rules={[{ required: true, message: 'Введите название номера' }]}
              >
                <Input 
                  placeholder="Например: Стандарт, Люкс"
                  style={{
                    background: 'rgba(255, 255, 255, 0.15)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    color: '#FFFFFF',
                  }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="roomNumber"
                label={<span style={{ color: 'rgba(255, 255, 255, 0.9)', fontWeight: 500 }}>Номер комнаты</span>}
              >
                <Input 
                  placeholder="Например: 101, 205"
                  style={{
                    background: 'rgba(255, 255, 255, 0.15)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    color: '#FFFFFF',
                  }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label={<span style={{ color: 'rgba(255, 255, 255, 0.9)', fontWeight: 500 }}>Описание</span>}
          >
            <TinyMCEEditor
              value={form.getFieldValue('description') || ''}
              onChange={(value) => form.setFieldValue('description', value)}
              placeholder="Описание номера и его особенности"
              height={250}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="type"
                label={<span style={{ color: 'rgba(255, 255, 255, 0.9)', fontWeight: 500 }}>Тип номера</span>}
              >
                <Select
                  style={{
                    background: 'rgba(255, 255, 255, 0.15)',
                  }}
                >
                  <Option value={RoomType.SINGLE}>Одноместный</Option>
                  <Option value={RoomType.DOUBLE}>Двухместный</Option>
                  <Option value={RoomType.TWIN}>Две кровати</Option>
                  <Option value={RoomType.TRIPLE}>Трехместный</Option>
                  <Option value={RoomType.QUAD}>Четырехместный</Option>
                  <Option value={RoomType.SUITE}>Люкс</Option>
                  <Option value={RoomType.FAMILY}>Семейный</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="maxOccupancy"
                label={<span style={{ color: 'rgba(255, 255, 255, 0.9)', fontWeight: 500 }}>Макс. вместимость</span>}
                rules={[{ required: true, message: 'Укажите вместимость' }]}
              >
                <InputNumber 
                  min={1} 
                  max={10} 
                  style={{ 
                    width: '100%',
                    background: 'rgba(255, 255, 255, 0.15)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    color: '#FFFFFF',
                  }}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="bedCount"
                label={<span style={{ color: 'rgba(255, 255, 255, 0.9)', fontWeight: 500 }}>Количество кроватей</span>}
                rules={[{ required: true, message: 'Укажите количество кроватей' }]}
              >
                <InputNumber 
                  min={1} 
                  max={10} 
                  style={{ 
                    width: '100%',
                    background: 'rgba(255, 255, 255, 0.15)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    color: '#FFFFFF',
                  }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="bedType"
                label={<span style={{ color: 'rgba(255, 255, 255, 0.9)', fontWeight: 500 }}>Тип кроватей</span>}
              >
                <Select 
                  placeholder="Выберите тип"
                  style={{
                    background: 'rgba(255, 255, 255, 0.15)',
                  }}
                >
                  <Option value="single">Односпальная</Option>
                  <Option value="double">Двуспальная</Option>
                  <Option value="queen">Queen</Option>
                  <Option value="king">King</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="roomCount"
                label={<span style={{ color: 'rgba(255, 255, 255, 0.9)', fontWeight: 500 }}>Количество номеров</span>}
                rules={[{ required: true, message: 'Укажите количество' }]}
              >
                <InputNumber 
                  min={1} 
                  style={{ 
                    width: '100%',
                    background: 'rgba(255, 255, 255, 0.15)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    color: '#FFFFFF',
                  }}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="floor"
                label={<span style={{ color: 'rgba(255, 255, 255, 0.9)', fontWeight: 500 }}>Этаж</span>}
              >
                <Input 
                  placeholder="Например: 2"
                  style={{
                    background: 'rgba(255, 255, 255, 0.15)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    color: '#FFFFFF',
                  }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="pricePerNight"
                label={<span style={{ color: 'rgba(255, 255, 255, 0.9)', fontWeight: 500 }}>Цена за ночь (₽)</span>}
                rules={[{ required: true, message: 'Укажите цену' }]}
              >
                <InputNumber 
                  min={0} 
                  style={{ 
                    width: '100%',
                    background: 'rgba(255, 255, 255, 0.15)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    color: '#FFFFFF',
                  }}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="pricePerWeek"
                label={<span style={{ color: 'rgba(255, 255, 255, 0.9)', fontWeight: 500 }}>Цена за неделю (₽)</span>}
              >
                <InputNumber 
                  min={0} 
                  style={{ 
                    width: '100%',
                    background: 'rgba(255, 255, 255, 0.15)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    color: '#FFFFFF',
                  }}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="area"
                label={<span style={{ color: 'rgba(255, 255, 255, 0.9)', fontWeight: 500 }}>Площадь (м²)</span>}
              >
                <InputNumber 
                  min={0} 
                  style={{ 
                    width: '100%',
                    background: 'rgba(255, 255, 255, 0.15)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    color: '#FFFFFF',
                  }}
                />
              </Form.Item>
            </Col>
          </Row>

          <div style={{ marginBottom: '16px' }}>
            <Text strong style={{ color: 'rgba(255, 255, 255, 0.9)', fontWeight: 600, display: 'block', marginBottom: '12px', fontSize: '14px' }}>
              Удобства:
            </Text>
            <Row gutter={16}>
              <Col span={6}>
                <Form.Item name="hasWifi" valuePropName="checked">
                  <Checkbox style={{ color: 'rgba(255, 255, 255, 0.9)' }}>Wi-Fi</Checkbox>
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="hasTv" valuePropName="checked">
                  <Checkbox style={{ color: 'rgba(255, 255, 255, 0.9)' }}>TV</Checkbox>
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="hasAirConditioning" valuePropName="checked">
                  <Checkbox style={{ color: 'rgba(255, 255, 255, 0.9)' }}>Кондиционер</Checkbox>
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="hasBathroom" valuePropName="checked">
                  <Checkbox style={{ color: 'rgba(255, 255, 255, 0.9)' }}>Ванная</Checkbox>
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="hasMinibar" valuePropName="checked">
                  <Checkbox style={{ color: 'rgba(255, 255, 255, 0.9)' }}>Мини-бар</Checkbox>
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="hasBalcony" valuePropName="checked">
                  <Checkbox style={{ color: 'rgba(255, 255, 255, 0.9)' }}>Балкон</Checkbox>
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="hasKitchen" valuePropName="checked">
                  <Checkbox style={{ color: 'rgba(255, 255, 255, 0.9)' }}>Кухня</Checkbox>
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item name="hasJacuzzi" valuePropName="checked">
                  <Checkbox style={{ color: 'rgba(255, 255, 255, 0.9)' }}>Джакузи</Checkbox>
                </Form.Item>
              </Col>
            </Row>
          </div>

          <Form.Item
            name="amenities"
            label={<span style={{ color: 'rgba(255, 255, 255, 0.9)', fontWeight: 500 }}>Дополнительные удобства (через запятую)</span>}
          >
            <Input 
              placeholder="Например: Халаты, Тапочки, Балкон с видом"
              style={{
                background: 'rgba(255, 255, 255, 0.15)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                color: '#FFFFFF',
              }}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="status"
                label={<span style={{ color: 'rgba(255, 255, 255, 0.9)', fontWeight: 500 }}>Статус</span>}
              >
                <Select
                  style={{
                    background: 'rgba(255, 255, 255, 0.15)',
                  }}
                >
                  <Option value={RoomStatus.AVAILABLE}>Доступен</Option>
                  <Option value={RoomStatus.OCCUPIED}>Занят</Option>
                  <Option value={RoomStatus.MAINTENANCE}>На обслуживании</Option>
                  <Option value={RoomStatus.OUT_OF_ORDER}>Вне обслуживания</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="isActive"
                label={<span style={{ color: 'rgba(255, 255, 255, 0.9)', fontWeight: 500 }}>Активен</span>}
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
};

export default RoomManagement;

