import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Star,
  ShieldCheck,
  Award,
  Users,
  Bed,
  Maximize2,
  Calendar,
  CheckCircle2,
  MessageSquare,
  Sparkles,
  Wifi,
  Coffee,
  Waves,
  Car,
  Wind,
  Bell,
  ArrowRight,
} from 'lucide-react';
import { api } from '../api/client';
import { Hotel, Room } from '../types';
import { formatPrice, formatDate } from '../utils/formatters';
import { StayEaseScoreBadge } from '../components/StayEaseScoreBadge';
import { Skeleton } from '../components/Skeleton';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../utils/toast';

export const HotelDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { error } = useToast();

  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  // Booking Widget Dates
  const [checkIn, setCheckIn] = useState<string>(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [checkOut, setCheckOut] = useState<string>(() => {
    const after = new Date();
    after.setDate(after.getDate() + 3);
    return after.toISOString().split('T')[0];
  });
  const [roomsCount, setRoomsCount] = useState(1);
  const [adultsCount, setAdultsCount] = useState(2);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api
      .get(`/hotels/${id}`)
      .then((res) => {
        setHotel(res.data.data);
        if (res.data.data.rooms?.length > 0) {
          setSelectedRoom(res.data.data.rooms[0]);
        }
      })
      .catch((err) => {
        console.error('Failed to load hotel details', err);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <Skeleton className="h-10 w-2/5" />
        <Skeleton className="h-96 w-full rounded-3xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Skeleton className="lg:col-span-2 h-96 rounded-3xl" />
          <Skeleton className="h-96 rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 text-center bg-white rounded-3xl border border-slate-200">
        <h2 className="text-xl font-bold text-slate-800">Hotel Not Found</h2>
        <p className="text-xs text-slate-500 mt-2">The property may have been unlisted or moved.</p>
        <button
          onClick={() => navigate('/search')}
          className="mt-4 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold"
        >
          Browse Other Hotels
        </button>
      </div>
    );
  }

  // Calculate nights
  const d1 = new Date(checkIn);
  const d2 = new Date(checkOut);
  const nights = Math.max(1, Math.ceil((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)));

  const roomPrice = selectedRoom?.pricePerNight || hotel.startingPrice || 3500;
  const basePrice = roomPrice * nights * roomsCount;
  const taxes = Math.round(basePrice * 0.12);
  const serviceFee = Math.round(basePrice * 0.05);
  const totalPrice = basePrice + taxes + serviceFee;

  const handleProceedToCheckout = () => {
    if (!selectedRoom) {
      error('Please select a room category first');
      return;
    }

    if (!user) {
      // Save intent and redirect to login
      sessionStorage.setItem(
        'bookingIntent',
        JSON.stringify({
          hotelId: hotel.id,
          roomId: selectedRoom.id,
          checkIn,
          checkOut,
          roomsCount,
          adultsCount,
        })
      );
      navigate('/login?redirect=checkout');
      return;
    }

    navigate(
      `/checkout?hotelId=${hotel.id}&roomId=${selectedRoom.id}&checkIn=${checkIn}&checkOut=${checkOut}&rooms=${roomsCount}&adults=${adultsCount}`
    );
  };

  const images = hotel.images || [];
  const primaryImg = images[0]?.url || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80';

  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Hotel Title & Badges Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 bg-slate-900 text-white text-[11px] font-bold rounded uppercase tracking-wider">
              {hotel.propertyType}
            </span>
            <span className="flex items-center text-amber-500 text-xs font-bold gap-0.5">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {hotel.starRating} Star Certified
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            {hotel.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 flex items-center gap-1.5 mt-1 font-medium">
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{hotel.address}, {hotel.city}, {hotel.state}, India</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <StayEaseScoreBadge score={hotel.stayEaseScore} summary={hotel.stayEaseScoreSummary} size="lg" />
        </div>
      </div>

      {/* Image Gallery */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 h-[420px] rounded-3xl overflow-hidden shadow-md">
        <div className="md:col-span-2 h-full overflow-hidden">
          <img
            src={primaryImg}
            alt={hotel.name}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
          />
        </div>
        <div className="hidden md:grid col-span-2 grid-cols-2 gap-3 h-full">
          {images.slice(1, 5).map((img, idx) => (
            <div key={img.id || idx} className="h-[200px] overflow-hidden rounded-xl">
              <img
                src={img.url}
                alt={`${hotel.name} view ${idx + 2}`}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Layout: Content + Sticky Booking Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Details, Rooms, Reviews */}
        <div className="lg:col-span-8 space-y-10">
          {/* StayEase Score Breakdown Card */}
          <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 text-white p-6 sm:p-8 rounded-3xl shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-400" />
                <h3 className="font-extrabold text-lg text-white">StayEase Score Breakdown</h3>
              </div>
              <div className="px-3 py-1 bg-emerald-500 text-slate-950 font-black rounded-lg text-sm">
                {hotel.stayEaseScore}/100 Overall
              </div>
            </div>

            <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
              <p className="text-xs font-semibold text-emerald-300 uppercase tracking-wider mb-1">
                StayEase Rating Rationale
              </p>
              <p className="text-sm text-slate-200 leading-relaxed italic">
                "{hotel.stayEaseScoreSummary}"
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 text-xs">
              <div className="bg-white/5 p-3 rounded-xl border border-white/10 text-center">
                <span className="text-emerald-400 font-bold block text-sm">
                  {hotel.subRatings?.cleanliness || 4.8}/5
                </span>
                <span className="text-slate-400 text-[10px]">Cleanliness</span>
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/10 text-center">
                <span className="text-emerald-400 font-bold block text-sm">
                  {hotel.subRatings?.comfort || 4.7}/5
                </span>
                <span className="text-slate-400 text-[10px]">Comfort</span>
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/10 text-center">
                <span className="text-emerald-400 font-bold block text-sm">
                  {hotel.subRatings?.location || 4.9}/5
                </span>
                <span className="text-slate-400 text-[10px]">Location</span>
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/10 text-center">
                <span className="text-emerald-400 font-bold block text-sm">
                  {hotel.subRatings?.service || 4.8}/5
                </span>
                <span className="text-slate-400 text-[10px]">Service</span>
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/10 text-center">
                <span className="text-emerald-400 font-bold block text-sm">
                  {hotel.subRatings?.value || 4.7}/5
                </span>
                <span className="text-slate-400 text-[10px]">Price Value</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-3">
            <h3 className="text-xl font-bold text-slate-900">About the Property</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {hotel.description}
            </p>
          </div>

          {/* Amenities Grid */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900">Featured Amenities</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { name: 'Free High-Speed Wi-Fi', icon: Wifi },
                { name: 'Complimentary Breakfast', icon: Coffee },
                { name: 'Swimming Pool', icon: Waves },
                { name: 'Free Valet Parking', icon: Car },
                { name: 'Air Conditioning', icon: Wind },
                { name: '24/7 Room Service', icon: Bell },
              ].map((item, idx) => {
                const IconComponent = item.icon;
                return (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 p-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-semibold text-slate-700"
                  >
                    <IconComponent className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{item.name}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Available Rooms Section */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900">Select Your Room</h3>
              <span className="text-xs text-slate-500 font-medium">Real-time availability confirmed</span>
            </div>

            <div className="space-y-4">
              {hotel.rooms?.map((room) => {
                const isSelected = selectedRoom?.id === room.id;
                return (
                  <div
                    key={room.id}
                    className={`p-5 rounded-2xl border transition-all ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/30 ring-2 ring-emerald-600 shadow-md'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 bg-slate-900 text-white text-[10px] font-bold rounded uppercase tracking-wider">
                            {room.type}
                          </span>
                          <h4 className="font-extrabold text-base text-slate-900">{room.name}</h4>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{room.description}</p>
                        <div className="flex flex-wrap gap-4 text-xs text-slate-500 pt-1">
                          <span className="flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-slate-400" />
                            Up to {room.capacityAdults} Adults, {room.capacityChildren} Children
                          </span>
                          <span className="flex items-center gap-1">
                            <Bed className="w-3.5 h-3.5 text-slate-400" />
                            {room.bedType}
                          </span>
                          <span className="flex items-center gap-1">
                            <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
                            {room.sizeSqFt} sq.ft
                          </span>
                        </div>
                      </div>

                      <div className="text-right flex sm:flex-col justify-between items-end sm:justify-center shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0">
                        <div>
                          <span className="text-lg font-black text-slate-900 block">
                            {formatPrice(room.pricePerNight)}
                          </span>
                          <span className="text-[10px] text-slate-400 block -mt-0.5">per night + taxes</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedRoom(room)}
                          className={`mt-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                            isSelected
                              ? 'bg-emerald-600 text-white shadow-sm'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {isSelected ? 'Selected Room' : 'Select'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Verified Guest Reviews */}
          <div className="space-y-6 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Verified Guest Reviews</h3>
                <p className="text-xs text-slate-500">Only travelers with completed reservations can review</p>
              </div>
              <div className="flex items-center gap-1 font-black text-amber-500 text-lg">
                <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                <span>{hotel.averageRating || hotel.starRating}</span>
                <span className="text-slate-400 text-xs font-normal">
                  ({hotel.reviews?.length || 0} reviews)
                </span>
              </div>
            </div>

            <div className="space-y-4">
              {hotel.reviews && hotel.reviews.length > 0 ? (
                hotel.reviews.map((rev) => (
                  <div key={rev.id} className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
                          {rev.user?.name?.charAt(0) || 'G'}
                        </div>
                        <div>
                          <p className="font-bold text-xs text-slate-900">{rev.user?.name || 'Verified Traveler'}</p>
                          <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 font-semibold">
                            <ShieldCheck className="w-3 h-3" />
                            Verified Stay • {formatDate(rev.createdAt)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 text-amber-500 font-bold text-xs">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{rev.rating}/5</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-700 leading-relaxed">{rev.comment}</p>

                    {/* Owner Response Quote */}
                    {rev.ownerReply && (
                      <div className="mt-3 p-3 bg-slate-50 rounded-xl border-l-4 border-emerald-600 space-y-1">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-900">
                          <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Response from Property Manager</span>
                        </div>
                        <p className="text-xs text-slate-600 italic leading-relaxed">
                          "{rev.ownerReply}"
                        </p>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-slate-400 text-xs bg-slate-50 rounded-2xl">
                  No verified reviews posted yet. Be the first to complete a stay and share your experience!
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Sticky Reservation Widget */}
        <div className="lg:col-span-4 sticky top-28">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xl space-y-5">
            <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Authoritative Rate
                </span>
                <span className="text-2xl font-black text-slate-900">
                  {formatPrice(roomPrice)}
                </span>
                <span className="text-xs text-slate-500 font-medium"> / night</span>
              </div>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                Available
              </span>
            </div>

            {/* Dates Inputs */}
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Check-In
                  </label>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Check-Out
                  </label>
                  <input
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Rooms
                  </label>
                  <select
                    value={roomsCount}
                    onChange={(e) => setRoomsCount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                  >
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>{n} Room{n > 1 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Guests
                  </label>
                  <select
                    value={adultsCount}
                    onChange={(e) => setAdultsCount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>{n} Adult{n > 1 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Selected Room Tag */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
              <span className="text-slate-400 font-semibold block text-[10px] uppercase tracking-wider">
                Category
              </span>
              <span className="font-bold text-slate-900 block truncate">
                {selectedRoom?.name || 'Please select a room category above'}
              </span>
            </div>

            {/* Price Breakdown */}
            <div className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>{formatPrice(roomPrice)} × {nights} nights ({roomsCount} room)</span>
                <span className="font-semibold text-slate-900">{formatPrice(basePrice)}</span>
              </div>
              <div className="flex justify-between">
                <span>Government Goods & Services Tax (12% GST)</span>
                <span className="font-semibold text-slate-900">{formatPrice(taxes)}</span>
              </div>
              <div className="flex justify-between">
                <span>StayEase Service & Platform Fee (5%)</span>
                <span className="font-semibold text-slate-900">{formatPrice(serviceFee)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-black text-slate-900">
                <span>Total Amount Due</span>
                <span className="text-emerald-700">{formatPrice(totalPrice)}</span>
              </div>
            </div>

            <button
              onClick={handleProceedToCheckout}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-emerald-200 flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
            >
              <span>Reserve & Confirm Stay</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-[11px] text-center text-slate-400 font-medium">
              Free cancellation up to check-in day • No hidden payment charges
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
