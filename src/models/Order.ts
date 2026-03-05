// Модель заказа для системы продажи билетов

import { Ticket, TicketModel } from './Ticket';

export enum OrderStatus {
  PENDING = 0,
  PAID = 1,
  CONFIRMED = 2,
  CANCELLED = 3,
}

export interface Order {
  id: string;
  tickets: Ticket[];
  totalAmount: number;
  orderDate: string;
  status: OrderStatus;
  customerName: string;
  customerEmail: string;
  paymentMethod?: string;
  createdAt: string;
  updatedAt: string;
}

export class OrderModel {
  static fromJson(data: any): Order {
    return {
      id: data.id || '',
      tickets: data.tickets ? TicketModel.fromList(data.tickets) : [],
      totalAmount: parseFloat(data.totalAmount || data.total_amount || '0'),
      orderDate: data.orderDate || data.order_date || data.createdAt || data.created_at || '',
      status: data.status ?? OrderStatus.PENDING,
      customerName: data.customerName || data.customer_name || '',
      customerEmail: data.customerEmail || data.customer_email || '',
      paymentMethod: data.paymentMethod || data.payment_method,
      createdAt: data.createdAt || data.created_at || '',
      updatedAt: data.updatedAt || data.updated_at || '',
    };
  }

  static fromList(data: any[]): Order[] {
    return data.map(item => this.fromJson(item));
  }

  static getStatusText(order: Order): string {
    switch (order.status) {
      case OrderStatus.PENDING:
        return 'Ожидает оплаты';
      case OrderStatus.PAID:
        return 'Оплачен';
      case OrderStatus.CONFIRMED:
        return 'Подтвержден';
      case OrderStatus.CANCELLED:
        return 'Отменен';
      default:
        return 'Неизвестно';
    }
  }

  static getStatusColor(order: Order): string {
    switch (order.status) {
      case OrderStatus.PENDING:
        return 'orange';
      case OrderStatus.PAID:
        return 'blue';
      case OrderStatus.CONFIRMED:
        return 'green';
      case OrderStatus.CANCELLED:
        return 'red';
      default:
        return 'default';
    }
  }

  static formatPrice(order: Order): string {
    return `${order.totalAmount.toFixed(2)} ₽`;
  }

  static getTicketCount(order: Order): number {
    return order.tickets.length;
  }

  static isPending(order: Order): boolean {
    return order.status === OrderStatus.PENDING;
  }

  static isPaid(order: Order): boolean {
    return order.status === OrderStatus.PAID;
  }

  static isConfirmed(order: Order): boolean {
    return order.status === OrderStatus.CONFIRMED;
  }

  static isCancelled(order: Order): boolean {
    return order.status === OrderStatus.CANCELLED;
  }
}

