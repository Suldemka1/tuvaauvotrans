import { FC } from 'react';
import { Button, Col, Form, Input, Modal, Radio, Row, Space } from 'antd';
import TextArea from 'antd/es/input/TextArea';
import AuthService from '@/services/authService';

type SelectedSeat = {
  row: string;
  seat_number: string;
  seatInfo?: { price?: number };
};

type TicketCreateModalProps = {
  open: boolean;
  selectedSeat?: SelectedSeat | null;
  selectedSeats: SelectedSeat[];
  cashierMode: boolean;
  paymentMode: boolean;
  loading: boolean;
  form: any;
  onCancel: () => void;
  onSubmit: (values: any) => void;
  onPhoneChange: (value: string) => void;
};

const SelectedSeatsSummary: FC<{ seats: SelectedSeat[] }> = ({ seats }) => (
  <Form.Item label="Выбранные места">
    <div
      style={{
        maxHeight: '150px',
        overflowY: 'auto',
        border: '1px solid #d9d9d9',
        borderRadius: '4px',
        padding: '8px',
        backgroundColor: '#fafafa',
      }}
    >
      {seats.map((seat, index) => (
        <div
          key={`${seat.row}-${seat.seat_number}-${index}`}
          style={{
            padding: '4px 0',
            borderBottom: index < seats.length - 1 ? '1px solid #e8e8e8' : 'none',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>Ряд {seat.row}, Место {seat.seat_number}</span>
          {seat.seatInfo?.price !== undefined && seat.seatInfo?.price !== null && (
            <span style={{ fontWeight: 'bold', color: '#1890ff' }}>
              {seat.seatInfo.price} ₽
            </span>
          )}
        </div>
      ))}
      <div
        style={{
          marginTop: '8px',
          paddingTop: '8px',
          borderTop: '2px solid #1890ff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontWeight: 'bold',
        }}
      >
        <span>Итого:</span>
        <span style={{ color: '#1890ff' }}>
          {seats.reduce((sum, seat) => sum + (seat.seatInfo?.price || 0), 0)} ₽
        </span>
      </div>
    </div>
  </Form.Item>
);

const PaymentMethodField: FC<{ cashierMode: boolean; paymentMode: boolean }> = ({
  cashierMode,
  paymentMode,
}) => {
  if (cashierMode) {
    return (
      <Form.Item
        name="paymentMethod"
        label="Способ оплаты"
        rules={[{ required: true, message: 'Выберите способ оплаты' }]}
      >
        <Radio.Group>
          <Radio value="cash">Наличными</Radio>
          <Radio value="acquiring">Через эквайринг (QR-код)</Radio>
        </Radio.Group>
      </Form.Item>
    );
  }

  if (paymentMode) {
    return (
      <Form.Item
        name="paymentMethod"
        label="Способ оплаты"
        rules={[{ required: true, message: 'Выберите способ оплаты' }]}
      >
        <Radio.Group>
          <Radio value="acquiring">Через эквайринг (QR-код)</Radio>
        </Radio.Group>
      </Form.Item>
    );
  }

  return (
    <Form.Item
      name="paymentMethod"
      label="Способ оплаты"
      rules={[{ required: true, message: 'Выберите способ оплаты' }]}
    >
      <Radio.Group>
        <Radio value="cash">Наличными</Radio>
        <Radio value="acquiring">Через эквайринг (QR-код)</Radio>
      </Radio.Group>
    </Form.Item>
  );
};

const TicketCreateForm: FC<Omit<TicketCreateModalProps, 'open' | 'selectedSeat'>> = ({
  selectedSeats,
  cashierMode,
  paymentMode,
  loading,
  form,
  onCancel,
  onSubmit,
  onPhoneChange,
}) => (
  <Form
    form={form}
    onFinish={onSubmit}
    layout="vertical"
    initialValues={{
      paymentMethod: cashierMode ? 'cash' : paymentMode ? 'acquiring' : 'cash',
      customerName: AuthService.getCurrentAdmin()?.firstName
        ? `${AuthService.getCurrentAdmin()?.firstName} ${
            AuthService.getCurrentAdmin()?.lastName || ''
          }`.trim()
        : '',
      customerEmail: AuthService.getCurrentAdmin()?.email || '',
    }}
  >
    {selectedSeats.length > 1 && <SelectedSeatsSummary seats={selectedSeats} />}
    <Form.Item
      name="customerName"
      label="ФИО покупателя"
      rules={[{ required: true, message: 'Введите ФИО покупателя' }]}
    >
      <Input placeholder="Иван Иванов" />
    </Form.Item>
    <Row gutter={16}>
      <Col span={12}>
        <Form.Item
          name="customerEmail"
          label="Email"
          rules={[{ type: 'email', message: 'Введите корректный email' }]}
        >
          <Input placeholder="ivan@example.com (необязательно)" />
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item
          name="customerPhone"
          label="Телефон"
          rules={[{ required: true, message: 'Введите номер телефона' }]}
        >
          <Input
            placeholder="+7 (999) 123-45-67"
            onChange={(e) => onPhoneChange(e.target.value)}
          />
        </Form.Item>
      </Col>
    </Row>
    <PaymentMethodField cashierMode={cashierMode} paymentMode={paymentMode} />
    <Form.Item name="notes" label="Примечания">
      <TextArea rows={3} placeholder="Дополнительная информация" />
    </Form.Item>
    <Form.Item>
      <Space>
        <Button type="primary" htmlType="submit" loading={loading}>
          Создать билет
        </Button>
        <Button onClick={onCancel}>Отмена</Button>
      </Space>
    </Form.Item>
  </Form>
);

const TicketCreateModal: FC<TicketCreateModalProps> = ({
  open,
  selectedSeat,
  selectedSeats,
  cashierMode,
  paymentMode,
  loading,
  form,
  onCancel,
  onSubmit,
  onPhoneChange,
}) => (
  <Modal
    title={
      selectedSeats.length > 1
        ? `Создать билеты на ${selectedSeats.length} мест`
        : `Создать билет на место: Ряд ${selectedSeat?.row}, Место ${selectedSeat?.seat_number}`
    }
    open={open}
    onCancel={onCancel}
    footer={null}
    width={500}
  >
    <TicketCreateForm
      selectedSeats={selectedSeats}
      cashierMode={cashierMode}
      paymentMode={paymentMode}
      loading={loading}
      form={form}
      onCancel={onCancel}
      onSubmit={onSubmit}
      onPhoneChange={onPhoneChange}
    />
  </Modal>
);

export default TicketCreateModal;
