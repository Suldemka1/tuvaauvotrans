import publicHttpClient from '@/lib/publicHttpClient';
import { API_ENDPOINTS } from '@/config/api';
import { PurchaseSeatingPlan } from '../model/types';

export async function getSeatingPlan(hallId: string): Promise<PurchaseSeatingPlan | null> {
  try {
    const response = await publicHttpClient.get(API_ENDPOINTS.TICKETING.HALLS.GET_SEATING_PLAN_PUBLIC(hallId));
    
    // Контроллер возвращает { success: true, data: plan }
    // publicHttpClient.get возвращает response.data, т.е. весь объект { success: true, data: plan }
    let seatingPlan: any = null;
    
    if (response && typeof response === 'object') {
      // Если ответ имеет структуру { success: true, data: ... }
      if ('data' in response && response.data) {
        seatingPlan = response.data;
      } 
      // Если ответ уже является объектом плана (прямой ответ без обертки)
      else if ('planData' in response || 'id' in response) {
        seatingPlan = response;
      }
    }
    
    // Если planData отсутствует, но есть data, используем data как planData
    if (seatingPlan && !seatingPlan.planData && seatingPlan.data && typeof seatingPlan.data === 'object') {
      seatingPlan.planData = seatingPlan.data;
    }
    
    return seatingPlan || null;
  } catch (error: any) {
    console.error('getSeatingPlan error:', error);
    if (error?.response?.status === 404) {
      return null;
    }
    throw error;
  }
}
