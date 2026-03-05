import ticketingService from '@/services/ticketingService';
import { CashierManageSeatingPlan } from '../model/types';

export async function getCashierSeatingPlan(hallId: string): Promise<CashierManageSeatingPlan | null> {
  try {
    const planResponse = await ticketingService.getSeatingPlan(hallId);
    const plan = (planResponse?.data || planResponse) as CashierManageSeatingPlan;
    if (plan && (plan.planData || plan.data)) {
      return plan;
    }
    return null;
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return null;
    }
    throw error;
  }
}
