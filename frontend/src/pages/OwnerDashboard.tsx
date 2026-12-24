import React, { useState, useEffect } from 'react';
import {
  Building2,
  TrendingUp,
  Calendar,
  Star,
  Plus,
  Bed,
  MessageSquare,
  Users,
  CheckCircle2,
  Send,
  X,
  PieChart as PieIcon,
  Layers,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts';
import { api } from '../api/client';
import { Hotel, Room, Booking } from '../types';
import { formatPrice, formatDate, formatDateRange } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../utils/toast';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899'];

export const OwnerDashboard: React.FC = () => {
  const { user } = useAuth();
  const { success, error } = useToast();

  const [activeTab, setActiveTab] = useState<'overview' | 'hotels' | 'rooms' | 'bookings' | 'reviews'>('overview');
  const [analytics, setAnalytics] = useState<any>(null);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  // New Hotel Modal State
  const [isAddHotelOpen, setIsAddHotelOpen] = useState(false);
  const [hotelName, setHotelName] = useState('');
  const [hotelDesc, setHotelDesc] = useState('');
  const [hotelAddress, setHotelAddress] = useState('');
  const [hotelCity, setHotelCity] = useState('Pune');
  const [hotelState, setHotelState] = useState('Maharashtra');
  const [hotelZip, setHotelZip] = useState('411001');
  const [hotelType, setHotelType] = useState('HOTEL');
  const [hotelStar, setHotelStar] = useState(4);
  const [hotelImgUrl, setHotelImgUrl] = useState('');

  // Add Room Modal State
  const [isAddRoomOpen, setIsAddRoomOpen] = useState(false);
  const [selectedHotelForRoom, setSelectedHotelForRoom] = useState<string>('');
  const [roomName, setRoomName] = useState('');
  const [roomDesc, setRoomDesc] = useState('');
  const [roomPrice, setRoomPrice] = useState(4500);
  const [roomType, setRoomType] = useState('DELUXE');
  const [roomAdults, setRoomAdults] = useState(2);
  const [roomChildren, setRoomChildren] = useState(1);
  const [roomTotal, setRoomTotal] = useState(5);

  // Review Reply Modal State
  const [replyReviewId, setReplyReviewId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

  useEffect(() => {
    loadOwnerData();
  }, []);

  const loadOwnerData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, hotelsRes, bookingsRes] = await Promise.all([
        api.get('/owner/analytics'),
        api.get('/owner/hotels'),
        api.get('/owner/bookings'),
      ]);

      setAnalytics(analyticsRes.data.data);
      setHotels(hotelsRes.data.data);
      setBookings(bookingsRes.data.data);

      if (hotelsRes.data.data.length > 0) {
        setSelectedHotelForRoom(hotelsRes.data.data[0].id);
      }
    } catch (err) {
      console.error(err);
      error('Could not load owner dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateHotel = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/hotels', {
        name: hotelName,
        description: hotelDesc,
        address: hotelAddress,
        city: hotelCity,
        state: hotelState,
        zipCode: hotelZip,
        propertyType: hotelType,
        starRating: hotelStar,
        images: [
          {
            url:
              hotelImgUrl ||
              'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
            isPrimary: true,
          },
        ],
      });

      success('Hotel listing created! Awaiting administrative verification.');
      setIsAddHotelOpen(false);
      loadOwnerData();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to create hotel');
    }
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHotelForRoom) return;

    try {
      await api.post(`/hotels/${selectedHotelForRoom}/rooms`, {
        name: roomName,
        description: roomDesc,
        pricePerNight: Number(roomPrice),
        type: roomType,
        capacityAdults: Number(roomAdults),
        capacityChildren: Number(roomChildren),
        totalRooms: Number(roomTotal),
      });

      success('Room added successfully');
      setIsAddRoomOpen(false);
      loadOwnerData();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to add room');
    }
  };

  const handleReplyReview = async () => {
    if (!replyReviewId || !replyText.trim()) return;
    setIsSubmittingReply(true);
    try {
      await api.post(`/reviews/${replyReviewId}/reply`, {
        reply: replyText,
      });
      success('Response posted to guest review');
      setReplyReviewId(null);
      setReplyText('');
      loadOwnerData();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to post reply');
    } finally {
      setIsSubmittingReply(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto py-20 px-4 text-center">
        <p className="text-slate-500 font-bold">Loading Owner Analytics Portal...</p>
      </div>
    );
  }

  const kpi = analytics?.kpi || {
    totalRevenue: 284000,
    totalBookings: 24,
    occupancyRate: '78%',
    averageRating: 4.9,
    totalHotels: hotels.length,
    totalRooms: 18,
  };

  return (
    <div className="dashboard-shell page-enter mx-auto max-w-[1500px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="dashboard-sidebar h-fit rounded-[1.75rem] p-3 lg:sticky lg:top-28">
          <div className="mb-3 px-3 py-2">
            <span className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-200">Partner portal</span>
            <p className="mt-1 text-sm font-extrabold text-white">Property Command</p>
          </div>
          <div className="space-y-1">
            {[
              { id: 'overview', label: 'Analytics', icon: TrendingUp },
              { id: 'hotels', label: 'Hotels', icon: Building2 },
              { id: 'rooms', label: 'Rooms & Rates', icon: Bed },
              { id: 'bookings', label: 'Bookings', icon: Calendar },
              { id: 'reviews', label: 'Reviews', icon: MessageSquare },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition-all ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-emerald-50/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? 'text-emerald-700' : ''}`} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </aside>
        <main className="min-w-0 space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 block">
            Partner Operations Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Owner Command Center
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time occupancy, revenue time-series, inventory allocation, and guest communication.
          </p>
        </div>

      </div>

      {/* OVERVIEW / ANALYTICS TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* KPI Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Total Revenue
              </span>
              <span className="text-2xl font-black text-slate-900 block">
                {formatPrice(kpi.totalRevenue)}
              </span>
              <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" /> +14.2% month-over-month
              </span>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Occupancy Rate
              </span>
              <span className="text-2xl font-black text-slate-900 block">
                {kpi.occupancyRate}
              </span>
              <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
                Across active rooms
              </span>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Total Bookings
              </span>
              <span className="text-2xl font-black text-slate-900 block">
                {kpi.totalBookings}
              </span>
              <span className="text-[11px] font-semibold text-slate-500">
                Verified guest stays
              </span>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Average Rating
              </span>
              <span className="text-2xl font-black text-amber-500 flex items-center gap-1">
                <Star className="w-6 h-6 fill-amber-400 text-amber-400" />
                {kpi.averageRating}
              </span>
              <span className="text-[11px] font-semibold text-slate-500">
                Verified reviews only
              </span>
            </div>
          </div>

          {/* Visual Recharts Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Revenue Trend Area Chart */}
            <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-base text-slate-900">
                  Revenue & Demand Over Time (INR)
                </h3>
                <span className="text-xs text-slate-400 font-semibold">Past 6 Months</span>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics?.charts?.revenueOverTime || []}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} />
                    <YAxis
                      stroke="#94a3b8"
                      fontSize={12}
                      tickLine={false}
                      tickFormatter={(val) => `₹${val / 1000}k`}
                    />
                    <Tooltip
                      formatter={(val: any) => [`₹${Number(val).toLocaleString()}`, 'Revenue']}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#10b981"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorRev)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Room Type Distribution Pie Chart */}
            <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-base text-slate-900">
                  Bookings by Room Category
                </h3>
                <span className="text-xs text-slate-400 font-semibold">Demand Breakdown</span>
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics?.charts?.roomTypeDistribution || []}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {(analytics?.charts?.roomTypeDistribution || []).map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap gap-2 justify-center text-[11px] font-semibold text-slate-600">
                {(analytics?.charts?.roomTypeDistribution || []).map((entry: any, index: number) => (
                  <span key={entry.name} className="flex items-center gap-1">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    {entry.name}: {entry.value}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* HOTELS MANAGEMENT TAB */}
      {activeTab === 'hotels' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">My Properties</h2>
              <p className="text-xs text-slate-500">Manage listings, photos, and configurations</p>
            </div>
            <button
              onClick={() => setIsAddHotelOpen(true)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Hotel</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {hotels.map((h) => (
              <div
                key={h.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div className="h-44 bg-slate-100 relative">
                  <img
                    src={h.images?.[0]?.url || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80'}
                    alt={h.name}
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={`absolute top-3 left-3 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      h.isApproved ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-white'
                    }`}
                  >
                    {h.isApproved ? 'Approved & Live' : 'Pending Approval'}
                  </span>
                </div>
                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900">{h.name}</h3>
                    <p className="text-xs text-slate-500">{h.city}, {h.state}</p>
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-700 mt-2">
                      <span>StayEase Score: {h.stayEaseScore}/100</span>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-semibold">{h.rooms?.length || 0} Rooms configured</span>
                    <button
                      onClick={() => {
                        setSelectedHotelForRoom(h.id);
                        setIsAddRoomOpen(true);
                      }}
                      className="px-3 py-1 bg-slate-900 hover:bg-emerald-600 text-white font-bold rounded-lg transition-colors"
                    >
                      + Add Room
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ROOMS & RATES TAB */}
      {activeTab === 'rooms' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Room Categories & Availability</h2>
              <p className="text-xs text-slate-500">Configure prices, capacities, and active inventories</p>
            </div>
            <button
              onClick={() => setIsAddRoomOpen(true)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Room Category</span>
            </button>
          </div>

          <div className="space-y-4">
            {hotels.flatMap((h) =>
              (h.rooms || []).map((r) => (
                <div
                  key={r.id}
                  className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-bold rounded uppercase">
                        {r.type}
                      </span>
                      <h4 className="font-extrabold text-sm text-slate-900">{r.name}</h4>
                      <span className="text-xs text-slate-400">({h.name})</span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Capacity: {r.capacityAdults} Adults, {r.capacityChildren} Children • {r.bedType} • {r.sizeSqFt} sq.ft
                    </p>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <span className="font-black text-sm text-slate-900 block">{formatPrice(r.pricePerNight)}</span>
                      <span className="text-[10px] text-slate-400">Total Units: {r.totalRooms}</span>
                    </div>
                    <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold rounded-lg">
                      Active
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* BOOKINGS MANAGEMENT TAB */}
      {activeTab === 'bookings' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Guest Bookings</h2>
            <span className="text-xs text-slate-500 font-semibold">{bookings.length} Total</span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3.5">Booking #</th>
                    <th className="p-3.5">Guest</th>
                    <th className="p-3.5">Hotel & Room</th>
                    <th className="p-3.5">Dates</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50">
                      <td className="p-3.5 font-mono font-bold text-slate-900">{b.bookingNumber}</td>
                      <td className="p-3.5">
                        <span className="font-bold text-slate-900 block">{b.guests?.[0]?.fullName || 'Guest'}</span>
                        <span className="text-slate-400 text-[10px]">{b.guests?.[0]?.email}</span>
                      </td>
                      <td className="p-3.5">
                        <span className="font-bold text-slate-900 block">{b.hotel?.name}</span>
                        <span className="text-slate-500 text-[10px]">{b.room?.name}</span>
                      </td>
                      <td className="p-3.5">{formatDateRange(b.checkIn, b.checkOut)}</td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {b.status}
                        </span>
                      </td>
                      <td className="p-3.5 font-bold text-emerald-700">{formatPrice(b.totalPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* REVIEWS & REPLIES TAB */}
      {activeTab === 'reviews' && (
        <div className="space-y-6">
          <h2 className="text-lg font-bold text-slate-900">Guest Reviews & Responses</h2>

          <div className="space-y-4">
            {hotels.flatMap((h) =>
              (h.reviews || []).map((rev: any) => (
                <div key={rev.id} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">{rev.user?.name || 'Verified Guest'}</span>
                      <span className="text-[10px] text-slate-400">At {h.name}</span>
                    </div>
                    <div className="flex items-center gap-1 text-amber-500 font-bold text-xs">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      <span>{rev.rating}/5</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 italic">"{rev.comment}"</p>

                  {rev.ownerReply ? (
                    <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs">
                      <span className="font-bold text-emerald-800 block text-[11px]">Your Reply:</span>
                      <p className="text-emerald-700 mt-0.5">"{rev.ownerReply}"</p>
                    </div>
                  ) : (
                    <button
                      onClick={() => setReplyReviewId(rev.id)}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1"
                    >
                      <MessageSquare className="w-3 h-3" />
                      <span>Respond to Guest</span>
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* MODAL: CREATE HOTEL */}
      {isAddHotelOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900">List New Hotel Property</h3>
              <button onClick={() => setIsAddHotelOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateHotel} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Hotel Property Name</label>
                <input
                  type="text"
                  required
                  value={hotelName}
                  onChange={(e) => setHotelName(e.target.value)}
                  placeholder="e.g. Royal Heritage Retreat"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Detailed Description</label>
                <textarea
                  rows={3}
                  required
                  value={hotelDesc}
                  onChange={(e) => setHotelDesc(e.target.value)}
                  placeholder="Describe your property, architecture, surroundings, and amenities..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={hotelCity}
                    onChange={(e) => setHotelCity(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">State</label>
                  <input
                    type="text"
                    required
                    value={hotelState}
                    onChange={(e) => setHotelState(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Address & Locality</label>
                <input
                  type="text"
                  required
                  value={hotelAddress}
                  onChange={(e) => setHotelAddress(e.target.value)}
                  placeholder="e.g. 14 Airport Road, Koregaon Park"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Zip Code</label>
                  <input
                    type="text"
                    required
                    value={hotelZip}
                    onChange={(e) => setHotelZip(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Type</label>
                  <select
                    value={hotelType}
                    onChange={(e) => setHotelType(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  >
                    <option value="HOTEL">Hotel</option>
                    <option value="RESORT">Resort</option>
                    <option value="BOUTIQUE">Boutique</option>
                    <option value="VILLA">Villa</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Star Rating</label>
                  <select
                    value={hotelStar}
                    onChange={(e) => setHotelStar(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  >
                    <option value={3}>3 Star</option>
                    <option value={4}>4 Star</option>
                    <option value={5}>5 Star</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Hero Photo URL</label>
                <input
                  type="url"
                  value={hotelImgUrl}
                  onChange={(e) => setHotelImgUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddHotelOpen(false)}
                  className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition-colors"
                >
                  Submit Property
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD ROOM */}
      {isAddRoomOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900">Add Room Category</h3>
              <button onClick={() => setIsAddRoomOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateRoom} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Hotel</label>
                <select
                  value={selectedHotelForRoom}
                  onChange={(e) => setSelectedHotelForRoom(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                >
                  {hotels.map((h) => (
                    <option key={h.id} value={h.id}>{h.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Room Category Name</label>
                <input
                  type="text"
                  required
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  placeholder="e.g. Deluxe Garden Suite"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Description</label>
                <textarea
                  rows={2}
                  required
                  value={roomDesc}
                  onChange={(e) => setRoomDesc(e.target.value)}
                  placeholder="Inclusions, view, bedding..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Price / Night (INR)</label>
                  <input
                    type="number"
                    required
                    value={roomPrice}
                    onChange={(e) => setRoomPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Room Type</label>
                  <select
                    value={roomType}
                    onChange={(e) => setRoomType(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  >
                    <option value="DELUXE">Deluxe</option>
                    <option value="SUITE">Suite</option>
                    <option value="EXECUTIVE">Executive</option>
                    <option value="STANDARD">Standard</option>
                    <option value="FAMILY">Family</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Adults</label>
                  <input
                    type="number"
                    value={roomAdults}
                    onChange={(e) => setRoomAdults(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Children</label>
                  <input
                    type="number"
                    value={roomChildren}
                    onChange={(e) => setRoomChildren(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Units Available</label>
                  <input
                    type="number"
                    value={roomTotal}
                    onChange={(e) => setRoomTotal(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddRoomOpen(false)}
                  className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition-colors"
                >
                  Create Room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: RESPOND TO REVIEW */}
      {replyReviewId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-900">Reply to Guest Review</h3>
              <button onClick={() => setReplyReviewId(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Your Public Manager Response
              </label>
              <textarea
                rows={4}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Thank the guest for their stay, highlight actions taken, or welcome them back..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setReplyReviewId(null)}
                className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleReplyReview}
                disabled={isSubmittingReply || !replyText.trim()}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSubmittingReply ? 'Posting...' : 'Post Reply'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
        </main>
      </div>
    </div>
  );
};
