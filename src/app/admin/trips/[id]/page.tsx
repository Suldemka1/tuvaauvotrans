'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { message, Spin } from 'antd';
import LocalTripForm, { LocalTripFormValues } from '../LocalTripForm';
import { useLocalAdminEntity } from '@/shared/hooks/useLocalAdminEntity';
import type { LocalTrip } from '@/lib/localAdminStore';

const EditTripPage = () => {
  const router = useRouter();
  const params = useParams();
  const id = String(params?.id || '');
  const { getItem, updateItem } = useLocalAdminEntity('trips');
  const { items: buses } = useLocalAdminEntity('buses');
  const { items: drivers } = useLocalAdminEntity('drivers');
  const [initialTrip, setInitialTrip] = useState<LocalTrip | null>(null);

  useEffect(() => {
    const item = getItem(id);
    if (!item) {
      message.error('Рейс не найден');
      router.push('/admin/trips');
      return;
    }
    setInitialTrip(item);
  }, [getItem, id, router]);

  if (!initialTrip) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spin size="large" />
      </div>
    );
  }

  const handleSubmit = (values: LocalTripFormValues) => {
    updateItem(id, values);
    message.success('Рейс обновлен');
    router.push('/admin/trips');
  };

  return (
    <LocalTripForm
      title="Редактировать рейс"
      subtitle="Обновите информацию о рейсе"
      busOptions={buses.map((bus) => ({
        value: bus.id,
        label: `${bus.fleetNumber} · ${bus.model}`,
      }))}
      driverOptions={drivers.map((driver) => ({
        value: driver.id,
        label: driver.fullName,
      }))}
      initialValues={initialTrip}
      onSubmit={handleSubmit}
      onCancel={() => router.push('/admin/trips')}
    />
  );
};

export default EditTripPage;
