'use client';

import { FC, useState } from 'react';
import { Card, Button, List, Modal, Form, Input, Row, Col, Space, message, Typography, Empty } from 'antd';
import { ShoppingCartOutlined, DeleteOutlined, CheckOutlined } from '@ant-design/icons';
import { Seat } from '@/models';
import ticketingService from '@/services/ticketingService';

const { Text, Title } = Typography;
const { TextArea } = Input;

interface CartItem {
  row: string;
  seat_number: string;
  seatInfo: Seat;
}

interface PurchaseCartProps {
  cartItems: CartItem[];
  onRemoveFromCart: (seatId: string) => void;
  onClearCart: () => void;
  eventId: string;
  scheduleId?: string;
  onPurchaseComplete: () => void;
  eventPrice?: number; // Цена события (используется как fallback)
}

const formatPhoneInput = (value: string = ''): string => {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '';

  let normalized = digits;
  if (normalized.startsWith('8')) normalized = `7${normalized.slice(1)}`;
  if (!normalized.startsWith('7')) normalized = `7${normalized}`;
  normalized = normalized.slice(0, 11);

  const tail = normalized.slice(1);
  const part1 = tail.slice(0, 3);
  const part2 = tail.slice(3, 6);
  const part3 = tail.slice(6, 8);
  const part4 = tail.slice(8, 10);

  let result = '+7';
  if (part1) result += ` (${part1}`;
  if (part1.length === 3) result += ')';
  if (part2) result += ` ${part2}`;
  if (part3) result += `-${part3}`;
  if (part4) result += `-${part4}`;

  return result;
};

const formatPhoneE164 = (value: string = ''): string => {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '';
  let normalized = digits;
  if (normalized.startsWith('8')) normalized = `7${normalized.slice(1)}`;
  if (!normalized.startsWith('7')) normalized = `7${normalized}`;
  return `+${normalized.slice(0, 11)}`;
};

export const PurchaseCart: FC<PurchaseCartProps> = ({
  cartItems,
  onRemoveFromCart,
  onClearCart,
  eventId,
  scheduleId,
  onPurchaseComplete,
  eventPrice = 0,
}) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  // Используем цену места, если она есть, иначе цену события
  const getSeatPrice = (item: CartItem): number => {
    // Проверяем цену места
    const seatPrice = item.seatInfo?.price;
    let price = 0;
    
    if (seatPrice !== null && seatPrice !== undefined) {
      const numPrice = Number(seatPrice);
      // Если цена места валидна и больше 0, используем её
      if (!isNaN(numPrice) && numPrice > 0) {
        price = numPrice;
      } else {
        // Если цена места 0 или невалидна, используем цену события
        price = eventPrice || 0;
      }
    } else {
      // Если у места нет цены, используем цену события
      price = eventPrice || 0;
    }
    
    console.log('Getting seat price:', {
      seatId: item.seatInfo.id,
      seatPrice: seatPrice,
      eventPrice: eventPrice,
      finalPrice: price,
    });
    
    return price;
  };

  const totalAmount = cartItems.reduce((sum, item) => sum + getSeatPrice(item), 0);

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      message.warning('Корзина пуста');
      return;
    }
    setIsModalVisible(true);
  };

  const handlePurchase = async (values: any) => {
    if (cartItems.length === 0) {
      message.warning('Корзина пуста');
      return;
    }

    try {
      setLoading(true);

      const seatIds = cartItems.map(item => item.seatInfo.id);
      const customerPhone = formatPhoneE164(values.customerPhone);
      const customerName =
        typeof values.customerName === 'string' && values.customerName.trim()
          ? values.customerName.trim()
          : undefined;

      // Резервируем билеты и создаем заказ в Yandex Pay
      const result = await ticketingService.reserveTicketsForPayment({
        eventId,
        scheduleId,
        seatIds,
        customerName,
        customerEmail: values.customerEmail,
        customerPhone: customerPhone || undefined,
        notes: values.notes,
      });

      // Автоматически открываем страницу оплаты в новой вкладке
      if (result.paymentUrl) {
        window.open(result.paymentUrl, '_blank');
        message.success(`${cartItems.length} билетов зарезервированы. Страница оплаты открыта в новой вкладке.`);
        onClearCart();
        setIsModalVisible(false);
        form.resetFields();
        onPurchaseComplete();
      } else {
        message.warning('Билеты зарезервированы, но URL оплаты не получен.');
      }
    } catch (error: any) {
      console.error('Error reserving tickets for payment:', error);
      message.error(error?.response?.data?.message || error?.message || 'Ошибка при резервировании билетов');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <Card>
        <Empty
          description="Корзина пуста"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        >
          <Text type="secondary">Выберите места на схеме зала</Text>
        </Empty>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <Title level={4} style={{ margin: 0 }}>
            <ShoppingCartOutlined /> Корзина ({cartItems.length})
          </Title>
          <Button size="small" onClick={onClearCart}>
            Очистить
          </Button>
        </div>

        <List
          dataSource={cartItems}
          renderItem={(item, index) => (
            <List.Item
              actions={[
                <Button
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => onRemoveFromCart(item.seatInfo.id)}
                >
                  Удалить
                </Button>,
              ]}
            >
              <List.Item.Meta
                title={`Ряд ${item.row}, Место ${item.seat_number}`}
                description={
                  <Text type="secondary">
                    {item.seatInfo?.category && `Категория: ${item.seatInfo.category}`}
                  </Text>
                }
              />
              <div>
                <Text strong style={{ fontSize: '16px', color: '#1890ff' }}>
                  {getSeatPrice(item).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₽
                </Text>
              </div>
            </List.Item>
          )}
        />

        <div style={{
          marginTop: '16px',
          paddingTop: '16px',
          borderTop: '2px solid #f0f0f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div>
            <Text strong style={{ fontSize: '18px' }}>Итого:</Text>
            <Text strong style={{ fontSize: '20px', color: '#1890ff', marginLeft: '8px' }}>
              {totalAmount.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₽
            </Text>
          </div>
          <Button
            type="primary"
            size="large"
            icon={<CheckOutlined />}
            onClick={handleCheckout}
            style={{ minWidth: '200px' }}
          >
            Оформить заказ
          </Button>
        </div>
      </Card>

      <Modal
        title="Оформление заказа"
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false);
          form.resetFields();
        }}
        footer={null}
        width={500}
      >
        <Form
          form={form}
          onFinish={handlePurchase}
          layout="vertical"
          initialValues={{}}
        >
          <Form.Item
            name="customerName"
            label="Имя покупателя"
          >
            <Input placeholder="Иван Иванов" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="customerEmail"
                label="Email"
                rules={[
                  { required: true, message: 'Введите email для получения билетов' },
                  { type: 'email', message: 'Введите корректный email' },
                ]}
              >
                <Input placeholder="ivan@example.com" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="customerPhone"
                label="Телефон"
              >
                <Input
                  placeholder="+7 (999) 123-45-67"
                  onChange={(e) => {
                    const formatted = formatPhoneInput(e.target.value);
                    form.setFieldsValue({ customerPhone: formatted });
                  }}
                />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="notes" label="Примечания">
            <TextArea rows={3} placeholder="Дополнительная информация" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading} block>
                Перейти к оплате
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

