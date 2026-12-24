import { config } from '../config';

export interface PriceCalculationResult {
  nights: number;
  pricePerNight: number;
  roomsBooked: number;
  basePrice: number;
  taxAmount: number;
  serviceFee: number;
  discountAmount: number;
  totalPrice: number;
  currency: string;
}

export class PricingService {
  /**
   * Calculates the authoritative booking price with complete breakdown.
   */
  calculatePrice(
    pricePerNight: number,
    checkIn: Date,
    checkOut: Date,
    roomsBooked: number = 1,
    promoCode?: string
  ): PriceCalculationResult {
    const diffTime = checkOut.getTime() - checkIn.getTime();
    const nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    const basePrice = Math.round(pricePerNight * nights * roomsBooked);
    const taxAmount = Math.round(basePrice * config.pricing.taxRate);
    const serviceFee = Math.round(basePrice * config.pricing.serviceFeeRate);

    let discountAmount = 0;
    if (promoCode && promoCode.toUpperCase() === 'STAYEASE10') {
      discountAmount = Math.round(basePrice * 0.1); // 10% discount
    } else if (nights >= 5) {
      discountAmount = Math.round(basePrice * 0.05); // 5% extended stay discount
    }

    const totalPrice = Math.max(0, basePrice + taxAmount + serviceFee - discountAmount);

    return {
      nights,
      pricePerNight,
      roomsBooked,
      basePrice,
      taxAmount,
      serviceFee,
      discountAmount,
      totalPrice,
      currency: 'INR',
    };
  }
}

export const pricingService = new PricingService();
