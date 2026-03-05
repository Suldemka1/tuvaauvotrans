'use client';

import { FC, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { EventForm, EventFormSubmit } from '@/shared/EventForm';
import { Event } from '@/entities/Event';
import { useEventStore } from '@/stores/eventStore';
import { Spin, message } from 'antd';
import httpClient from '@/lib/httpClient';
import { API_ENDPOINTS } from '@/config/api';
import { EventModel } from '@/models';
import layoutStyles from '@/shared/styles/layout.module.css';
import { rublesToKopecks } from '@/utils/money';
import type { MediaUpload } from '@/types/media';

const EditEventPage: FC = () => {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id as string;
  const { updateWithFiles, deleteFile } = useEventStore();
  const [isSaving, setIsSaving] = useState(false);
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchEvent() {
      try {
        setLoading(true);
        const data = await httpClient.get(API_ENDPOINTS.TICKETING.EVENTS.GET(eventId));
        console.log('Raw event data from API:', data);
        const eventData = data.data || data;
        console.log('Processed eventData:', eventData);
        console.log('eventData.schedules:', eventData.schedules);
        console.log('eventData.ticketSaleStartDate:', eventData.ticketSaleStartDate);
        console.log('eventData.ticketSaleEndDate:', eventData.ticketSaleEndDate);
        
        const eventModel = EventModel.fromJson(eventData);
        const eventEntity: Event = {
          id: eventModel.id,
          name: eventModel.name,
          description: eventModel.description,
          address: eventData.address
            ? {
                id: eventData.address.id,
                street: eventData.address.street,
                city: eventData.address.city,
                region: eventData.address.region,
                district: eventData.address.district,
                houseNumber: eventData.address.houseNumber,
                apartment: eventData.address.apartment,
              }
            : undefined,
          startDate: eventData.startDate || eventModel.startDate,
          endDate: eventData.endDate,
          schedules:
            eventData.schedules && Array.isArray(eventData.schedules) && eventData.schedules.length > 0
              ? (() => {
                  const seen = new Set<string>();
                  return eventData.schedules
                    .filter((s: { id?: string; startDate?: string; duration?: number }) => {
                      const key = s.id ?? (s.startDate ? `${s.startDate}-${s.duration ?? 60}` : null);
                      if (!key || seen.has(key)) return false;
                      seen.add(key);
                      return true;
                    })
                    .map((s: any) => ({
                      id: s.id,
                      eventId: s.eventId,
                      startDate: s.startDate,
                      duration: s.duration || 60,
                      endDate: s.endDate,
                      createdAt: s.createdAt,
                      updatedAt: s.updatedAt,
                    }));
                })()
              : undefined,
          price: eventModel.price,
          category: eventModel.category,
          cover: eventData.cover || eventModel.cover,
          images:
            eventData.images && Array.isArray(eventData.images) && eventData.images.length > 0
              ? eventData.images.filter((img: any) => img && (typeof img === 'object' && img.id && img.link))
              : Array.isArray(eventModel.images) && eventModel.images.length > 0
                ? eventModel.images.filter((img: any) => typeof img === 'object' && img.id && img.link)
                : [],
          audios:
            eventData.audios && Array.isArray(eventData.audios) && eventData.audios.length > 0
              ? eventData.audios.filter((file: any) => file && file.id && file.link)
              : eventModel.audios && Array.isArray(eventModel.audios) && eventModel.audios.length > 0
                ? eventModel.audios.filter((file: any) => file && file.id && file.link)
                : [],
          videos:
            eventData.videos && Array.isArray(eventData.videos) && eventData.videos.length > 0
              ? eventData.videos.filter((file: any) => file && file.id && file.link)
              : eventModel.videos && Array.isArray(eventModel.videos) && eventModel.videos.length > 0
                ? eventModel.videos.filter((file: any) => file && file.id && file.link)
                : [],
          documents:
            eventData.documents && Array.isArray(eventData.documents) && eventData.documents.length > 0
              ? eventData.documents.filter((file: any) => file && file.id && file.link)
              : eventModel.documents && Array.isArray(eventModel.documents) && eventModel.documents.length > 0
                ? eventModel.documents.filter((file: any) => file && file.id && file.link)
                : [],
          isActive: eventModel.isActive,
          hallId: eventData.hallId || eventModel.hallId,
          eventType: eventData.eventType,
          capacity: eventData.capacity,
          soldTickets: eventData.soldTickets,
          ticketSaleStartDate: eventData.ticketSaleStartDate,
          ticketSaleEndDate: eventData.ticketSaleEndDate,
          videoTour: eventData.videoTour,
          createdAt: eventModel.createdAt,
          updatedAt: eventModel.updatedAt,
        };
        console.log('Final eventEntity:', eventEntity);
        console.log('eventEntity.schedules:', eventEntity.schedules);
        console.log('eventEntity.ticketSaleStartDate:', eventEntity.ticketSaleStartDate);
        console.log('eventEntity.ticketSaleEndDate:', eventEntity.ticketSaleEndDate);
        setEvent(eventEntity);
      } catch (error) {
        console.error('Error fetching event:', error);
        message.error('Ошибка при загрузке события');
      } finally {
        setLoading(false);
      }
    }
    if (eventId) {
      fetchEvent();
    }
  }, [eventId]);

  const buildPayload = ({ values, schedules }: EventFormSubmit) => {
    const formattedSchedules =
      schedules && schedules.length
        ? schedules.map((s: any) => ({
            startDate: typeof s.startDate === 'string' ? s.startDate : new Date(s.startDate).toISOString(),
            duration: s.duration || 60,
          }))
        : undefined;

    return {
      name: values.name,
      description: values.description,
      location: values.location || '',
      category: values.category || 'Разное',
      isActive: values.isActive ?? true,
      price: rublesToKopecks(values.price),
      eventType: values.eventType,
      capacity: values.capacity !== undefined && values.capacity !== null ? Number(values.capacity) : undefined,
      ticketSaleStartDate: values.ticketSaleStartDate
        ? new Date(values.ticketSaleStartDate).toISOString()
        : undefined,
      ticketSaleEndDate: values.ticketSaleEndDate ? new Date(values.ticketSaleEndDate).toISOString() : undefined,
      schedules: formattedSchedules,
    };
  };

  const handleSubmit = async (payload: EventFormSubmit) => {
    setIsSaving(true);
    try {
      const eventData = buildPayload(payload);
      delete (eventData as any).hallId;
      const media: MediaUpload = {
        cover: payload.media.cover ?? null,
        images: payload.media.gallery,
        audios: payload.media.audio,
        videos: payload.media.video,
      };

      const mediaHasFiles = Boolean(media.cover) || (media.images?.length ?? 0) > 0 || (media.audios?.length ?? 0) > 0 || (media.videos?.length ?? 0) > 0 || (media.documents?.length ?? 0) > 0;
      if (mediaHasFiles) {
        await updateWithFiles(eventId, eventData, media);
      } else {
        await httpClient.patch(API_ENDPOINTS.TICKETING.EVENTS.UPDATE(eventId), eventData);
      }
      message.success('Событие успешно обновлено');
      router.push('/ticketing/events');
    } catch (error: any) {
      console.error('Error updating event:', error);
      message.error(error?.response?.data?.message || 'Ошибка при обновлении события');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemoveExistingImage = async (imageId: string) => {
    if (!event) return;
    try {
      await deleteFile(event.id, imageId);
      setEvent({
        ...event,
        images: event.images?.filter((img: any) => img.id !== imageId) || [],
      });
      message.success('Изображение удалено');
    } catch (error) {
      console.error('Ошибка удаления изображения', error);
      message.error('Не удалось удалить изображение');
    }
  };

  const handleRemoveExistingCover = async () => {
    if (!event?.cover?.id) return;
    try {
      await deleteFile(event.id, event.cover.id);
      setEvent({
        ...event,
        cover: undefined,
      });
      message.success('Обложка удалена');
    } catch (error) {
      console.error('Ошибка удаления обложки', error);
      message.error('Не удалось удалить обложку');
    }
  };

  const handleCancel = () => {
    router.push('/ticketing/events');
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className={layoutStyles.alert}>
        <div className={layoutStyles.rowBetween}>
          <div style={{ marginLeft: '12px' }}>
            <h3 className={layoutStyles.alertTitle}>Событие не найдено</h3>
            <div className={layoutStyles.alertText}>Событие с указанным ID не существует.</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '16px', color: '#FFFFFF' }}>
      <EventForm
        title="Редактировать событие"
        subtitle="Внесите изменения в информацию о событии."
        event={event}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isLoading={isSaving}
        onRemoveExistingImage={handleRemoveExistingImage}
        onRemoveExistingCover={handleRemoveExistingCover}
      />
    </div>
  );
};

export default EditEventPage;
