import { FC } from 'react';
import { Button, Form, Input, Modal, Select, Space } from 'antd';
import TextArea from 'antd/es/input/TextArea';
import { Seat } from '@/models';

type TransferModalProps = {
  open: boolean;
  selectedSeat?: { row: string; seat_number: string } | null;
  seats: Seat[];
  loading: boolean;
  form: any;
  onCancel: () => void;
  onSubmit: (values: any) => void;
};

const TransferModal: FC<TransferModalProps> = ({
  open,
  selectedSeat,
  seats,
  loading,
  form,
  onCancel,
  onSubmit,
}) => (
  <Modal
    title={`Пересадить зрителя с места: Ряд ${selectedSeat?.row}, Место ${selectedSeat?.seat_number}`}
    open={open}
    onCancel={onCancel}
    footer={null}
    width={500}
  >
    <Form form={form} onFinish={onSubmit} layout="vertical">
      <Form.Item
        name="newRow"
        label="Новый ряд"
        rules={[{ required: true, message: 'Выберите ряд' }]}
      >
        <Select placeholder="Выберите ряд">
          {Array.from(new Set(seats.map((seat) => seat.row))).map((row) => (
            <Select.Option key={row} value={row}>
              {row}
            </Select.Option>
          ))}
        </Select>
      </Form.Item>
      <Form.Item
        name="newNumber"
        label="Новое место"
        rules={[{ required: true, message: 'Введите номер места' }]}
      >
        <Input type="number" placeholder="Номер места" />
      </Form.Item>
      <Form.Item name="notes" label="Примечания">
        <TextArea rows={3} placeholder="Причина пересадки" />
      </Form.Item>
      <Form.Item>
        <Space>
          <Button type="primary" htmlType="submit" loading={loading}>
            Пересадить
          </Button>
          <Button onClick={onCancel}>Отмена</Button>
        </Space>
      </Form.Item>
    </Form>
  </Modal>
);

export default TransferModal;
