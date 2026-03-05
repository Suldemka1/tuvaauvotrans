'use client';

import { FC, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import EditHallClient from './EditHallClient';
import { Hall } from '@/models';
import ticketingService from '@/services/ticketingService';
import { Spin, message } from 'antd';

const Page: FC = () => {
  const params = useParams();
  const id = params?.id as string;
  const [hall, setHall] = useState<Hall | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchHall() {
      if (!id) {
        setError('ID зала не указан');
        setLoading(false);
        return;
      }

      try {
        const data = await ticketingService.getHall(id);
        setHall(data);
      } catch (err: any) {
        console.error('Error fetching hall:', err);
        const errorMessage = err?.response?.status === 404 
          ? 'Зал не найден' 
          : 'Ошибка при загрузке зала';
        setError(errorMessage);
        message.error(errorMessage);
      } finally {
        setLoading(false);
      }
    }

    fetchHall();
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

  return <EditHallClient hall={hall} />;
};

export default Page;

