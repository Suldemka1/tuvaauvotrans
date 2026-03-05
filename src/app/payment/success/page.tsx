'use client';

import { FC, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, Result, Button, Spin, Typography, Alert } from 'antd';
import { CheckCircleOutlined, HomeOutlined, IdcardOutlined } from '@ant-design/icons';
import ticketingService from '@/services/ticketingService';
import AuthService from '@/services/authService';
import Link from 'next/link';

const { Text, Title } = Typography;

const PaymentSuccessPage: FC = () => {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const ticketId = searchParams.get('ticketId');
  const ticketIdsParam = searchParams.get('ticketIds'); // Поддерживаем множественное число
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticket, setTicket] = useState<any>(null);
  const [tickets, setTickets] = useState<any[]>([]);
  const lastConfirmedOrderIdRef = useRef<string | null>(null);

  useEffect(() => {
    const confirmPayment = async () => {
      if (!orderId) {
        setError('Не указан ID заказа. Проверьте URL страницы.');
        setIsLoading(false);
        return;
      }

      // Не допускаем повторный вызов подтверждения для одного orderId.
      // В dev-режиме React может вызывать эффекты повторно, а также ререндеры не должны запускать confirm снова.
      if (lastConfirmedOrderIdRef.current === orderId) {
        return;
      }
      lastConfirmedOrderIdRef.current = orderId;

      // Парсим ticketIds если они переданы через запятую
      const ticketIds = ticketIdsParam
        ? ticketIdsParam.split(',').map((id) => id.trim()).filter(Boolean)
        : ticketId
          ? [ticketId]
          : [];

      // Проверяем наличие токена (необязательно, но полезно для логирования)
      const token = AuthService.getToken();
      const user = AuthService.getCurrentAdmin();
      
      console.log('Payment confirmation started:', {
        orderId,
        ticketId,
        ticketIds,
        ticketIdsParam,
        hasToken: !!token,
        hasUser: !!user,
        userEmail: user?.email,
      });

      try {
        setIsLoading(true);
        
        // Отправляем запрос на подтверждение оплаты
        // Бэкенд находит все билеты по yandexPayOrderId, поэтому ticketId необязателен
        // Но передаем первый ticketId для обратной совместимости
        const result = await ticketingService.confirmPayment({
          yandexPayOrderId: orderId,
          ticketId: ticketIds.length > 0 ? ticketIds[0] : ticketId || undefined,
        });

        console.log('Payment confirmation result:', result);

        if (result.success) {
          setIsSuccess(true);
          setTicket(result.ticket);
          // Если API возвращает массив билетов, используем его
          if (Array.isArray(result.tickets)) {
            setTickets(result.tickets);
          } else if (result.ticket) {
            setTickets([result.ticket]);
          }
        } else {
          setError(result.message || 'Не удалось подтвердить оплату. Попробуйте обновить страницу.');
        }
      } catch (err: any) {
        console.error('Error confirming payment:', err);
        console.error('Error details:', {
          message: err?.message,
          response: err?.response?.data,
          status: err?.response?.status,
        });
        
        // Более детальная обработка ошибок
        let errorMessage = 'Ошибка при подтверждении оплаты';
        
        if (err?.response?.status === 401) {
          errorMessage = 'Ошибка авторизации. Пожалуйста, войдите в систему и попробуйте снова.';
        } else if (err?.response?.status === 404) {
          errorMessage = 'Билет не найден. Возможно, заказ был отменен.';
        } else if (err?.response?.status === 400) {
          errorMessage = err?.response?.data?.message || 'Неверный запрос. Проверьте параметры заказа.';
        } else if (err?.response?.data?.message) {
          errorMessage = err.response.data.message;
        } else if (err?.message) {
          errorMessage = err.message;
        }
        
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    confirmPayment();
  }, [orderId, ticketId, ticketIdsParam]);

  if (isLoading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'var(--page-gradient)',
      }}>
        <Card style={{ maxWidth: 500, width: '100%', textAlign: 'center' }}>
          <Spin size="large" />
          <div style={{ marginTop: '16px' }}>
            <Text style={{ color: 'white' }}>Подтверждение оплаты...</Text>
          </div>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'var(--page-gradient)',
        padding: '20px',
      }}>
        <Card style={{ maxWidth: 600, width: '100%' }}>
          <Result
            status="error"
            title="Ошибка подтверждения оплаты"
            subTitle={error}
            extra={[
              <Link key="home" href="/">
                <Button type="primary" icon={<HomeOutlined />}>
                  На главную
                </Button>
              </Link>,
              orderId && ticketId && (
                <Button 
                  key="retry" 
                  onClick={() => window.location.reload()}
                >
                  Попробовать снова
                </Button>
              ),
            ]}
          />
        </Card>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'var(--page-gradient)',
        padding: '20px',
      }}>
        <Card 
          style={{ 
            maxWidth: 600, 
            width: '100%',
            borderRadius: '16px',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
          }}
        >
          <Result
            status="success"
            icon={<CheckCircleOutlined style={{ color: '#52c41a', fontSize: '72px' }} />}
            title={
              <Title level={3} style={{ marginTop: '16px', color: '#52c41a' }}>
                Оплата успешно подтверждена!
              </Title>
            }
            subTitle={
              tickets.length > 0 || ticket ? (
                <div style={{ marginTop: '24px' }}>
                  <Alert
                    message={tickets.length > 1 ? `${tickets.length} билета активированы` : 'Билет активирован'}
                    description={tickets.length > 1 
                      ? `Ваши ${tickets.length} билета успешно активированы и готовы к использованию.`
                      : 'Ваш билет успешно активирован и готов к использованию.'}
                    type="success"
                    showIcon
                    style={{ marginBottom: '24px' }}
                  />
                  
                  {(tickets.length > 0 ? tickets : [ticket]).map((t: any, index: number) => (
                    <Card 
                      key={t?.id || index}
                      style={{ 
                        backgroundColor: '#f6ffed', 
                        borderColor: '#b7eb8f',
                        marginBottom: '16px',
                      }}
                    >
                      <div style={{ textAlign: 'center' }}>
                        <IdcardOutlined style={{ fontSize: '32px', color: '#52c41a', marginBottom: '8px' }} />
                        <div>
                          <Text type="secondary" style={{ fontSize: '12px' }}>
                            {tickets.length > 1 ? `Билет ${index + 1}` : 'Номер билета'}
                          </Text>
                          {t?.ticket_number && (
                            <div>
                              <Text strong style={{ fontSize: '20px', color: '#52c41a' }}>
                                {t.ticket_number}
                              </Text>
                            </div>
                          )}
                        </div>
                        {t?.event_title && (
                          <div style={{ marginTop: '12px' }}>
                            <Text type="secondary">Событие: </Text>
                            <Text strong>{t.event_title}</Text>
                          </div>
                        )}
                        {t?.seat_number && (
                          <div style={{ marginTop: '8px' }}>
                            <Text type="secondary">Место: </Text>
                            <Text strong>{t.seat_number}</Text>
                          </div>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <Alert
                  message="Билет активирован"
                  description="Ваш билет успешно активирован и готов к использованию."
                  type="success"
                  showIcon
                  style={{ marginTop: '24px' }}
                />
              )
            }
            extra={[
              ticket?.event_id && (
                <Link key="event" href={`/events/${ticket.event_id}`}>
                  <Button type="primary" size="large" style={{ marginRight: '8px' }}>
                    Перейти к событию
                  </Button>
                </Link>
              ),
              <Link key="home" href="/">
                <Button size="large" icon={<HomeOutlined />}>
                  На главную
                </Button>
              </Link>,
            ]}
          />
        </Card>
      </div>
    );
  }

  return null;
};

export default PaymentSuccessPage;

