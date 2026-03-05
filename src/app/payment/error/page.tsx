'use client';

import { FC } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, Result, Button, Typography } from 'antd';
import { CloseCircleOutlined, HomeOutlined } from '@ant-design/icons';
import Link from 'next/link';

const { Text } = Typography;

const PaymentErrorPage: FC = () => {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const ticketId = searchParams.get('ticketId');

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
          icon={<CloseCircleOutlined style={{ color: '#ff4d4f' }} />}
          title="Ошибка при оплате"
          subTitle={
            <div>
              <Text>Произошла ошибка при обработке платежа.</Text>
              {orderId && (
                <div style={{ marginTop: '8px' }}>
                  <Text type="secondary">ID заказа: {orderId}</Text>
                </div>
              )}
              <div style={{ marginTop: '16px' }}>
                <Text>Пожалуйста, попробуйте оплатить билет снова или обратитесь в службу поддержки.</Text>
              </div>
            </div>
          }
          extra={[
            ticketId && (
              <Link key="retry" href={`/events/${ticketId}/purchase`}>
                <Button type="primary">
                  Попробовать снова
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
};

export default PaymentErrorPage;




