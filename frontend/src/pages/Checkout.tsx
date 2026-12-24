import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ShieldCheck,
  CreditCard,
  CheckCircle2,
  Lock,
  ArrowRight,
  MapPin,
  Calendar,
  Users,
  Printer,
  Compass,
} from 'lucide-react';
import { api } from '../api/client';
import { Hotel, Room, Booking } from '../types';
import { formatPrice, formatDateRange } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../utils/toast';

const guestSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email address is required'),
  phone: z.string().min(10, 'Valid 10-digit mobile number is required'),
  promoCode: z.string().optional(),
});

type GuestFormData = z.infer<typeof guestSchema>;

declare global {
  interface Window {
    Razorpay?: any;
  }
}

function loadRazorpayCheckout(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(true), { once: true });
      existingScript.addEventListener('error', () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export const Checkout: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { success, error } = useToast();

  const hotelId = searchParams.get('hotelId');
  const roomId = searchParams.get('roomId');
  const checkIn = searchParams.get('checkIn') || '';
  const checkOut = searchParams.get('checkOut') || '';
  const roomsCount = Number(searchParams.get('rooms')) || 1;
  const adultsCount = Number(searchParams.get('adults')) || 2;

  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [appliedPromo, setAppliedPromo] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'MOCK' | 'CARD' | 'UPI'>('MOCK');
  const populatedUserId = useRef<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<GuestFormData>({
    resolver: zodResolver(guestSchema),
    defaultValues: {
      fullName: user?.name || '',
      email: user?.email || '',
      phone: user?.phoneNumber || '+91 98765 43210',
    },
  });

  useEffect(() => {
    if (user && populatedUserId.current !== user.id) {
      if (user.name) setValue('fullName', user.name);
      if (user.email) setValue('email', user.email);
      if (user.phoneNumber) setValue('phone', user.phoneNumber);
      populatedUserId.current = user.id;
    }
  }, [user?.id, user?.name, user?.email, user?.phoneNumber, setValue]);

  useEffect(() => {
    if (!hotelId || !roomId) {
      navigate('/search');
      return;
    }

    api
      .get(`/hotels/${hotelId}`)
      .then((res) => {
        setHotel(res.data.data);
        const selected = res.data.data.rooms?.find((r: Room) => r.id === roomId);
        if (selected) setRoom(selected);
      })
      .catch((err) => {
        console.error(err);
        error('Failed to load hotel checkout data');
      })
      .finally(() => setLoading(false));
  }, [hotelId, roomId, navigate, error]);

  if (loading || !hotel || !room) {
    return (
      <div className="max-w-4xl mx-auto py-20 px-4 text-center">
        <p className="text-slate-500 font-bold">Preparing secure booking checkout...</p>
      </div>
    );
  }

  // Authoritative calculations
  const d1 = new Date(checkIn);
  const d2 = new Date(checkOut);
  const nights = Math.max(1, Math.ceil((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)));
  const basePrice = room.pricePerNight * nights * roomsCount;
  const taxes = Math.round(basePrice * 0.12);
  const serviceFee = Math.round(basePrice * 0.05);
  const discount = appliedPromo === 'STAYEASE10' ? Math.round(basePrice * 0.1) : 0;
  const totalPrice = basePrice + taxes + serviceFee - discount;

  const handleApplyPromo = (code: string) => {
    if (code.toUpperCase() === 'STAYEASE10') {
      setAppliedPromo('STAYEASE10');
      success('Promo code STAYEASE10 applied! 10% discount subtracted.');
    } else {
      error('Invalid promo code. Try STAYEASE10');
    }
  };

  const onCheckoutSubmit = async (data: GuestFormData) => {
    setIsSubmitting(true);
    try {
      // 1. Create Pending Booking with concurrency checks
      const bookingRes = await api.post('/bookings', {
        hotelId: hotel.id,
        roomId: room.id,
        checkIn,
        checkOut,
        roomsBooked: roomsCount,
        adults: adultsCount,
        promoCode: appliedPromo,
        guest: {
          fullName: data.fullName,
          email: data.email,
          phone: data.phone,
        },
      });

      const pendingBooking = bookingRes.data.data;

      // 2. Create Payment Order
      const orderRes = await api.post('/payments/create-order', {
        bookingId: pendingBooking.id,
      });

      const paymentOrder = orderRes.data.data;
      if (paymentOrder.isMock) {
        // Explicit development/test-only mock flow
        const verifyRes = await api.post('/payments/verify', {
          bookingId: pendingBooking.id,
          razorpayOrderId: paymentOrder.orderId,
          razorpayPaymentId: `pay_mock_${Math.random().toString(36).substring(2, 9)}`,
          paymentMethod: 'MOCK',
        });
        setConfirmedBooking(verifyRes.data.booking);
        success('Booking successfully confirmed! Receipt generated.');
        return;
      }

      const checkoutLoaded = await loadRazorpayCheckout();
      if (!checkoutLoaded || !window.Razorpay) {
        throw new Error('Razorpay Checkout could not be loaded.');
      }

      // 3. Open Razorpay Checkout. Confirmation remains server-verified.
      await new Promise<void>((resolve, reject) => {
        const options = {
          key: paymentOrder.keyId,
          amount: Math.round(paymentOrder.amount * 100),
          currency: paymentOrder.currency,
          name: 'StayEase',
          description: `Reservation at ${hotel.name}`,
          order_id: paymentOrder.orderId,
          prefill: {
            name: data.fullName,
            email: data.email,
            contact: data.phone,
          },
          theme: {
            color: '#176f66',
          },
          modal: {
            ondismiss: () => reject(new Error('Payment checkout was cancelled.')),
          },
          handler: async (response: any) => {
            try {
              const verifyRes = await api.post('/payments/verify', {
                bookingId: pendingBooking.id,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                paymentMethod,
              });
              setConfirmedBooking(verifyRes.data.booking);
              success('Booking successfully confirmed! Receipt generated.');
              resolve();
            } catch (verifyErr: any) {
              reject(
                new Error(
                  verifyErr.response?.data?.message ||
                    'Payment could not be verified by the server.'
                )
              );
            }
          },
        };

        const checkout = new window.Razorpay(options);
        checkout.open();
      });
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to complete booking.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // SUCCESS CONFIRMATION RECEIPT SCREEN
  if (confirmedBooking) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 space-y-8 animate-in fade-in">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Payment & Reservation Complete
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
              You're Going to {hotel.name}!
            </h1>
            <p className="text-xs text-slate-500">
              Booking ID: <span className="font-mono font-bold text-slate-900">{confirmedBooking.bookingNumber}</span>
            </p>
          </div>

          {/* Receipt Details Card */}
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 text-left space-y-3 text-xs">
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500">Hotel</span>
              <span className="font-bold text-slate-900">{hotel.name}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500">Room</span>
              <span className="font-bold text-slate-900">{room.name}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500">Dates</span>
              <span className="font-bold text-slate-900">{formatDateRange(checkIn, checkOut)} ({nights} nights)</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500">Guest</span>
              <span className="font-bold text-slate-900">{confirmedBooking.guests?.[0]?.fullName}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500">Payment Status</span>
              <span className="font-bold text-emerald-700">PAID (₹{confirmedBooking.totalPrice?.toLocaleString()})</span>
            </div>
            <div className="flex justify-between pt-1">
              <span className="text-slate-500">Confirmation Sent To</span>
              <span className="font-bold text-slate-900">{confirmedBooking.guests?.[0]?.email}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={() => window.print()}
              className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Print Tax Invoice</span>
            </button>
            <Link
              to="/dashboard"
              className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-md shadow-emerald-200"
            >
              <Compass className="w-4 h-4" />
              <span>Go to My Dashboard</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-1">
        <span className="text-[11px] font-black uppercase tracking-[0.18em] text-emerald-700">Secure checkout</span>
        <h1 className="premium-section-heading text-3xl font-semibold text-slate-900 sm:text-4xl">
          Review & Complete Reservation
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          Authoritative rate guarantee • Bank-grade encrypted transaction
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form Column */}
        <div className="lg:col-span-7 space-y-6">
          <form onSubmit={handleSubmit(onCheckoutSubmit)} className="space-y-6">
            {/* Guest Details Section */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Users className="w-5 h-5 text-emerald-600" />
                <h3 className="font-extrabold text-base text-slate-900">Guest Information</h3>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Full Name (Primary Guest)
                  </label>
                  <input
                    type="text"
                    {...register('fullName')}
                    placeholder="e.g. Rohit Verma"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                  />
                  {errors.fullName && (
                    <p className="text-rose-500 text-xs mt-1">{errors.fullName.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      {...register('email')}
                      placeholder="e.g. rohit@stayease.com"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                    />
                    {errors.email && (
                      <p className="text-rose-500 text-xs mt-1">{errors.email.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      {...register('phone')}
                      placeholder="+91 98765 43210"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                    />
                    {errors.phone && (
                      <p className="text-rose-500 text-xs mt-1">{errors.phone.message}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Mode Selection */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <CreditCard className="w-5 h-5 text-emerald-600" />
                <h3 className="font-extrabold text-base text-slate-900">Payment Method</h3>
              </div>

              <div className="space-y-3">
                <label className="flex items-start gap-3 p-4 rounded-2xl border border-emerald-600 bg-emerald-50/40 cursor-pointer">
                  <input
                    type="radio"
                    name="payMode"
                    checked={paymentMethod === 'MOCK'}
                    onChange={() => setPaymentMethod('MOCK')}
                    className="mt-1 accent-emerald-600"
                  />
                  <div>
                    <span className="font-bold text-sm text-slate-900 block">
                      StayEase Instant Sandbox Payment
                    </span>
                    <span className="text-xs text-slate-600">
                      Simulates backend verification, transaction signature, and automated confirmation without external API keys.
                    </span>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-4 rounded-2xl border border-slate-200 hover:border-slate-300 bg-white cursor-pointer">
                  <input
                    type="radio"
                    name="payMode"
                    checked={paymentMethod === 'UPI'}
                    onChange={() => setPaymentMethod('UPI')}
                    className="mt-1 accent-emerald-600"
                  />
                  <div>
                    <span className="font-bold text-sm text-slate-900 block">
                      UPI / QR Code / NetBanking
                    </span>
                    <span className="text-xs text-slate-600">
                      Google Pay, PhonePe, Paytm, or direct IMPS transfer.
                    </span>
                  </div>
                </label>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500 pt-2">
                <Lock className="w-4 h-4 text-emerald-600" />
                <span>256-bit SSL encrypted. Payment verified securely on server.</span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-black text-sm rounded-2xl shadow-xl shadow-emerald-200 flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
            >
              {isSubmitting ? (
                <span>Confirming Booking with Server...</span>
              ) : (
                <>
                  <span>Pay {formatPrice(totalPrice)} & Confirm</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Summary Sidebar */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
            {/* Hotel Thumbnail & Name */}
            <div className="flex gap-4 border-b border-slate-100 pb-4">
              <img
                src={hotel.images?.[0]?.url || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80'}
                alt={hotel.name}
                className="w-20 h-20 rounded-xl object-cover"
              />
              <div className="flex-1">
                <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block">
                  {hotel.propertyType}
                </span>
                <h4 className="font-extrabold text-sm text-slate-900 line-clamp-1">{hotel.name}</h4>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {hotel.city}, {hotel.state}
                </p>
                <div className="text-[11px] font-bold text-slate-700 mt-1">
                  StayEase Score: <span className="text-emerald-700 font-extrabold">{hotel.stayEaseScore}/100</span>
                </div>
              </div>
            </div>

            {/* Stay Details */}
            <div className="space-y-2 text-xs border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2 text-slate-700">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <span className="font-semibold">{formatDateRange(checkIn, checkOut)} ({nights} nights)</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Users className="w-4 h-4 text-emerald-600" />
                <span>{adultsCount} Adults • {roomsCount} Room ({room.name})</span>
              </div>
            </div>

            {/* Promo Code Input */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                Have a Promotional Voucher?
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. STAYEASE10"
                  id="promoInput"
                  className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold uppercase text-slate-800"
                />
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('promoInput') as HTMLInputElement;
                    if (el?.value) handleApplyPromo(el.value);
                  }}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold"
                >
                  Apply
                </button>
              </div>
            </div>

            {/* Authoritative Price Breakdown */}
            <div className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
              <div className="flex justify-between">
                <span>Room Charges ({nights} nights × {roomsCount} room)</span>
                <span className="font-semibold text-slate-900">{formatPrice(basePrice)}</span>
              </div>
              <div className="flex justify-between">
                <span>GST Tax (12%)</span>
                <span className="font-semibold text-slate-900">{formatPrice(taxes)}</span>
              </div>
              <div className="flex justify-between">
                <span>Platform Service Fee (5%)</span>
                <span className="font-semibold text-slate-900">{formatPrice(serviceFee)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Voucher Discount (STAYEASE10)</span>
                  <span>- {formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-3 border-t border-slate-200 text-base font-black text-slate-900">
                <span>Total Amount</span>
                <span className="text-emerald-700">{formatPrice(totalPrice)}</span>
              </div>
            </div>

            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-[11px] text-emerald-800 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Full refund available if cancelled before check-in date.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
