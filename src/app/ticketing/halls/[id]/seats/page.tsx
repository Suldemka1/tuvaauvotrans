'use client';

import { FC, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import SeatsManagementClient from './SeatsManagementClient';
import { Hall } from '@/models';
import ticketingService from '@/services/ticketingService';
import { Spin, message } from 'antd';

const Page: FC = () => {
  const params = useParams();
  const id = params?.id as string;
  const [hall, setHall] = useState<Hall | null>(null);
  const [seats, setSeats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      if (!id) {
        setError('ID зала не указан');
        setLoading(false);
        return;
      }

      try {
        // Загружаем зал и места параллельно
        const [hallData, seatsData] = await Promise.all([
          ticketingService.getHall(id).catch((err) => {
            console.error('Error fetching hall:', err);
            throw err;
          }),
          ticketingService.getHallSeats(id).catch((err) => {
            console.warn('Error fetching seats:', err);
            return []; // Возвращаем пустой массив, если места не загрузились
          }),
        ]);

        setHall(hallData);
        setSeats(Array.isArray(seatsData) ? seatsData : []);
      } catch (err: any) {
        console.error('Error fetching data:', err);
        const errorMessage = err?.response?.status === 404 
          ? 'Зал не найден' 
          : 'Ошибка при загрузке данных';
        setError(errorMessage);
        message.error(errorMessage);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (error || !hall) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <p style={{ color: '#ff4d4f' }}>{error || 'Зал не найден'}</p>
      </div>
    );
  }

  return <SeatsManagementClient hall={hall} initialSeats={seats} />;
};

export default Page;

