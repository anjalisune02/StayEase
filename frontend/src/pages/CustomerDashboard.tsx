import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Calendar,
  Heart,
  MessageSquare,
  Bell,
  User as UserIcon,
  MapPin,
  Star,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Send,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import { Booking, WishlistItem, Review, AppNotification } from '../types';
import { formatPrice, formatDateRange, formatDate } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../utils/toast';

export const CustomerDashboard: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || 'bookings';

  const { user, updateUser } = useAuth();
  const { success, error } = useToast();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  // Cancellation Modal State
  const [cancelModalBooking, setCancelModalBooking] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);

  // Review Submission Modal State
  const [reviewModalBooking, setReviewModalBooking] = useState<Booking | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [cleanliness, setCleanliness] = useState(5);
  const [comfort, setComfort] = useState(5);
  const [locationScore, setLocationScore] = useState(5);
  const [serviceScore, setServiceScore] = useState(5);
  const [valueScore, setValueScore] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Profile Form State
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phoneNumber || '');
  const [profileAvatar, setProfileAvatar] = useState(user?.avatar || '');

  useEffect(() => {
    loadDashboardData();
  }, [currentTab]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      if (currentTab === 'bookings') {
        const { data } = await api.get('/bookings/my-bookings');
        setBookings(data.data);
      } else if (currentTab === 'wishlist') {
        const { data } = await api.get('/wishlist');
        setWishlist(data.data);
      } else if (currentTab === 'notifications') {
        const { data } = await api.get('/notifications');
        setNotifications(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!cancelModalBooking) return;
    setIsCancelling(true);
    try {
      await api.patch(`/bookings/${cancelModalBooking.id}/cancel`, {
        reason: cancelReason || 'Guest requested cancellation',
      });
      success('Booking cancelled successfully. Refund initiated.');
      setCancelModalBooking(null);
      setCancelReason('');
      loadDashboardData();
    } catch (err: any) {
      error(err.response?.data?.message || 'Could not cancel booking.');
    } finally {
      setIsCancelling(false);
    }
  };

  const handleSubmitReview = async () => {
    if (!reviewModalBooking) return;
    setIsSubmittingReview(true);
    try {
      await api.post('/reviews', {
        bookingId: reviewModalBooking.id,
        rating: reviewRating,
        cleanliness,
        comfort,
        location: locationScore,
        service: serviceScore,
        value: valueScore,
        comment: reviewComment,
      });
      success('Verified review published! Thank you for sharing your experience.');
      setReviewModalBooking(null);
      setReviewComment('');
      loadDashboardData();
    } catch (err: any) {
      error(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await api.patch('/auth/profile', {
        name: profileName,
        phoneNumber: profilePhone,
        avatar: profileAvatar,
      });
      updateUser(data.data);
      success('Profile updated successfully');
    } catch {
      error('Could not update profile');
    }
  };

  const handleRemoveWishlist = async (hotelId: string) => {
    try {
      await api.post('/wishlist/toggle', { hotelId });
      setWishlist((prev) => prev.filter((item) => item.hotelId !== hotelId));
      success('Removed from wishlist');
    } catch {
      error('Failed to remove');
    }
  };

  const setTab = (tabName: string) => {
    setSearchParams({ tab: tabName });
  };

  return (
    <div className="dashboard-shell page-enter mx-auto max-w-[1500px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="dashboard-sidebar h-fit rounded-[1.75rem] p-3 lg:sticky lg:top-28">
          <div className="mb-3 px-3 py-2">
            <span className="text-[10px] font-black uppercase tracking-[0.18em] text-emerald-200">Guest portal</span>
            <p className="mt-1 text-sm font-extrabold text-white">My StayEase</p>
          </div>
          <div className="space-y-1">
            {[
              { id: 'bookings', label: 'My Bookings', icon: Calendar },
              { id: 'wishlist', label: 'Wishlist', icon: Heart },
              { id: 'notifications', label: 'Notifications', icon: Bell },
              { id: 'profile', label: 'Profile', icon: UserIcon },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTab(tab.id)}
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 block">
            Customer Dashboard
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Welcome Back, {user?.name}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your hotel reservations, saved properties, verified reviews, and profile.
          </p>
        </div>

      </div>

      {/* TAB CONTENT: BOOKINGS */}
      {currentTab === 'bookings' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Your Reservations</h2>
            <span className="text-xs text-slate-500 font-semibold">{bookings.length} Total Bookings</span>
          </div>

          {loading ? (
            <p className="text-xs text-slate-400">Loading bookings...</p>
          ) : bookings.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-800 text-base">No Bookings Yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Ready to plan your next vacation? Explore top verified hotels across India.
              </p>
              <Link
                to="/search"
                className="inline-block mt-2 px-5 py-2.5 bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-sm"
              >
                Browse Hotels
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => {
                const isCompleted =
                  booking.status === 'COMPLETED' ||
                  (booking.status === 'CONFIRMED' && new Date(booking.checkOut) <= new Date());
                const isCancellable =
                  booking.status === 'CONFIRMED' && new Date(booking.checkIn) > new Date();

                let statusBadge = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                if (booking.status === 'CANCELLED') statusBadge = 'bg-rose-50 text-rose-700 border-rose-200';
                if (booking.status === 'PENDING') statusBadge = 'bg-amber-50 text-amber-700 border-amber-200';

                return (
                  <div
                    key={booking.id}
                    className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between gap-6"
                  >
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${statusBadge}`}>
                          {booking.status}
                        </span>
                        <span className="font-mono text-xs font-bold text-slate-400">
                          #{booking.bookingNumber}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-extrabold text-base text-slate-900">
                          <Link to={`/hotels/${booking.hotel?.slug}`} className="hover:text-emerald-600 transition-colors">
                            {booking.hotel?.name}
                          </Link>
                        </h3>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {booking.hotel?.city}, {booking.hotel?.state}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-4 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl">
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">Room</span>
                          <span className="font-semibold text-slate-900">{booking.room?.name}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">Dates</span>
                          <span className="font-semibold text-slate-900">
                            {formatDateRange(booking.checkIn, booking.checkOut)} ({booking.nights} nights)
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">Total Paid</span>
                          <span className="font-bold text-emerald-700">{formatPrice(booking.totalPrice)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-row md:flex-col justify-end items-end gap-2 shrink-0 border-t md:border-t-0 pt-3 md:pt-0">
                      {isCancellable && (
                        <button
                          onClick={() => setCancelModalBooking(booking)}
                          className="px-4 py-2 border border-rose-200 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-bold transition-colors"
                        >
                          Cancel Booking
                        </button>
                      )}

                      {isCompleted && !booking.review && (
                        <button
                          onClick={() => setReviewModalBooking(booking)}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm flex items-center gap-1"
                        >
                          <Star className="w-3.5 h-3.5 fill-white" />
                          <span>Leave Review</span>
                        </button>
                      )}

                      {booking.review && (
                        <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Review Submitted
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: WISHLIST */}
      {currentTab === 'wishlist' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Saved Wishlist Properties</h2>
            <span className="text-xs text-slate-500 font-semibold">{wishlist.length} Saved</span>
          </div>

          {loading ? (
            <p className="text-xs text-slate-400">Loading wishlist...</p>
          ) : wishlist.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
              <Heart className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-800 text-base">Your Wishlist is Empty</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Click the heart icon on any hotel card to save it for future trips.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {wishlist.map((item) => (
                <div key={item.wishlistId} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
                  <div className="relative h-48 bg-slate-100">
                    <img
                      src={item.images?.[0]?.url || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80'}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => handleRemoveWishlist(item.hotelId)}
                      className="absolute top-3 right-3 p-2 rounded-full bg-white/90 text-rose-500 shadow-sm"
                      title="Remove"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 line-clamp-1">{item.name}</h4>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {item.city}, {item.state}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <div>
                        <span className="text-[10px] text-slate-400 block font-bold">From</span>
                        <span className="font-bold text-sm text-slate-900">{formatPrice(item.startingPrice)}</span>
                      </div>
                      <Link
                        to={`/hotels/${item.slug}`}
                        className="px-3.5 py-1.5 bg-slate-900 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold transition-colors"
                      >
                        View Deal
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: NOTIFICATIONS */}
      {currentTab === 'notifications' && (
        <div className="space-y-6">
          <h2 className="text-lg font-bold text-slate-900">Your Activity & Alerts</h2>
          {notifications.length === 0 ? (
            <p className="text-xs text-slate-400">No notifications at this time.</p>
          ) : (
            <div className="space-y-3">
              {notifications.map((n) => (
                <div key={n.id} className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900">{n.title}</span>
                    <span className="text-[10px] text-slate-400">{formatDate(n.createdAt)}</span>
                  </div>
                  <p className="text-xs text-slate-600">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: PROFILE */}
      {currentTab === 'profile' && (
        <div className="max-w-xl bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <h2 className="text-lg font-bold text-slate-900">Personal Information</h2>
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Email Address (Read-only)
              </label>
              <input
                type="email"
                value={user?.email}
                disabled
                className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm font-semibold text-slate-500 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Phone Number
              </label>
              <input
                type="text"
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Avatar Image URL
              </label>
              <input
                type="url"
                value={profileAvatar}
                onChange={(e) => setProfileAvatar(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors"
            >
              Save Profile Changes
            </button>
          </form>
        </div>
      )}

      {/* CANCELLATION DIALOG MODAL */}
      {cancelModalBooking && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-rose-600 font-extrabold text-base">
                <AlertTriangle className="w-5 h-5" />
                <span>Cancel Reservation</span>
              </div>
              <button onClick={() => setCancelModalBooking(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to cancel booking <span className="font-bold text-slate-900">#{cancelModalBooking.bookingNumber}</span> at {cancelModalBooking.hotel?.name}? A full refund will be automatically calculated and processed.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Reason for Cancellation
              </label>
              <textarea
                rows={3}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Change in travel itinerary..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setCancelModalBooking(null)}
                className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200"
              >
                Keep Booking
              </button>
              <button
                onClick={handleCancelBooking}
                disabled={isCancelling}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm disabled:opacity-50"
              >
                {isCancelling ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VERIFIED REVIEW SUBMISSION MODAL */}
      {reviewModalBooking && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-emerald-700 font-extrabold text-base">
                <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                <span>Write Verified Stay Review</span>
              </div>
              <button onClick={() => setReviewModalBooking(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-slate-600">
              Reviewing your completed stay at <span className="font-bold text-slate-900">{reviewModalBooking.hotel?.name}</span>.
            </div>

            {/* Overall Star Rating */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Overall Experience Rating (1-5)
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-1 text-2xl transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        star <= reviewRating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-200 fill-slate-100'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Sub-ratings */}
            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-2xl">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Cleanliness: {cleanliness}/5</label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={cleanliness}
                  onChange={(e) => setCleanliness(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Comfort: {comfort}/5</label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={comfort}
                  onChange={(e) => setComfort(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Location: {locationScore}/5</label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={locationScore}
                  onChange={(e) => setLocationScore(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Service: {serviceScore}/5</label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={serviceScore}
                  onChange={(e) => setServiceScore(Number(e.target.value))}
                  className="w-full accent-emerald-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Your Review
              </label>
              <textarea
                rows={4}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="What did you love most about the hotel? How were the rooms, staff, and food?"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setReviewModalBooking(null)}
                className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitReview}
                disabled={isSubmittingReview || reviewComment.trim().length < 5}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors shadow-sm flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSubmittingReview ? 'Publishing...' : 'Publish Review'}</span>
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
