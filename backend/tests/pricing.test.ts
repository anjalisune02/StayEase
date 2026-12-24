import { describe, it, expect } from 'vitest';
import { pricingService } from '../src/services/pricing.service';

describe('Pricing Engine', () => {
  it('should accurately calculate nights, taxes (12%), service fee (5%), and total', () => {
    const checkIn = new Date('2026-11-01');
    const checkOut = new Date('2026-11-04'); // 3 nights
    const pricePerNight = 4000;
    const roomsBooked = 2;

    const breakdown = pricingService.calculatePrice(pricePerNight, checkIn, checkOut, roomsBooked);

    expect(breakdown.nights).toBe(3);
    expect(breakdown.basePrice).toBe(4000 * 3 * 2); // 24000
    expect(breakdown.taxAmount).toBe(Math.round(24000 * 0.12)); // 2880
    expect(breakdown.serviceFee).toBe(Math.round(24000 * 0.05)); // 1200
    expect(breakdown.totalPrice).toBe(24000 + 2880 + 1200); // 28080
  });

  it('should apply promotional coupon code discount', () => {
    const checkIn = new Date('2026-11-01');
    const checkOut = new Date('2026-11-03'); // 2 nights
    const pricePerNight = 5000;

    const breakdown = pricingService.calculatePrice(pricePerNight, checkIn, checkOut, 1, 'STAYEASE10');

    expect(breakdown.basePrice).toBe(10000);
    expect(breakdown.discountAmount).toBe(1000); // 10%
    expect(breakdown.totalPrice).toBe(10000 + 1200 + 500 - 1000); // 10700
  });
});
