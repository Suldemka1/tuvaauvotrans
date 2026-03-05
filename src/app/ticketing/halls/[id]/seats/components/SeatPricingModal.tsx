import { FC } from 'react';
import { Alert, Form, InputNumber, Modal, Typography } from 'antd';

const SeatPricingModal: FC<{
  open: boolean;
  selectedSeatCount: number;
  loading: boolean;
  form: any;
  onCancel: () => void;
  onSubmit: () => void;
}> = ({ open, selectedSeatCount, loading, form, onCancel, onSubmit }) => (
  <Modal
    title="Изменить цену на места"
    open={open}
    onOk={onSubmit}
    onCancel={onCancel}
    okText="Сохранить"
    cancelText="Отмена"
    confirmLoading={loading}
  >
    <Form
      form={form}
      layout="vertical"
      initialValues={{
        price: undefined,
      }}
    >
      <Alert
        message={`Выбрано мест: ${selectedSeatCount}`}
        type="info"
        style={{ marginBottom: '16px' }}
      />
      <Form.Item<number>
        label="Цена"
        name="price"
        rules={[{ required: true, message: 'Укажите цену' }, { type: 'number', min: 0, message: 'Цена должна быть положительным числом' }]}
      >
        <InputNumber<number>
          style={{ width: '100%' }}
          placeholder="Введите цену"
          min={0}
          step={1}
          precision={2}
          formatter={(value) =>
            value === null || value === undefined
              ? ''
              : `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽'
          }
          parser={(value) => Number(value?.replace(/\s?₽/g, '') || '0')}
        />
      </Form.Item>
      <Typography.Paragraph type="secondary" style={{ fontSize: '12px' }}>
        Цена задается для выбранных мест на конкретном событии.
      </Typography.Paragraph>
    </Form>
  </Modal>
);

export default SeatPricingModal;
