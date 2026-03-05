import httpClient from '@/lib/httpClient';
import { API_ENDPOINTS } from '@/config/api';
import { Ticket, TicketModel, TicketStatus } from '@/models/Ticket';
import { Order, OrderModel, OrderStatus } from '@/models/Order';
import { Hall, HallModel } from '@/models/Hall';
import { kopecksToRubles } from '@/utils/money';

// Интерфейсы для запросов
export interface CreateTicketRequest {
  event_id: string;
  customer_name: string;
  customer_surname: string;
  customer_email: string;
  customer_phone: string;
  quantity: number;
  places?: Array<{ placeId: string }>;
}

export interface TicketListRequest {
  customer_email?: string;
  status?: TicketStatus;
  event_id?: string;
  schedule_id?: string;
  scheduleId?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: string;
}

export interface CreateOrderRequest {
  cart_items: Array<{
    event_id: string;
    event_title: string;
    event_location: string;
    event_date: string;
    event_time: string;
    price: number;
    quantity: number;
    total_price: number;
  }>;
  customer_name: string;
  customer_email: string;
  payment_method: string;
}

export interface OrderListRequest {
  customer_email?: string;
  status?: OrderStatus;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: string;
}

export interface UpdateOrderStatusRequest {
  order_id: string;
  status: OrderStatus;
}

export interface PurchaseEventTicketsRequest {
  quantity: number;
  category?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  paymentMethod?: string;
}

export interface PurchaseConcertTicketsRequest {
  seatIds: string[];
  scheduleId?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  paymentMethod?: string;
}

export interface ReserveSeatsRequest {
  seatIds: string[];
  customerName?: string;
  customerEmail?: string;
  reservationDurationMinutes?: number;
}

export interface CreateHallRequest {
  name: string;
  description?: string;
  address?: Record<string, any> | null;
}

export interface UpdateHallRequest {
  name?: string;
  description?: string;
  address?: Record<string, any> | null;
}

export interface BulkCreateSeatsRequest {
  hallId: string;
  rows: Array<{
    row: string;
    seats: number;
    category?: string;
    price?: number;
  }>;
}

class TicketingService {
  // ========== Билеты ==========

  async getTickets(params?: TicketListRequest): Promise<{ tickets: Ticket[]; pagination: any }> {
    const queryParams = new URLSearchParams();
    if (params?.customer_email) queryParams.append('customer_email', params.customer_email);
    if (params?.status !== undefined) queryParams.append('status', params.status.toString());
    if (params?.event_id) queryParams.append('event_id', params.event_id);
    if (params?.schedule_id) queryParams.append('schedule_id', params.schedule_id);
    if (params?.scheduleId) queryParams.append('schedule_id', params.scheduleId);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params?.sortOrder) queryParams.append('sortOrder', params.sortOrder);

    const url = `${API_ENDPOINTS.TICKETING.TICKETS.LIST}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const data = await httpClient.get(url);
    
    if (data.tickets) {
      return {
        tickets: TicketModel.fromList(data.tickets),
        pagination: data.pagination || {},
      };
    }
    
    // Если данные приходят в другом формате
    const tickets = Array.isArray(data) ? data : (data.data || []);
    return {
      tickets: TicketModel.fromList(tickets),
      pagination: data.pagination || {},
    };
  }

  async getTicket(id: string): Promise<Ticket> {
    const data = await httpClient.get(API_ENDPOINTS.TICKETING.TICKETS.GET(id));
    return TicketModel.fromJson(data);
  }

  async createTicket(request: CreateTicketRequest): Promise<Ticket> {
    const data = await httpClient.post(API_ENDPOINTS.TICKETING.TICKETS.CREATE, request);
    return TicketModel.fromJson(data);
  }

  async updateTicketStatus(id: string): Promise<Ticket> {
    const data = await httpClient.put(API_ENDPOINTS.TICKETING.TICKETS.UPDATE_STATUS(id));
    return TicketModel.fromJson(data);
  }

  async deleteTicket(id: string): Promise<void> {
    await httpClient.delete(API_ENDPOINTS.TICKETING.TICKETS.DELETE(id));
  }

  async validateTicket(id: string): Promise<Ticket> {
    const data = await httpClient.post(API_ENDPOINTS.TICKETING.TICKETS.VALIDATE(id));
    return TicketModel.fromJson(data);
  }

  async checkTicketAvailability(id: string): Promise<boolean> {
    try {
      await httpClient.get(API_ENDPOINTS.TICKETING.TICKETS.CHECK_AVAILABILITY(id));
      return true;
    } catch {
      return false;
    }
  }

  async purchaseEventTickets(eventId: string, request: PurchaseEventTicketsRequest): Promise<Ticket[]> {
    const data = await httpClient.post(API_ENDPOINTS.TICKETING.TICKETS.PURCHASE_EVENT(eventId), request);
    if (data.tickets) {
      return TicketModel.fromList(data.tickets);
    }
    return TicketModel.fromList(Array.isArray(data) ? data : []);
  }

  async purchaseConcertTickets(eventId: string, request: PurchaseConcertTicketsRequest): Promise<Ticket[]> {
    const data = await httpClient.post(API_ENDPOINTS.TICKETING.TICKETS.PURCHASE_CONCERT(eventId), request);
    if (data.tickets) {
      return TicketModel.fromList(data.tickets);
    }
    return TicketModel.fromList(Array.isArray(data) ? data : []);
  }

  async reserveSeats(eventId: string, request: ReserveSeatsRequest): Promise<Ticket[]> {
    const data = await httpClient.post(API_ENDPOINTS.TICKETING.TICKETS.RESERVE_SEATS(eventId), request);
    if (data.tickets) {
      return TicketModel.fromList(data.tickets);
    }
    return TicketModel.fromList(Array.isArray(data) ? data : []);
  }

  async checkEventAvailability(eventId: string, quantity: number): Promise<any> {
    return await httpClient.get(`${API_ENDPOINTS.TICKETING.TICKETS.CHECK_EVENT_AVAILABILITY(eventId)}?quantity=${quantity}`);
  }

  async checkSeatsAvailability(eventId: string, seatIds: string[]): Promise<any> {
    return await httpClient.post(API_ENDPOINTS.TICKETING.TICKETS.CHECK_SEATS_AVAILABILITY(eventId), { seatIds });
  }

  async getAvailableSeats(eventId: string): Promise<any[]> {
    const data = await httpClient.get(API_ENDPOINTS.TICKETING.TICKETS.GET_AVAILABLE_SEATS(eventId));
    return data.seats || data.data || [];
  }

  async getSeatMap(eventId: string): Promise<any[]> {
    const data = await httpClient.get(API_ENDPOINTS.TICKETING.TICKETS.GET_SEAT_MAP(eventId));
    return data.seats || data.data || [];
  }

  // ========== Заказы ==========

  async getOrders(params?: OrderListRequest): Promise<{ orders: Order[]; pagination: any }> {
    const queryParams = new URLSearchParams();
    if (params?.customer_email) queryParams.append('customer_email', params.customer_email);
    if (params?.status !== undefined) queryParams.append('status', params.status.toString());
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params?.sortOrder) queryParams.append('sortOrder', params.sortOrder);

    const url = `${API_ENDPOINTS.TICKETING.ORDERS.LIST}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const data = await httpClient.get(url);
    
    if (data.orders) {
      return {
        orders: OrderModel.fromList(data.orders),
        pagination: data.pagination || {},
      };
    }
    
    if (data.tickets) {
      const ordersMap = new Map<string, any>();
      for (const ticket of data.tickets) {
        const orderKey = ticket.transactionId || ticket.id;
        if (!ordersMap.has(orderKey)) {
          ordersMap.set(orderKey, {
            id: orderKey,
            tickets: [],
            totalAmount: 0,
            orderDate: ticket.purchase_date || ticket.createdAt,
            status: ticket.status === 0 ? 1 : ticket.status === 2 ? 3 : 0,
            customerName: ticket.customer_name,
            customerEmail: ticket.customer_email,
            paymentMethod: ticket.transactionId ? 'online' : 'cash',
            createdAt: ticket.createdAt,
            updatedAt: ticket.updatedAt,
          });
        }
        const order = ordersMap.get(orderKey);
        order.tickets.push(ticket);
        order.totalAmount += parseFloat(ticket.price || '0');
      }
      const orders = Array.from(ordersMap.values());
      return {
        orders: OrderModel.fromList(orders),
        pagination: data.pagination || {},
      };
    }
    
    const orders = Array.isArray(data) ? data : (data.data || []);
    return {
      orders: OrderModel.fromList(orders),
      pagination: data.pagination || {},
    };
  }

  async getOrder(id: string): Promise<Order> {
    const data = await httpClient.get(API_ENDPOINTS.TICKETING.ORDERS.GET(id));
    return OrderModel.fromJson(data);
  }

  async createOrder(request: CreateOrderRequest): Promise<Order> {
    const data = await httpClient.post(API_ENDPOINTS.TICKETING.ORDERS.CREATE, request);
    return OrderModel.fromJson(data);
  }

  async updateOrderStatus(id: string, status: OrderStatus): Promise<Order> {
    const data = await httpClient.put(API_ENDPOINTS.TICKETING.ORDERS.UPDATE_STATUS(id), { status });
    return OrderModel.fromJson(data);
  }

  async deleteOrder(id: string): Promise<void> {
    await httpClient.delete(API_ENDPOINTS.TICKETING.ORDERS.DELETE(id));
  }

  // ========== События ==========

  async getEvents(): Promise<any[]> {
    const data = await httpClient.get(API_ENDPOINTS.TICKETING.EVENTS.LIST);
    return data.data || data || [];
  }

  async getEvent(id: string): Promise<any> {
    return await httpClient.get(API_ENDPOINTS.TICKETING.EVENTS.GET(id));
  }

  async getActiveEvents(): Promise<any[]> {
    const data = await httpClient.get(API_ENDPOINTS.TICKETING.EVENTS.ACTIVE);
    return Array.isArray(data) ? data : [];
  }

  async getUpcomingEvents(): Promise<any[]> {
    const data = await httpClient.get(API_ENDPOINTS.TICKETING.EVENTS.UPCOMING);
    return Array.isArray(data) ? data : [];
  }

  // ========== Залы ==========

  async getHalls(): Promise<Hall[]> {
    try {
      console.log('🔵 [TicketingService] Loading halls from:', API_ENDPOINTS.TICKETING.HALLS.LIST);
      const data = await httpClient.get(API_ENDPOINTS.TICKETING.HALLS.LIST);
      console.log('🟢 [TicketingService] Halls response:', { data, isArray: Array.isArray(data), hasData: !!data?.data });
      
      if (data?.data && Array.isArray(data.data)) {
        return HallModel.fromList(data.data);
      }
      if (Array.isArray(data)) {
        return HallModel.fromList(data);
      }
      if (data?.success && Array.isArray(data.data)) {
        return HallModel.fromList(data.data);
      }
      console.warn('⚠️ [TicketingService] Unexpected halls response format:', data);
      return [];
    } catch (error) {
      console.error('🔴 [TicketingService] Error loading halls:', error);
      throw error;
    }
  }

  async getHall(id: string): Promise<Hall> {
    const data = await httpClient.get(API_ENDPOINTS.TICKETING.HALLS.GET(id));
    return HallModel.fromJson(data.data || data);
  }

  async createHall(request: CreateHallRequest): Promise<Hall> {
    const data = await httpClient.post(API_ENDPOINTS.TICKETING.HALLS.CREATE, request);
    return HallModel.fromJson(data.data || data);
  }

  async updateHall(id: string, request: UpdateHallRequest): Promise<Hall> {
    const data = await httpClient.put(API_ENDPOINTS.TICKETING.HALLS.UPDATE(id), request);
    return HallModel.fromJson(data.data || data);
  }

  async getHallSeats(hallId: string, eventId?: string): Promise<any[]> {
    const query = eventId ? `?eventId=${encodeURIComponent(eventId)}` : '';
    const data = await httpClient.get(`${API_ENDPOINTS.TICKETING.HALLS.GET_SEATS(hallId)}${query}`);
    const seats = data.data || data || [];
    if (!Array.isArray(seats)) return [];
    return seats.map((seat: any) => ({
      ...seat,
      price: kopecksToRubles(seat.price),
      eventPrice: kopecksToRubles(seat.eventPrice),
    }));
  }

  async bulkCreateSeats(request: BulkCreateSeatsRequest): Promise<any> {
    return await httpClient.post(API_ENDPOINTS.TICKETING.HALLS.BULK_CREATE_SEATS, request);
  }

  async bulkUpdateSeatsCategory(hallId: string, seatIds: string[], category: string, price?: number): Promise<any> {
    const data = await httpClient.put(API_ENDPOINTS.TICKETING.HALLS.BULK_UPDATE_SEATS_CATEGORY(hallId), {
      seatIds,
      category,
      price,
    });
    return data.data || data;
  }

  async updateSeatPricing(eventId: string, pricing: any): Promise<any> {
    return await httpClient.put(API_ENDPOINTS.TICKETING.HALLS.UPDATE_SEAT_PRICING(eventId), pricing);
  }

  async getHallOccupancy(hallId: string, eventId?: string, scheduleId?: string): Promise<any> {
    // Используем публичный эндпоинт для обычных пользователей (без персональных данных)
    const params = new URLSearchParams();
    const isValidUuid = (value?: string): boolean =>
      Boolean(value && /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$/.test(value));

    // Бэкенд валидирует eventId и scheduleId как UUID; если в данных попадётся иной формат,
    // не передаем параметр, чтобы не получать 400.
    if (isValidUuid(eventId)) {
      params.append('eventId', eventId as string);
    }
    if (isValidUuid(scheduleId)) {
      params.append('scheduleId', scheduleId as string);
    }
    const queryString = params.toString();
    const url = queryString 
      ? `${API_ENDPOINTS.TICKETING.HALLS.GET_OCCUPANCY_PUBLIC(hallId)}?${queryString}`
      : API_ENDPOINTS.TICKETING.HALLS.GET_OCCUPANCY_PUBLIC(hallId);
    const data = await httpClient.get(url);
    const payload = data.data || data;
    if (!payload || typeof payload !== 'object') return payload;
    const normalizeSeats = (seats?: any[]) =>
      Array.isArray(seats)
        ? seats.map((seat: any) => ({
            ...seat,
            price: kopecksToRubles(seat.price),
            eventPrice: kopecksToRubles(seat.eventPrice),
          }))
        : seats;
    if (payload.seats) payload.seats = normalizeSeats(payload.seats);
    if (payload.seatsWithStatus) payload.seatsWithStatus = normalizeSeats(payload.seatsWithStatus);
    return payload;
  }

  async manualSeatAssignment(request: any): Promise<any> {
    const data = await httpClient.post(API_ENDPOINTS.TICKETING.HALLS.MANUAL_SEAT_ASSIGNMENT, request);
    return data.data || data;
  }

  async createSeatingPlan(hallId: string, plan: any): Promise<any> {
    const data = await httpClient.post(API_ENDPOINTS.TICKETING.HALLS.CREATE_SEATING_PLAN(hallId), plan);
    return data.data || data;
  }

  async updateSeatingPlan(hallId: string, plan: any): Promise<any> {
    const data = await httpClient.put(API_ENDPOINTS.TICKETING.HALLS.UPDATE_SEATING_PLAN(hallId), plan);
    return data.data || data;
  }

  async getSeatingPlan(hallId: string): Promise<any> {
    // Используем публичный эндпоинт для обычных пользователей
    const response = await httpClient.get(API_ENDPOINTS.TICKETING.HALLS.GET_SEATING_PLAN_PUBLIC(hallId));
    
    // API возвращает { success: true, data: seatingPlan }
    // где seatingPlan содержит planData
    const seatingPlan = response?.data || response;
    
    // Убеждаемся, что planData правильно извлекается
    // Если данные приходят с бекенда, planData уже должен быть на месте
    // Но если структура другая, нормализуем её
    if (seatingPlan) {
      // Если planData находится в data, используем его
      if (!seatingPlan.planData && seatingPlan.data && typeof seatingPlan.data === 'object') {
        seatingPlan.planData = seatingPlan.data;
      }
    }
    
    return seatingPlan;
  }

  async importSeatingPlanFromFile(hallId: string, planData: any, name?: string): Promise<any> {
    const data = await httpClient.post(API_ENDPOINTS.TICKETING.HALLS.IMPORT_SEATING_PLAN(hallId), {
      planData,
      name,
    });
    return data.data || data;
  }

  async deleteSeatingPlan(hallId: string): Promise<void> {
    await httpClient.delete(API_ENDPOINTS.TICKETING.HALLS.DELETE_SEATING_PLAN(hallId));
  }

  async transferSeat(ticketId: string, newSeatId: string, notes?: string): Promise<any> {
    const data = await httpClient.post(API_ENDPOINTS.TICKETING.HALLS.TRANSFER_SEAT, {
      ticketId,
      newSeatId,
      notes,
    });
    return data.data || data;
  }

  async createSeatsFromPlan(hallId: string): Promise<any> {
    const data = await httpClient.post(API_ENDPOINTS.TICKETING.HALLS.CREATE_SEATS_FROM_PLAN(hallId));
    return data.data || data;
  }

  /**
   * Резервирование билета и создание заказа на оплату через Yandex Pay
   */
  async reserveTicketForPayment(params: {
    eventId: string;
    scheduleId?: string;
    seatId: string;
    customerName: string;
    customerEmail?: string;
    customerPhone?: string;
    notes?: string;
  }): Promise<{
    success: boolean;
    ticket: any;
    yandexPayOrderId: string;
    paymentUrl?: string;
    qrData?: { token: string };
  }> {
    const response = await httpClient.post(
      `${API_ENDPOINTS.TICKETING.TICKETS.LIST}/payment/reserve`,
      params
    );
    return response.data || response;
  }

  /**
   * Резервирование нескольких билетов и создание заказа на оплату через Yandex Pay
   */
  async reserveTicketsForPayment(params: {
    eventId: string;
    scheduleId?: string;
    seatIds: string[];
    customerName: string;
    customerEmail?: string;
    customerPhone?: string;
    notes?: string;
  }): Promise<{
    success: boolean;
    tickets: any[];
    yandexPayOrderId: string;
    paymentUrl?: string;
    qrData?: { token: string };
  }> {
    const response = await httpClient.post(
      `${API_ENDPOINTS.TICKETING.TICKETS.LIST}/payment/reserve-multiple`,
      params
    );
    return response.data || response;
  }

  /**
   * Подтверждение оплаты и активация билета
   */
  async confirmPayment(params: {
    yandexPayOrderId: string;
    ticketId?: string;
  }): Promise<{
    success: boolean;
    ticket?: any;
    tickets?: any[];
    message?: string;
  }> {
    const response = await httpClient.post(
      `${API_ENDPOINTS.TICKETING.TICKETS.LIST}/payment/confirm`,
      params
    );
    return response.data || response;
  }

  /**
   * Отмена резервирования и аннулирование заказа
   */
  async cancelReservation(ticketId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    const response = await httpClient.post(
      `${API_ENDPOINTS.TICKETING.TICKETS.LIST}/payment/cancel`,
      { ticketId }
    );
    return response.data || response;
  }
}

export const ticketingService = new TicketingService();
export default ticketingService;
