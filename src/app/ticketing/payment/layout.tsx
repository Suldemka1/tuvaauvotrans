'use client';

import { FC } from 'react';

interface PaymentLayoutProps {
  children: React.ReactNode;
}

/**
 * Layout для страниц оплаты без требования авторизации
 * Пользователь может быть не авторизован при возврате с Yandex Pay
 */
const PaymentLayout: FC<PaymentLayoutProps> = ({ children }) => {
  return (
    <div
      style={{
        background: 'var(--page-background)',
        backgroundImage: 'var(--page-gradient)',
        backgroundAttachment: 'fixed',
        minHeight: '100vh',
        height: '100%',
      }}
    >
      {children}
    </div>
  );
};

export default PaymentLayout;
