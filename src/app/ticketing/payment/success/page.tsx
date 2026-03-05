'use client';

import { FC, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, Result, Button, Spin, Alert, Typography } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, HomeOutlined } from '@ant-design/icons';
import ticketingService from '@/services/ticketingService';
import Link from 'next/link';

const { Title, Text } = Typography;

const PaymentSuccessPage: FC = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const orderId = searchParams.get('orderId');
  const ticketId = searchParams.get('ticketId');
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticket, setTicket] = useState<any>(null);

  useEffect(() => {
    const confirmPayment = async () => {
      if (!orderId) {
        setError('Не указан ID заказа');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const result = await ticketingService.confirmPayment({
          yandexPayOrderId: orderId,
          ticketId: ticketId || undefined,
        });

        if (result.success) {
          setIsSuccess(true);
          setTicket(result.ticket);
        } else {
          setError('Не удалось подтвердить оплату');
        }
      } catch (err: any) {
        console.error('Error confirming payment:', err);
        setError(
          err?.response?.data?.message ||
          err?.message ||
          'Ошибка при подтверждении оплаты'
        );
      } finally {
        setIsLoading(false);
      }
    };

    confirmPayment();
  }, [orderId, ticketId]);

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
            <Text>Подтверждение оплаты...</Text>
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
        <Card style={{ maxWidth: 600, width: '100%' }}>
          <Result
            status="success"
            icon={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
            title="Оплата успешно подтверждена!"
            subTitle={
              ticket ? (
                <div>
                  <Text>Билет активирован и готов к использованию.</Text>
                  {ticket.ticket_number && (
                    <div style={{ marginTop: '8px' }}>
                      <Text strong>Номер билета: {ticket.ticket_number}</Text>
                    </div>
                  )}
                </div>
              ) : (
                'Билет активирован и готов к использованию.'
              )
            }
            extra={[
              ticket?.event_id && (
                <Link key="event" href={`/events/${ticket.event_id}`}>
                  <Button type="primary">
                    Перейти к событию
                  </Button>
                </Link>
              ),
              <Link key="home" href="/">
                <Button icon={<HomeOutlined />}>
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

