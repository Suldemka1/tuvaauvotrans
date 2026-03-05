import { FC } from 'react';
import { Alert, Form, InputNumber, Modal, Select, Typography } from 'antd';
import { SeatCategory } from '@/models';

const CategoryModal: FC<{
  open: boolean;
  selectedSeatCount: number;
  loading: boolean;
  form: any;
  onCancel: () => void;
  onSubmit: () => void;
}> = ({ open, selectedSeatCount, loading, form, onCancel, onSubmit }) => (
  <Modal
    title="Назначить категорию местам"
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
        category: SeatCategory.STANDARD,
      }}
    >
      <Alert
        message={`Выбрано мест: ${selectedSeatCount}`}
        type="info"
        style={{ marginBottom: '16px' }}
      />
      <Form.Item
        label="Категория"
        name="category"
        rules={[{ required: true, message: 'Выберите категорию' }]}
      >
        <Select>
          <Select.Option value={SeatCategory.STANDARD}>Стандарт</Select.Option>
        </Select>
      </Form.Item>
      <Form.Item<number>
        label="Цена (опционально)"
        name="price"
        rules={[{ type: 'number', min: 0, message: 'Цена должна быть положительным числом' }]}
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
        Если цена не указана, будет использована текущая цена места или цена по умолчанию для категории.
      </Typography.Paragraph>
    </Form>
  </Modal>
);

export default CategoryModal;
