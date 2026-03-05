'use client';

import { useRouter } from 'next/navigation';
import { message } from 'antd';
import LocalDriverForm, { LocalDriverFormValues } from '../LocalDriverForm';
import { useLocalAdminEntity } from '@/shared/hooks/useLocalAdminEntity';

const CreateDriverPage = () => {
  const router = useRouter();
  const { createItem } = useLocalAdminEntity('drivers');

  const handleSubmit = (values: LocalDriverFormValues) => {
    createItem(values);
    message.success('Водитель добавлен');
    router.push('/admin/drivers');
  };

  return (
    <LocalDriverForm
      title="Добавить водителя"
      subtitle="Заполните данные о водителе"
      initialValues={{
        fullName: '',
        phone: '',
        licenseNumber: '',
        status: 'active',
        assignedBus: '',
      }}
      onSubmit={handleSubmit}
      onCancel={() => router.push('/admin/drivers')}
    />
  );
};

export default CreateDriverPage;
