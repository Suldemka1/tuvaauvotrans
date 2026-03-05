import { FC } from 'react';
import { AuthTabs, AuthLoginValues, AuthRegisterValues } from '@/features/auth/ui/AuthTabs';

interface PurchaseAuthCardProps {
  isLoading: boolean;
  onLogin: (values: AuthLoginValues) => Promise<void> | void;
  onRegister: (values: AuthRegisterValues) => Promise<void> | void;
}

export const PurchaseAuthCard: FC<PurchaseAuthCardProps> = ({ isLoading, onLogin, onRegister }) => (
  <AuthTabs isLoading={isLoading} onLogin={onLogin} onRegister={onRegister} />
);
