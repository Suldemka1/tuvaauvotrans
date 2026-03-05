'use client';

import { FC, useState } from 'react';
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
import ticketingService from '@/services/ticketingService';
import TinyMCEEditor from '@/shared/TinyMCEEditor';
import { AddressForm } from '@/shared/AddressForm';

const { Title } = Typography;

const CreateHallPage: FC = () => {
  const router = useRouter();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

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

      await ticketingService.createHall({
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
      message.success('Зал успешно создан');
      router.push('/ticketing/halls');
    } catch (error: any) {
      // Обрабатываем различные типы ошибок
      let errorMessage = 'Ошибка при создании зала';
      
      if (error?.response?.status === 401) {
        errorMessage = 'Ошибка авторизации. Пожалуйста, войдите в систему заново.';
      } else if (error?.response?.status === 403) {
        errorMessage = 'У вас нет прав для создания зала.';
      } else if (error?.response?.status === 400) {
        errorMessage = error?.response?.data?.message || error?.message || 'Неверные данные для создания зала';
      } else if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      console.error('Ошибка при создании зала:', error);
      message.error(errorMessage);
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
            Создание зала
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
            initialValue={"Концертный зал ДНТ"}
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
              value={form.getFieldValue('description') || ''}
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
                Создать зал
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

export default CreateHallPage;
