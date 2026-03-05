'use client';

import { FC } from 'react';
import { Button, DatePicker, Form, Input, InputNumber, Select, Space } from 'antd';
import dayjs from 'dayjs';
import { AdminFormLayout } from '@/shared/ui/admin/AdminFormLayout';

export interface LocalTripFormValues {
  routeNumber: string;
  from: string;
  to: string;
  busId?: string;
  driverId?: string;
  stops: {
    name: string;
    time: string;
    durationMinutes: number;
  }[];
  departureTime: string;
  arrivalTime: string;
  price: number;
  status: 'scheduled' | 'delayed' | 'cancelled';
}

interface LocalTripFormProps {
  title: string;
  subtitle: string;
  initialValues: LocalTripFormValues;
  busOptions: Array<{ value: string; label: string }>;
  driverOptions: Array<{ value: string; label: string }>;
  onSubmit: (values: LocalTripFormValues) => void;
  onCancel: () => void;
  loading?: boolean;
}

const LocalTripForm: FC<LocalTripFormProps> = ({
  title,
  subtitle,
  initialValues,
  busOptions,
  driverOptions,
  onSubmit,
  onCancel,
  loading = false,
}) => {
  const [form] = Form.useForm();

  return (
    <AdminFormLayout title={title} subtitle={subtitle} onBack={onCancel}>
      <Form
        form={form}
        layout="vertical"
        onFinish={(values) => {
          const departureTime = values.departureTime?.toISOString?.() || initialValues.departureTime;
          const arrivalTime = values.arrivalTime?.toISOString?.() || initialValues.arrivalTime;
          const stops = Array.isArray(values.stops)
            ? values.stops.map((stop: any) => ({
                name: String(stop?.name || ''),
                time: stop?.time?.toISOString?.() || new Date().toISOString(),
                durationMinutes: Number(stop?.durationMinutes || 0),
              }))
            : [];
          onSubmit({
            ...values,
            departureTime,
            arrivalTime,
            stops,
            price: Number(values.price || 0),
          });
        }}
        initialValues={{
          ...initialValues,
          departureTime: initialValues.departureTime ? dayjs(initialValues.departureTime) : dayjs(),
          arrivalTime: initialValues.arrivalTime ? dayjs(initialValues.arrivalTime) : dayjs(),
          busId: initialValues.busId || undefined,
          driverId: initialValues.driverId || undefined,
          stops: (initialValues.stops || []).map((stop) => ({
            ...stop,
            time: stop.time ? dayjs(stop.time) : dayjs(),
          })),
        }}
        size="large"
      >
        <Form.Item name="routeNumber" label="Номер рейса" rules={[{ required: true, message: 'Введите номер рейса' }]}>
          <Input placeholder="ТТ-101" />
        </Form.Item>
        <Form.Item name="from" label="Откуда" rules={[{ required: true, message: 'Введите пункт отправления' }]}>
          <Input placeholder="Кызыл" />
        </Form.Item>
        <Form.Item name="to" label="Куда" rules={[{ required: true, message: 'Введите пункт назначения' }]}>
          <Input placeholder="Ак-Довурак" />
        </Form.Item>
        <Form.Item name="busId" label="Автобус" rules={[{ required: true, message: 'Выберите автобус' }]}>
          <Select placeholder="Выберите автобус" options={busOptions} />
        </Form.Item>
        <Form.Item name="driverId" label="Водитель" rules={[{ required: true, message: 'Выберите водителя' }]}>
          <Select placeholder="Выберите водителя" options={driverOptions} />
        </Form.Item>
        <Form.Item name="departureTime" label="Отправление" rules={[{ required: true, message: 'Выберите время отправления' }]}>
          <DatePicker showTime style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="arrivalTime" label="Прибытие" rules={[{ required: true, message: 'Выберите время прибытия' }]}>
          <DatePicker showTime style={{ width: '100%' }} />
        </Form.Item>
        <Form.List name="stops">
          {(fields, { add, remove }) => (
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              {fields.map((field) => (
                <Space key={field.key} direction="vertical" style={{ width: '100%', padding: '16px', border: '1px solid var(--glass-border)', borderRadius: 12 }}>
                  <Form.Item
                    {...field}
                    name={[field.name, 'name']}
                    label="Название остановки"
                    rules={[{ required: true, message: 'Введите название остановки' }]}
                  >
                    <Input placeholder="Шагонар" />
                  </Form.Item>
                  <Form.Item
                    {...field}
                    name={[field.name, 'time']}
                    label="Дата и время остановки"
                    rules={[{ required: true, message: 'Выберите дату и время' }]}
                  >
                    <DatePicker showTime style={{ width: '100%' }} />
                  </Form.Item>
                  <Form.Item
                    {...field}
                    name={[field.name, 'durationMinutes']}
                    label="Продолжительность (минуты)"
                    rules={[{ required: true, message: 'Укажите продолжительность' }]}
                  >
                    <InputNumber min={0} style={{ width: '100%' }} />
                  </Form.Item>
                  <Button danger onClick={() => remove(field.name)}>
                    Удалить остановку
                  </Button>
                </Space>
              ))}
              <Button type="dashed" onClick={() => add({ name: '', time: dayjs(), durationMinutes: 5 })}>
                Добавить остановку
              </Button>
            </Space>
          )}
        </Form.List>
        <Form.Item name="price" label="Стоимость" rules={[{ required: true, message: 'Укажите стоимость' }]}>
          <InputNumber min={0} style={{ width: '100%' }} placeholder="Стоимость" />
        </Form.Item>
        <Form.Item name="status" label="Статус" rules={[{ required: true, message: 'Выберите статус' }]}>
          <Select
            options={[
              { value: 'scheduled', label: 'Запланирован' },
              { value: 'delayed', label: 'Задержан' },
              { value: 'cancelled', label: 'Отменен' },
            ]}
          />
        </Form.Item>
        <Form.Item>
          <Space>
            <Button size="large" onClick={onCancel}>Отмена</Button>
            <Button type="primary" htmlType="submit" size="large" loading={loading}>
              {loading ? 'Сохранение...' : 'Сохранить'}
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </AdminFormLayout>
  );
};

export default LocalTripForm;
