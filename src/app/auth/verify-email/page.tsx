'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button, Card, Result, Spin, Typography } from 'antd';
import AuthService from '@/services/authService';

const { Title, Text } = Typography;

type VerifyStatus = 'idle' | 'loading' | 'success' | 'error' | 'missing';

const VerifyEmailPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const [status, setStatus] = useState<VerifyStatus>('idle');
  const [message, setMessage] = useState<string>('');
  const didRun = useRef(false);

  useEffect(() => {
    if (didRun.current) {
      return;
    }
    didRun.current = true;

    if (!token) {
      setStatus('missing');
      setMessage('Токен отсутствует или ссылка повреждена.');
      return;
    }

    setStatus('loading');
    AuthService.verifyEmail(token)
      .then(() => {
        setStatus('success');
        setMessage('Email успешно подтвержден. Теперь вы можете войти.');
      })
      .catch((error: any) => {
        const apiMessage =
          error?.response?.data?.message ||
          error?.message ||
          'Неверный или истекший токен.';
        setStatus('error');
        setMessage(apiMessage);
      });
  }, [token]);

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--page-gradient)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <Card
        className="glass-card"
        style={{ width: '100%', maxWidth: 520 }}
        styles={{ body: { padding: '40px' } }}
      >
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Title level={2} style={{ margin: 0, marginBottom: 8, color: 'var(--text-primary)' }}>
            Подтверждение email
          </Title>
          <Text style={{ color: 'var(--text-secondary)' }}>
            Завершаем регистрацию
          </Text>
        </div>

        {status === 'loading' && (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <Spin size="large" />
            <div style={{ marginTop: 16, color: 'var(--text-secondary)' }}>
              Проверяем ссылку...
            </div>
          </div>
        )}

        {status !== 'loading' && status !== 'idle' && (
          <Result
            status={status === 'success' ? 'success' : status === 'missing' ? 'warning' : 'error'}
            title={status === 'success' ? 'Готово' : status === 'missing' ? 'Ссылка недействительна' : 'Не удалось подтвердить'}
            subTitle={message}
            extra={[
              <Button key="login" type="primary" onClick={() => router.push('/auth')}>
                Перейти ко входу
              </Button>,
            ]}
          />
        )}
      </Card>
    </div>
  );
};

export default VerifyEmailPage;
