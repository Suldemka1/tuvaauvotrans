'use client';

import { useRouter } from 'next/navigation';
import { message } from 'antd';
import LocalBusForm, { LocalBusFormValues } from '../LocalBusForm';
import { useLocalAdminEntity } from '@/shared/hooks/useLocalAdminEntity';

const CreateBusPage = () => {
  const router = useRouter();
  const { createItem } = useLocalAdminEntity('buses');

  const handleSubmit = (values: LocalBusFormValues) => {
    createItem(values);
    message.success('Автобус добавлен');
    router.push('/admin/buses');
  };

  return (
    <LocalBusForm
      title="Добавить автобус"
      subtitle="Заполните данные об автобусе"
      initialValues={{
        fleetNumber: '',
        model: '',
        plateNumber: '',
        seats: 0,
        status: 'active',
        assignedRoute: '',
      }}
      onSubmit={handleSubmit}
      onCancel={() => router.push('/admin/buses')}
    />
  );
};

export default CreateBusPage;
