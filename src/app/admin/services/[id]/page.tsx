'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { message, Spin } from 'antd';
import LocalServiceForm, { LocalServiceFormValues } from '../LocalServiceForm';
import { useLocalAdminEntity } from '@/shared/hooks/useLocalAdminEntity';
import type { LocalService } from '@/lib/localAdminStore';

const EditServicePage = () => {
  const router = useRouter();
  const params = useParams();
  const id = String(params?.id || '');
  const { getItem, updateItem } = useLocalAdminEntity('services');
  const [initialService, setInitialService] = useState<LocalService | null>(null);

  useEffect(() => {
    const item = getItem(id);
    if (!item) {
      message.error('Сервис не найден');
      router.push('/admin/services');
      return;
    }
    setInitialService(item);
  }, [getItem, id, router]);

  if (!initialService) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spin size="large" />
      </div>
    );
  }

  const handleSubmit = (values: LocalServiceFormValues) => {
    updateItem(id, values);
    message.success('Сервис обновлен');
    router.push('/admin/services');
  };

  return (
    <LocalServiceForm
      title="Редактировать сервис"
      subtitle="Обновите информацию о сервисе"
      initialValues={initialService}
      onSubmit={handleSubmit}
      onCancel={() => router.push('/admin/services')}
    />
  );
};

export default EditServicePage;
