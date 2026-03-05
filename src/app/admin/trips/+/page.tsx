'use client';

import { useRouter } from 'next/navigation';
import { message } from 'antd';
import LocalTripForm, { LocalTripFormValues } from '../LocalTripForm';
import { useLocalAdminEntity } from '@/shared/hooks/useLocalAdminEntity';

const CreateTripPage = () => {
  const router = useRouter();
  const { createItem } = useLocalAdminEntity('trips');
  const { items: buses } = useLocalAdminEntity('buses');
  const { items: drivers } = useLocalAdminEntity('drivers');

  const handleSubmit = (values: LocalTripFormValues) => {
    createItem(values);
    message.success('Рейс добавлен');
    router.push('/admin/trips');
  };

  return (
    <LocalTripForm
      title="Добавить рейс"
      subtitle="Заполните данные о рейсе"
      busOptions={buses.map((bus) => ({
        value: bus.id,
        label: `${bus.fleetNumber} · ${bus.model}`,
      }))}
      driverOptions={drivers.map((driver) => ({
        value: driver.id,
        label: driver.fullName,
      }))}
      initialValues={{
        routeNumber: '',
        from: '',
        to: '',
        busId: '',
        driverId: '',
        stops: [],
        departureTime: new Date().toISOString(),
        arrivalTime: new Date().toISOString(),
        price: 0,
        status: 'scheduled',
      }}
      onSubmit={handleSubmit}
      onCancel={() => router.push('/admin/trips')}
    />
  );
};

export default CreateTripPage;
