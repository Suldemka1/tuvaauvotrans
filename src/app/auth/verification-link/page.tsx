'use client';

import { useState } from 'react';
import { Button, Card, Input, Result, Space, Typography, message } from 'antd';
import AuthService from '@/services/authService';

const { Title, Text } = Typography;

type Status = 'idle' | 'loading' | 'success' | 'error';

const VerificationLinkPage = () => {
  const [status, setStatus] = useState<Status>('idle');
  const [link, setLink] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleRequestLink = async () => {
    setStatus('loading');
    setError('');
    setLink('');
    try {
      const data = await AuthService.getVerificationLink();
      const maybeLink =
        data?.link ||
        data?.url ||
        data?.verificationLink ||
        data?.data?.link ||
        (typeof data === 'string' ? data : '');
      if (!maybeLink) {
        throw new Error('Ссылка не получена от сервера');
      }
      setLink(maybeLink);
      setStatus('success');
    } catch (e: any) {
      const apiMessage =
        e?.response?.data?.message ||
        e?.message ||
        'Не удалось получить ссылку для подтверждения.';
      setError(apiMessage);
      setStatus('error');
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      message.success('Ссылка скопирована');
    } catch {
      message.error('Не удалось скопировать ссылку');
    }
  };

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
        style={{ width: '100%', maxWidth: 560 }}
        styles={{ body: { padding: '40px' } }}
      >
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Title level={2} style={{ margin: 0, marginBottom: 8, color: 'var(--text-primary)' }}>
            Новая ссылка для подтверждения
          </Title>
          <Text style={{ color: 'var(--text-secondary)' }}>
            Войдите в аккаунт, чтобы получить новую ссылку
          </Text>
        </div>

        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <Button
            type="primary"
            size="large"
            loading={status === 'loading'}
            onClick={handleRequestLink}
            block
          >
            Получить ссылку
          </Button>

          {status === 'success' && (
            <Result
              status="success"
              title="Ссылка сформирована"
              subTitle="Скопируйте ссылку и откройте ее в браузере."
            />
          )}

          {status === 'error' && (
            <Result
              status="error"
              title="Ошибка"
              subTitle={error}
            />
          )}

          {link && (
            <Space direction="vertical" style={{ width: '100%' }}>
              <Input value={link} readOnly />
              <Button onClick={handleCopy} block>
                Скопировать
              </Button>
            </Space>
          )}
        </Space>
      </Card>
    </div>
  );
};

export default VerificationLinkPage;
