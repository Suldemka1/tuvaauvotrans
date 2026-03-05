'use client';

import { FC, useState, useMemo } from 'react';
import { Alert, Button, Card, Typography, Space } from 'antd';
import SeatingPlanVisualization from '@/components/SeatingPlanVisualization';
import { SeatingPlanModel, Seat } from '@/models';
import { PurchaseHallOccupancy, PurchaseSeatingPlan } from '../model/types';
import { PurchaseCart } from './PurchaseCart';

const { Title, Paragraph } = Typography;

interface PurchaseSeatingProps {
  seatingPlan?: PurchaseSeatingPlan | null;
  occupancy?: PurchaseHallOccupancy | null;
  eventId: string;
  scheduleId?: string;
  onSeatUpdate: () => void;
  eventPrice?: number; // Цена события (используется как fallback)
}

interface CartItem {
  row: string;
  seat_number: string;
  seatInfo: Seat;
}

const getSeatStatusColor = (status?: string): string => {
  const normalized = String(status || '').toLowerCase();
  if (normalized === 'available') return '#52c41a';
  if (normalized === 'reserved') return '#faad14';
  if (normalized === 'occupied' || normalized === 'sold' || normalized === 'used') return '#ff4d4f';
  if (normalized === 'blocked') return '#8c8c8c';
  return '#d9d9d9';
};

const isSeatAvailable = (status?: string): boolean => String(status || '').toLowerCase() === 'available';

export const PurchaseSeating: FC<PurchaseSeatingProps> = ({
  seatingPlan,
  occupancy,
  eventId,
  scheduleId,
  onSeatUpdate,
  eventPrice,
}) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const cartSeatIds = useMemo(() => cartItems.map(item => item.seatInfo.id), [cartItems]);

  // Отладочный вывод
  console.log('PurchaseSeating render - eventPrice:', eventPrice, typeof eventPrice);

  const handleSeatDataAddToCart = (seatData: any) => {
    // Проверяем, не добавлено ли уже место в корзину
    if (cartSeatIds.includes(seatData.seatInfo.id)) {
      return;
    }
    
    // Убеждаемся, что цена установлена (используем цену места или цену события)
    const seatPrice = seatData.seatInfo?.price;
    let finalPrice = 0;
    
    // Проверяем цену места
    if (seatPrice !== null && seatPrice !== undefined) {
      const numPrice = Number(seatPrice);
      // Если цена места валидна и больше 0, используем её
      if (!isNaN(numPrice) && numPrice > 0) {
        finalPrice = numPrice;
      } else {
        // Если цена места 0 или невалидна, используем цену события
        finalPrice = eventPrice || 0;
      }
    } else {
      // Если у места нет цены, используем цену события
      finalPrice = eventPrice || 0;
    }
    
    console.log('Adding seat to cart - price calculation:', {
      seatId: seatData.seatInfo.id,
      seatPrice: seatPrice,
      eventPrice: eventPrice,
      finalPrice: finalPrice,
    });
    
    const seatWithPrice = {
      ...seatData,
      seatInfo: {
        ...seatData.seatInfo,
        price: finalPrice,
      },
    };
    setCartItems([...cartItems, seatWithPrice]);
  };

  const handleSeatAddToCart = (seat: Seat): void => {
    if (cartSeatIds.includes(seat.id)) {
      return;
    }
    const rawSeatPrice = seat.price;
    const numericSeatPrice = Number(rawSeatPrice);
    const finalPrice = Number.isFinite(numericSeatPrice) && numericSeatPrice > 0 ? numericSeatPrice : (eventPrice || 0);
    setCartItems([
      ...cartItems,
      {
        row: String(seat.row),
        seat_number: String(seat.number),
        seatInfo: {
          ...seat,
          price: finalPrice,
        },
      },
    ]);
  };

  const handleRemoveFromCart = (seatId: string) => {
    setCartItems(cartItems.filter(item => item.seatInfo.id !== seatId));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  // Отладочный вывод для проверки данных
  console.log('PurchaseSeating - seatingPlan:', seatingPlan);
  console.log('PurchaseSeating - occupancy:', occupancy);
  console.log('PurchaseSeating - seatingPlan?.planData:', seatingPlan?.planData);
  console.log('PurchaseSeating - seatingPlan?.data:', seatingPlan?.data);

  if (!occupancy) {
    return (
      <Card>
        <Alert
          message="Нет доступных мест"
          description="Не удалось получить данные по залу и местам для бронирования."
          type="info"
          showIcon
        />
      </Card>
    );
  }

  const occupancySeats = occupancy?.seatsWithStatus || occupancy?.seats || [];
  if (occupancy.totalSeats === 0 || !Array.isArray(occupancySeats) || occupancySeats.length === 0) {
    return (
      <Card>
        <Alert
          message="В зале пока нет мест для покупки"
          description="План рассадки может быть загружен, но места ещё не созданы в системе. Попросите администратора зала нажать «Создать места из плана» в управлении залом."
          type="warning"
          showIcon
        />
      </Card>
    );
  }

  const mappedSeats = useMemo((): Seat[] => {
    return occupancySeats.map((seat) => {
      const seatPrice = seat.eventPrice !== null && seat.eventPrice !== undefined
        ? Number(seat.eventPrice)
        : (seat.price !== null && seat.price !== undefined
          ? Number(seat.price)
          : (eventPrice ? Number(eventPrice) : 0));
      const normalizedRow = String(seat.row || '').trim();
      const normalizedNumber = typeof seat.number === 'number'
        ? seat.number
        : (parseInt(String(seat.number || '')) || 0);
      return {
        id: seat.id,
        hallId: occupancy?.hallId || occupancy?.hall?.id || '',
        row: normalizedRow,
        number: normalizedNumber,
        category: seat.category,
        status: seat.status,
        isIncludedInEvent: (seat as any).isIncludedInEvent,
        price: seatPrice,
        createdAt: '',
        updatedAt: '',
      } as Seat;
    });
  }, [occupancySeats, occupancy?.hall?.id, occupancy?.hallId, eventPrice]);

  const planData = seatingPlan?.planData || seatingPlan?.data;
  const hasSeatLayout = useMemo(() => {
    const plan = planData as any;
    const zones = plan?.zones;
    if (!Array.isArray(zones) || zones.length === 0) {
      return false;
    }
    return zones.some((z: any) =>
      Array.isArray(z?.rows) && z.rows.some((r: any) => Array.isArray(r?.seats) && r.seats.length > 0)
    );
  }, [planData]);

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Card>
        <Title level={4} style={{ marginBottom: '16px' }}>
          Выберите место
        </Title>
        <Paragraph style={{ marginBottom: '16px' }}>
          Кликните на свободное место, чтобы добавить его в корзину
        </Paragraph>
        <Card style={{ backgroundColor: '#fff', padding: '16px' }}>
          {planData && hasSeatLayout ? (
            <SeatingPlanVisualization
              seatingPlan={SeatingPlanModel.fromJson({
                ...seatingPlan,
                data: planData,
              })}
              seats={mappedSeats}
              hallId={occupancy?.hall?.id || occupancy?.hallId || ''}
              eventId={eventId}
              scheduleId={scheduleId}
              onSeatUpdate={onSeatUpdate}
              paymentMode={true}
              onSeatAddToCart={handleSeatDataAddToCart}
              cartSeatIds={cartSeatIds}
            />
          ) : (
            <>
              <Alert
                message="Схема рассадки без координат"
                description="Для этого зала места отображаются списком (план рассадки не содержит координат). Вы всё равно можете выбрать и купить места."
                type="info"
                showIcon
                style={{ marginBottom: '12px' }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {Object.entries(
                  mappedSeats.reduce<Record<string, Seat[]>>((acc, seat) => {
                    const rowKey = String(seat.row);
                    if (!acc[rowKey]) {
                      acc[rowKey] = [];
                    }
                    acc[rowKey].push(seat);
                    return acc;
                  }, {})
                )
                  .sort(([a], [b]) => Number(a) - Number(b))
                  .map(([row, seats]) => (
                    <div key={row} style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <div style={{ width: '50px', fontWeight: 600, color: '#111' }}>Ряд {row}</div>
                      {seats
                        .slice()
                        .sort((a, b) => Number(a.number) - Number(b.number))
                        .map((seat) => {
                          const isInCart = cartSeatIds.includes(seat.id);
                          const canSelect = isSeatAvailable(seat.status) && !isInCart;
                          return (
                            <Button
                              key={seat.id}
                              size="small"
                              disabled={!canSelect}
                              onClick={() => handleSeatAddToCart(seat)}
                              style={{
                                minWidth: '38px',
                                backgroundColor: getSeatStatusColor(seat.status),
                                borderColor: getSeatStatusColor(seat.status),
                                color: '#fff',
                                opacity: canSelect ? 1 : 0.6,
                              }}
                            >
                              {seat.number}
                            </Button>
                          );
                        })}
                    </div>
                  ))}
              </div>
            </>
          )}
        </Card>
      </Card>

      <PurchaseCart
        cartItems={cartItems}
        onRemoveFromCart={handleRemoveFromCart}
        onClearCart={handleClearCart}
        eventId={eventId}
        scheduleId={scheduleId}
        onPurchaseComplete={onSeatUpdate}
        eventPrice={eventPrice}
      />
    </Space>
  );
};
