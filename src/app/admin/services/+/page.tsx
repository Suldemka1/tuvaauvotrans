'use client';

import { useRouter } from 'next/navigation';
import { message } from 'antd';
import LocalServiceForm, { LocalServiceFormValues } from '../LocalServiceForm';
import { useLocalAdminEntity } from '@/shared/hooks/useLocalAdminEntity';

const CreateServicePage = () => {
  const router = useRouter();
  const { createItem } = useLocalAdminEntity('services');

  const handleSubmit = (values: LocalServiceFormValues) => {
    createItem(values);
    message.success('Сервис добавлен');
    router.push('/admin/services');
  };

  return (
    <LocalServiceForm
      title="Добавить сервис"
      subtitle="Заполните данные о сервисе"
      initialValues={{
        title: '',
        description: '',
        price: 0,
        status: 'active',
      }}
      onSubmit={handleSubmit}
      onCancel={() => router.push('/admin/services')}
    />
  );
};

export default CreateServicePage;
