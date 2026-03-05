'use client';

import { FC } from 'react';
import { useRouter } from 'next/navigation';
import { EventForm, EventFormSubmit } from '@/shared/EventForm';
import { EventCreateInput } from '@/entities/Event';
import { useEventStore } from '@/stores/eventStore';
import { message } from 'antd';
import { rublesToKopecks } from '@/utils/money';
import type { MediaUpload } from '@/types/media';

const CreateEventPage: FC = () => {
  const router = useRouter();
  const { createWithFiles, isLoading } = useEventStore();

  const handleSubmit = async ({ values, schedules, media }: EventFormSubmit) => {
    try {
      const formattedSchedules =
        schedules && schedules.length
          ? schedules.map((s) => ({
              startDate: typeof s.startDate === 'string' ? s.startDate : new Date(s.startDate).toISOString(),
              duration: s.duration || 60,
            }))
          : undefined;

      const eventData: EventCreateInput & Record<string, any> = {
        name: values.name,
        description: values.description,
        location: values.location || '',
        category: values.category || 'Разное',
        isActive: values.isActive ?? true,
        price: rublesToKopecks(values.price),
        hallId: values.hallId,
        eventType: values.eventType,
        capacity: values.capacity !== undefined && values.capacity !== null ? Number(values.capacity) : undefined,
        ticketSaleStartDate: values.ticketSaleStartDate
          ? new Date(values.ticketSaleStartDate).toISOString()
          : undefined,
        ticketSaleEndDate: values.ticketSaleEndDate ? new Date(values.ticketSaleEndDate).toISOString() : undefined,
        schedules: formattedSchedules,
      };

      const mediaPayload: MediaUpload = {
        cover: media.cover,
        images: media.gallery,
        audios: media.audio,
        videos: media.video,
      };

      await createWithFiles(eventData, mediaPayload);

      message.success('Событие добавлено');
      router.push('/ticketing/events');
    } catch (error) {
      console.error('Failed to create event:', error);
      message.error('Ошибка при создании события');
    }
  };

  const handleCancel = () => {
    router.push('/ticketing/events');
  };

  return (
    <div style={{ padding: '16px' }}>
      <EventForm onSubmit={handleSubmit} onCancel={handleCancel} isLoading={isLoading} />
    </div>
  );
};

export default CreateEventPage;
