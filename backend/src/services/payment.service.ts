import crypto from 'crypto';
import Razorpay from 'razorpay';
import { config } from '../config';
import { prisma } from '../utils/prisma';
import { AppError, BadRequestError, NotFoundError } from '../utils/errors';
import { logger } from '../utils/logger';
import { notificationService } from './notification.service';

export interface CreateOrderResult {
  orderId: string;
  amount: number;
  currency: string;
  isMock: boolean;
  keyId?: string;
}

export interface VerifyPaymentInput {
  bookingId: string;
  paymentMethod: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
}

export class PaymentService {
  private razorpayInstance: Razorpay | null = null;

  constructor() {
    if (config.nodeEnv === 'production' && !config.razorpay.isConfigured) {
      throw new Error('Razorpay credentials are required in production');
    }

    if (config.razorpay.isConfigured) {
      try {
        this.razorpayInstance = new Razorpay({
          key_id: config.razorpay.keyId,
          key_secret: config.razorpay.keySecret,
        });
      } catch (err) {
        logger.error('Razorpay initialization failed', { err });
        if (config.nodeEnv === 'production') {
          throw err;
        }
      }
    }
  }

  /**
   * Creates a payment order for the pending booking.
   */
  async createOrder(bookingId: string, userId: string): Promise<CreateOrderResult> {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { hotel: true, room: true },
    });

    if (!booking) {
      throw new NotFoundError('Booking not found');
    }

    if (booking.userId !== userId) {
      throw new BadRequestError('Booking does not belong to the authenticated user');
    }

    if (booking.status !== 'PENDING') {
      throw new BadRequestError(`Cannot initiate payment for booking with status: ${booking.status}`);
    }

    const amountInPaise = Math.round(booking.totalPrice * 100);

    // If Razorpay instance is configured, generate order via Razorpay API
    if (this.razorpayInstance) {
      try {
        const order = await this.razorpayInstance.orders.create({
          amount: amountInPaise,
          currency: 'INR',
          receipt: `receipt_${booking.bookingNumber}`,
          notes: {
            bookingId: booking.id,
            hotelName: booking.hotel.name,
            roomName: booking.room.name,
          },
        });

        // Upsert Payment record with gateway order ID
        await prisma.payment.upsert({
          where: { bookingId: booking.id },
          create: {
            bookingId: booking.id,
            amount: booking.totalPrice,
            currency: 'INR',
            status: 'PENDING',
            gatewayOrderId: order.id,
          },
          update: {
            gatewayOrderId: order.id,
            status: 'PENDING',
          },
        });

        return {
          orderId: order.id,
          amount: booking.totalPrice,
          currency: 'INR',
          isMock: false,
          keyId: config.razorpay.keyId,
        };
      } catch (error: any) {
        logger.error('Razorpay order creation error', { error: error.message });
        throw new AppError('Failed to create payment order with payment gateway', 502);
      }
    }

    if (!config.razorpay.enableMock || config.razorpay.isConfigured) {
      throw new AppError(
        'Razorpay is not configured. Set test credentials or explicitly enable development mock payments.',
        503
      );
    }

    // Development/test-only mock order
    const mockOrderId = `order_mock_${crypto.randomBytes(8).toString('hex')}`;
    await prisma.payment.upsert({
      where: { bookingId: booking.id },
      create: {
        bookingId: booking.id,
        amount: booking.totalPrice,
        currency: 'INR',
        status: 'PENDING',
        gatewayOrderId: mockOrderId,
        paymentMethod: 'MOCK',
      },
      update: {
        gatewayOrderId: mockOrderId,
        status: 'PENDING',
      },
    });

    return {
      orderId: mockOrderId,
      amount: booking.totalPrice,
      currency: 'INR',
      isMock: true,
      keyId: 'rzp_test_mock_mode',
    };
  }

  /**
   * Verifies the payment and updates the booking to CONFIRMED.
   */
  async verifyPayment(input: VerifyPaymentInput, userId: string) {
    const booking = await prisma.booking.findUnique({
      where: { id: input.bookingId },
      include: {
        payment: true,
        hotel: true,
        user: true,
      },
    });

    if (!booking) {
      throw new NotFoundError('Booking not found');
    }

    if (booking.userId !== userId) {
      throw new BadRequestError('Booking does not belong to the user');
    }

    if (booking.status === 'CONFIRMED' && booking.payment?.status === 'PAID') {
      return { success: true, message: 'Booking already confirmed', booking };
    }

    let transactionId = '';

    if (this.razorpayInstance) {
      if (
        !input.razorpayOrderId ||
        !input.razorpayPaymentId ||
        !input.razorpaySignature
      ) {
        throw new BadRequestError('Complete Razorpay verification fields are required');
      }

      if (!booking.payment) {
        throw new BadRequestError('A pending payment record is required');
      }
      if (booking.payment.gatewayOrderId !== input.razorpayOrderId) {
        throw new BadRequestError('Payment order does not belong to this booking');
      }
      if (booking.payment.amount !== booking.totalPrice) {
        throw new BadRequestError('Payment amount does not match the booking');
      }
      if (booking.payment.currency !== 'INR') {
        throw new BadRequestError('Unsupported payment currency');
      }

      const generatedSignature = crypto
        .createHmac('sha256', config.razorpay.keySecret)
        .update(`${input.razorpayOrderId}|${input.razorpayPaymentId}`)
        .digest('hex');

      if (
        generatedSignature.length !== input.razorpaySignature.length ||
        !crypto.timingSafeEqual(
          Buffer.from(generatedSignature),
          Buffer.from(input.razorpaySignature)
        )
      ) {
        await prisma.payment.updateMany({
          where: { bookingId: booking.id },
          data: { status: 'FAILED' },
        });
        throw new BadRequestError('Invalid payment gateway signature');
      }

      let gatewayPayment: any;
      try {
        gatewayPayment = await (this.razorpayInstance as any).payments.fetch(
          input.razorpayPaymentId
        );
      } catch (error: any) {
        logger.error('Failed to verify Razorpay payment', {
          error: error.message,
          bookingId: booking.id,
        });
        throw new AppError('Payment gateway verification failed', 502);
      }

      const expectedAmountPaise = Math.round(booking.totalPrice * 100);
      if (
        gatewayPayment.order_id !== input.razorpayOrderId ||
        gatewayPayment.id !== input.razorpayPaymentId ||
        gatewayPayment.amount !== expectedAmountPaise ||
        gatewayPayment.currency !== 'INR' ||
        gatewayPayment.status !== 'captured'
      ) {
        await prisma.payment.updateMany({
          where: { bookingId: booking.id },
          data: { status: 'FAILED' },
        });
        throw new BadRequestError('Payment gateway verification does not match this booking');
      }

      transactionId = gatewayPayment.id;
    } else {
      if (!config.razorpay.enableMock) {
        throw new AppError(
          'Razorpay is not configured. Set test credentials or explicitly enable development mock payments.',
          503
        );
      }
      if (!booking.payment || !booking.payment.gatewayOrderId?.startsWith('order_mock_')) {
        throw new BadRequestError('A valid mock payment order is required');
      }
      if (
        !input.razorpayOrderId ||
        input.razorpayOrderId !== booking.payment.gatewayOrderId
      ) {
        throw new BadRequestError('Mock payment order does not belong to this booking');
      }
      if (booking.status !== 'PENDING') {
        throw new BadRequestError(`Cannot verify payment for booking with status: ${booking.status}`);
      }
      transactionId =
        input.razorpayPaymentId?.startsWith('pay_mock_')
          ? input.razorpayPaymentId
          : `pay_mock_${crypto.randomBytes(8).toString('hex')}`;
    }

    // Atomic transaction: mark payment as PAID and booking as CONFIRMED
    const updatedBooking = await prisma.$transaction(async (tx) => {
      await tx.payment.upsert({
        where: { bookingId: booking.id },
        create: {
          bookingId: booking.id,
          amount: booking.totalPrice,
          currency: 'INR',
          status: 'PAID',
          transactionId,
          paymentMethod: input.paymentMethod || 'CARD',
          gatewayPaymentId: input.razorpayPaymentId,
          gatewaySignature: input.razorpaySignature,
        },
        update: {
          status: 'PAID',
          transactionId,
          paymentMethod: input.paymentMethod || 'CARD',
          gatewayPaymentId: input.razorpayPaymentId,
          gatewaySignature: input.razorpaySignature,
        },
      });

      return tx.booking.update({
        where: { id: booking.id },
        data: { status: 'CONFIRMED' },
        include: {
          hotel: true,
          room: true,
          payment: true,
          guests: true,
        },
      });
    });

    // Send notifications to user and hotel owner
    await notificationService.sendInApp(
      booking.userId,
      'Booking Confirmed!',
      `Your reservation at ${booking.hotel.name} (#${booking.bookingNumber}) has been confirmed. Enjoy your stay!`,
      'BOOKING_CONFIRMED',
      `/dashboard/bookings/${booking.id}`
    );

    await notificationService.sendInApp(
      booking.hotel.ownerId,
      'New Confirmed Booking',
      `Booking #${booking.bookingNumber} confirmed for ${booking.hotel.name}. Amount: ₹${booking.totalPrice.toLocaleString()}.`,
      'BOOKING_CONFIRMED',
      `/owner/bookings`
    );

    return {
      success: true,
      message: 'Payment verified and booking confirmed successfully',
      booking: updatedBooking,
    };
  }

  /**
   * Processes a refund for a cancelled booking.
   */
  async processRefund(bookingId: string, refundAmount: number, reason: string) {
    const payment = await prisma.payment.findUnique({
      where: { bookingId },
    });

    if (!payment || payment.status !== 'PAID') {
      logger.info('No paid payment found to refund', { bookingId });
      return null;
    }

    const refundId = `ref_${crypto.randomBytes(8).toString('hex')}`;

    // If real Razorpay is used and paymentId exists
    if (this.razorpayInstance && payment.gatewayPaymentId && !payment.gatewayPaymentId.startsWith('pay_mock')) {
      try {
        const refund = await this.razorpayInstance.payments.refund(payment.gatewayPaymentId, {
          amount: Math.round(refundAmount * 100),
          notes: { reason },
        });
        if (!refund || !refund.id) {
          throw new Error('Razorpay refund response did not contain a refund ID');
        }
        const updatedPayment = await prisma.payment.update({
          where: { bookingId },
          data: {
            status: 'REFUNDED',
            refundId: refund.id,
            refundAmount,
          },
        });
        logger.info('Refund processed successfully', { bookingId, refundAmount, refundId: refund.id });
        return updatedPayment;
      } catch (err: any) {
        logger.error('Failed to issue gateway refund', { error: err.message, bookingId });
        throw new AppError('Gateway refund failed; payment remains paid', 502);
      }
    }

    if (this.razorpayInstance) {
      throw new AppError('Real payment refund cannot proceed without a gateway payment ID', 502);
    }

    if (!config.razorpay.enableMock || !payment.gatewayPaymentId?.startsWith('pay_mock_')) {
      throw new AppError('Mock refund mode is not enabled', 503);
    }

    const updatedPayment = await prisma.payment.update({
      where: { bookingId },
      data: {
        status: 'REFUNDED',
        refundId,
        refundAmount,
      },
    });

    logger.info('Refund processed successfully', { bookingId, refundAmount, refundId });
    return updatedPayment;
  }
}

export const paymentService = new PaymentService();
