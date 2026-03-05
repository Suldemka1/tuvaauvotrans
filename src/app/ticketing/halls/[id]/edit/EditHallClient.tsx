'use client';

import { FC, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  Form,
  Input,
  Button,
  Typography,
  message,
  Space,
} from 'antd';
import { SaveOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { Hall } from '@/models';
import ticketingService from '@/services/ticketingService';
import TinyMCEEditor from '@/shared/TinyMCEEditor';
import { AddressForm } from '@/shared/AddressForm';

const { Title } = Typography;

type Props = {
  hall: Hall;
};

const EditHallClient: FC<Props> = ({ hall }) => {
  const router = useRouter();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    form.setFieldsValue({
      name: hall.name,
      description: hall.description,
      region: hall.address?.region,
      city: hall.address?.city,
      district: hall.address?.district,
      street: hall.address?.street,
      houseNumber: hall.address?.houseNumber,
      apartment: hall.address?.apartment,
      latitude: hall.address?.latitude,
      longitude: hall.address?.longitude,
      postalCode: hall.address?.postalCode,
      addressDescription: hall.address?.description,
    });
  }, [hall, form]);

  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      const hasAddress = [
        values.region,
        values.city,
        values.district,
        values.street,
        values.houseNumber,
        values.apartment,
        values.latitude,
        values.longitude,
        values.postalCode,
        values.addressDescription,
      ].some((v) => v !== undefined && v !== null && `${v}`.trim?.() !== '');

      await ticketingService.updateHall(hall.id, {
        name: values.name,
        description: values.description,
        address: hasAddress
          ? {
              region: values.region,
              city: values.city,
              district: values.district,
              street: values.street,
              houseNumber: values.houseNumber,
              apartment: values.apartment,
              latitude: values.latitude !== undefined && values.latitude !== null ? Number(values.latitude) : undefined,
              longitude: values.longitude !== undefined && values.longitude !== null ? Number(values.longitude) : undefined,
              postalCode: values.postalCode,
              description: values.addressDescription,
            }
          : null,
      });
      message.success('Зал успешно обновлен');
      router.push('/ticketing/halls');
    } catch (error: any) {
      message.error(error?.message || 'Ошибка при обновлении зала');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '16px' }}>
      <div className="mb-8">
        <Space>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => router.back()}
            type="text"
            style={{ color: 'var(--text-primary)' }}
          >
            Назад
          </Button>
          <Title level={2} style={{ color: 'var(--text-primary)', margin: 0 }}>
            Редактирование зала
          </Title>
        </Space>
      </div>

      <Card className="glass-card">
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          autoComplete="off"
        >
          <Form.Item
            label="Название зала"
            name="name"
            rules={[
              { required: true, message: 'Пожалуйста, введите название зала' },
              { max: 500, message: 'Название не должно превышать 500 символов' },
            ]}
          >
            <Input size="large" placeholder="Например: Большой концертный зал" />
          </Form.Item>

          <Form.Item
            label="Описание"
            name="description"
            rules={[{ max: 2000, message: 'Описание не должно превышать 2000 символов' }]}
          >
            <TinyMCEEditor
              value={form.getFieldValue('description') || hall.description || ''}
              onChange={(value) => form.setFieldValue('description', value)}
              placeholder="Описание зала, его особенности и характеристики"
              height={300}
            />
          </Form.Item>

          <AddressForm title="Адрес" isLoading={loading} />

          <Form.Item>
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                icon={<SaveOutlined />}
                loading={loading}
                size="large"
              >
                Сохранить изменения
              </Button>
              <Button
                onClick={() => router.back()}
                size="large"
              >
                Отмена
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default EditHallClient;
