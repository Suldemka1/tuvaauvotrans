'use client';

import { FC, useEffect, useState } from 'react';
import HallsClient from './HallsClient';
import { Hall } from '@/models';
import ticketingService from '@/services/ticketingService';
import { Spin } from 'antd';

const Page: FC = () => {
  const [halls, setHalls] = useState<Hall[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchHalls() {
      try {
        const data = await ticketingService.getHalls();
        setHalls(data);
      } catch (error) {
        console.error('Error fetching halls:', error);
        setHalls([]);
      } finally {
        setLoading(false);
      }
    }

    fetchHalls();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <Spin size="large" />
      </div>
    );
  }

  return <HallsClient items={halls} />;
};

export default Page;

