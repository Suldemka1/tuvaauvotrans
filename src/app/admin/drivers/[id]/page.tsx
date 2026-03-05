'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { message, Spin } from 'antd';
import LocalDriverForm, { LocalDriverFormValues } from '../LocalDriverForm';
import { useLocalAdminEntity } from '@/shared/hooks/useLocalAdminEntity';
import type { LocalDriver } from '@/lib/localAdminStore';

const EditDriverPage = () => {
  const router = useRouter();
  const params = useParams();
  const id = String(params?.id || '');
  const { getItem, updateItem } = useLocalAdminEntity('drivers');
  const [initialDriver, setInitialDriver] = useState<LocalDriver | null>(null);

  useEffect(() => {
    const item = getItem(id);
    if (!item) {
      message.error('Водитель не найден');
      router.push('/admin/drivers');
      return;
    }
    setInitialDriver(item);
  }, [getItem, id, router]);

  if (!initialDriver) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spin size="large" />
      </div>
    );
  }

  const handleSubmit = (values: LocalDriverFormValues) => {
    updateItem(id, values);
    message.success('Водитель обновлен');
    router.push('/admin/drivers');
  };

  return (
    <LocalDriverForm
      title="Редактировать водителя"
      subtitle="Обновите информацию о водителе"
      initialValues={initialDriver}
      onSubmit={handleSubmit}
      onCancel={() => router.push('/admin/drivers')}
    />
  );
};

export default EditDriverPage;
