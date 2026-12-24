import { beforeEach, describe, expect, it, vi } from 'vitest';
import crypto from 'crypto';

const testState = vi.hoisted(() => ({
  config: {
    nodeEnv: 'test',
    razorpay: {
      keyId: '',
      keySecret: '',
      isConfigured: false,
      enableMock: true,
      isMock: true,
    },
  },
  prisma: {
    booking: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    payment: {
      findUnique: vi.fn(),
      upsert: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    $transaction: vi.fn(),
  },
  razorpay: {
    fetch: vi.fn(),
    refund: vi.fn(),
  },
}));

vi.mock('../src/config', () => ({ config: testState.config }));

vi.mock('../src/utils/prisma', () => ({ prisma: testState.prisma }));

vi.mock('../src/services/notification.service', () => ({
  notificationService: {
    sendInApp: vi.fn(),
  },
}));

vi.mock('razorpay', () => ({
  default: class {
    payments = {
      fetch: testState.razorpay.fetch,
      refund: testState.razorpay.refund,
    };
  },
}));

import { PaymentService } from '../src/services/payment.service';

describe('Payment security', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    testState.config.nodeEnv = 'test';
    testState.config.razorpay = {
      keyId: '',
      keySecret: '',
      isConfigured: false,
      enableMock: true,
      isMock: true,
    };
  });

  it('rejects mock verification when no mock order belongs to the booking', async () => {
    testState.prisma.booking.findUnique.mockResolvedValue({
      id: 'booking-1',
      userId: 'user-1',
      status: 'PENDING',
      totalPrice: 1000,
      bookingNumber: 'SE-TEST',
      payment: null,
      hotel: { name: 'Test Hotel', ownerId: 'owner-1' },
    });

    const service = new PaymentService();

    await expect(
      service.verifyPayment(
        {
          bookingId: 'booking-1',
          paymentMethod: 'MOCK',
          razorpayOrderId: 'order_mock_fake',
          razorpayPaymentId: 'pay_mock_fake',
        },
        'user-1'
      )
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('rejects create-order when Razorpay and mock payments are unavailable', async () => {
    testState.config.nodeEnv = 'development';
    testState.config.razorpay = {
      keyId: '',
      keySecret: '',
      isConfigured: false,
      enableMock: false,
      isMock: false,
    };
    testState.prisma.booking.findUnique.mockResolvedValue({
      id: 'booking-1',
      userId: 'user-1',
      status: 'PENDING',
      totalPrice: 1000,
      bookingNumber: 'SE-TEST',
      hotel: { name: 'Test Hotel' },
      room: { name: 'Test Room' },
    });

    const service = new PaymentService();

    await expect(
      service.createOrder('booking-1', 'user-1')
    ).rejects.toMatchObject({
      statusCode: 503,
      message: expect.stringContaining('Razorpay is not configured'),
    });
  });

  it('rejects incomplete Razorpay fields and never falls back to mock', async () => {
    testState.config.nodeEnv = 'production';
    testState.config.razorpay = {
      keyId: 'key-id',
      keySecret: 'key-secret',
      isConfigured: true,
      enableMock: false,
      isMock: false,
    };

    testState.prisma.booking.findUnique.mockResolvedValue({
      id: 'booking-1',
      userId: 'user-1',
      status: 'PENDING',
      totalPrice: 1000,
      bookingNumber: 'SE-TEST',
      payment: {
        amount: 1000,
        currency: 'INR',
        gatewayOrderId: 'order_real',
      },
      hotel: { name: 'Test Hotel', ownerId: 'owner-1' },
    });

    const service = new PaymentService();

    await expect(
      service.verifyPayment(
        { bookingId: 'booking-1', paymentMethod: 'CARD' },
        'user-1'
      )
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('confirms a real Razorpay payment only after matching HMAC and gateway data', async () => {
    testState.config.nodeEnv = 'production';
    testState.config.razorpay = {
      keyId: 'key-id',
      keySecret: 'key-secret',
      isConfigured: true,
      enableMock: false,
      isMock: false,
    };

    testState.prisma.booking.findUnique.mockResolvedValue({
      id: 'booking-1',
      userId: 'user-1',
      status: 'PENDING',
      totalPrice: 1000,
      bookingNumber: 'SE-TEST',
      payment: {
        amount: 1000,
        currency: 'INR',
        gatewayOrderId: 'order_real',
      },
      hotel: { name: 'Test Hotel', ownerId: 'owner-1' },
    });

    testState.razorpay.fetch.mockResolvedValue({
      id: 'pay_real',
      order_id: 'order_real',
      amount: 100000,
      currency: 'INR',
      status: 'captured',
    });

    testState.prisma.$transaction.mockImplementation(async (callback: any) =>
      callback({
        payment: { upsert: vi.fn() },
        booking: {
          update: vi.fn().mockResolvedValue({
            id: 'booking-1',
            status: 'CONFIRMED',
          }),
        },
      })
    );

    const signature = crypto
      .createHmac('sha256', 'key-secret')
      .update('order_real|pay_real')
      .digest('hex');

    const service = new PaymentService();
    const result = await service.verifyPayment(
      {
        bookingId: 'booking-1',
        paymentMethod: 'CARD',
        razorpayOrderId: 'order_real',
        razorpayPaymentId: 'pay_real',
        razorpaySignature: signature,
      },
      'user-1'
    );

    expect(result.booking.status).toBe('CONFIRMED');
  });

  it('fails closed if Razorpay credentials are missing in production', () => {
    testState.config.nodeEnv = 'production';
    testState.config.razorpay = {
      keyId: '',
      keySecret: '',
      isConfigured: false,
      enableMock: false,
      isMock: false,
    };

    expect(() => new PaymentService()).toThrow(
      'Razorpay credentials are required in production'
    );
  });

  it('does not mark a real payment REFUNDED when gateway refund fails', async () => {
    testState.config.nodeEnv = 'production';
    testState.config.razorpay = {
      keyId: 'key-id',
      keySecret: 'key-secret',
      isConfigured: true,
      enableMock: false,
      isMock: false,
    };

    testState.prisma.payment.findUnique.mockResolvedValue({
      status: 'PAID',
      gatewayPaymentId: 'pay_real',
    });
    testState.razorpay.refund.mockRejectedValue(new Error('gateway unavailable'));

    const service = new PaymentService();

    await expect(
      service.processRefund('booking-1', 1000, 'guest cancelled')
    ).rejects.toMatchObject({ statusCode: 502 });
    expect(testState.prisma.payment.update).not.toHaveBeenCalled();
  });
});
