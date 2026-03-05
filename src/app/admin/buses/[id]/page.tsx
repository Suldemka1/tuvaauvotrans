'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { message, Spin } from 'antd';
import LocalBusForm, { LocalBusFormValues } from '../LocalBusForm';
import { useLocalAdminEntity } from '@/shared/hooks/useLocalAdminEntity';
import type { LocalBus } from '@/lib/localAdminStore';

const EditBusPage = () => {
  const router = useRouter();
  const params = useParams();
  const id = String(params?.id || '');
  const { getItem, updateItem } = useLocalAdminEntity('buses');
  const [initialBus, setInitialBus] = useState<LocalBus | null>(null);

  useEffect(() => {
    const item = getItem(id);
    if (!item) {
      message.error('Автобус не найден');
      router.push('/admin/buses');
      return;
    }
    setInitialBus(item);
  }, [getItem, id, router]);

  if (!initialBus) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spin size="large" />
      </div>
    );
  }

  const handleSubmit = (values: LocalBusFormValues) => {
    updateItem(id, values);
    message.success('Автобус обновлен');
    router.push('/admin/buses');
  };

  return (
    <LocalBusForm
      title="Редактировать автобус"
      subtitle="Обновите информацию об автобусе"
      initialValues={initialBus}
      onSubmit={handleSubmit}
      onCancel={() => router.push('/admin/buses')}
    />
  );
};

export default EditBusPage;
