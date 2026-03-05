'use client';

import { FC, useEffect, useState } from 'react';
import EventsClient from './EventsClient';
import { Event as EventModel, EventModel as EventUtils } from '@/models';
import { API_ENDPOINTS } from '@/config/api';
import httpClient from '@/lib/httpClient';
import { Spin } from 'antd';

const Page: FC = () => {
  console.log('🔵 [EventsPage] Component rendering');
  const [events, setEvents] = useState<EventModel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchEvents() {
      try {
        console.log('🔵 [EventsPage] useEffect triggered');
        console.log('🔵 [EventsPage] API_ENDPOINTS.TICKETING.EVENTS.LIST:', API_ENDPOINTS.TICKETING.EVENTS.LIST);
        console.log('🔵 [EventsPage] httpClient:', httpClient);
        
        const endpoint = API_ENDPOINTS.TICKETING.EVENTS.LIST;
        console.log('🔵 [EventsPage] Calling httpClient.get with:', endpoint);
        
        const data = await httpClient.get(endpoint);
        
        console.log('🟢 [EventsPage] Events API response:', { 
          data, 
          isArray: Array.isArray(data),
          hasData: !!data?.data,
          hasSuccess: !!data?.success,
          dataType: typeof data 
        });
        
        // Обрабатываем разные форматы ответа
        let list: any[] = [];
        if (Array.isArray(data)) {
          list = data;
        } else if (data?.data && Array.isArray(data.data)) {
          list = data.data;
        } else if (data?.success && Array.isArray(data.data)) {
          list = data.data;
        }
        
        console.log('🟢 [EventsPage] Parsed events list:', { count: list.length, firstItem: list[0] });
        const parsedEvents = list.map(EventUtils.fromJson);
        setEvents(parsedEvents);
      } catch (error) {
        console.error('🔴 [EventsPage] Error fetching events:', error);
        console.error('🔴 [EventsPage] Error details:', {
          message: error instanceof Error ? error.message : 'Unknown error',
          stack: error instanceof Error ? error.stack : undefined,
          response: (error as any)?.response?.data,
          status: (error as any)?.response?.status,
        });
        setEvents([]);
      } finally {
        setLoading(false);
      }
    }

    console.log('🔵 [EventsPage] Component mounted, starting fetchEvents');
    fetchEvents();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <Spin size="large" />
      </div>
    );
  }

  return <EventsClient items={events} />;
};

export default Page;

