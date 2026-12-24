import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin, Heart, Wifi, Coffee, Waves, Check, Award } from 'lucide-react';
import { Hotel } from '../types';
import { formatPrice } from '../utils/formatters';
import { StayEaseScoreBadge } from './StayEaseScoreBadge';
import { api } from '../api/client';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../utils/toast';

interface HotelCardProps {
  hotel: Hotel;
  isWishlistedInitially?: boolean;
}

export const HotelCard: React.FC<HotelCardProps> = ({ hotel, isWishlistedInitially = false }) => {
  const { user } = useAuth();
  const { success, error } = useToast();
  const [isWishlisted, setIsWishlisted] = useState(isWishlistedInitially);
  const [isTogglingWishlist, setIsTogglingWishlist] = useState(false);

  const primaryImage =
    hotel.images?.find((img) => img.isPrimary)?.url ||
    hotel.images?.[0]?.url ||
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80';

  const actualAmenities = (hotel.amenitiesList || hotel.amenities || [])
    .map((item: any) => item.amenity?.name || item.name)
    .filter(Boolean)
    .slice(0, 3);
  const topRated = hotel.stayEaseScore >= 90;

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      error('Please sign in to save hotels to your wishlist');
      return;
    }

    try {
      setIsTogglingWishlist(true);
      const { data } = await api.post('/wishlist/toggle', { hotelId: hotel.id });
      setIsWishlisted(data.inWishlist);
      success(data.inWishlist ? 'Saved to Wishlist' : 'Removed from Wishlist');
    } catch {
      error('Could not update wishlist');
    } finally {
      setIsTogglingWishlist(false);
    }
  };

  return (
    <div className="card-enter group flex h-full flex-col overflow-hidden rounded-2xl border border-[#dfe4d8] bg-[#fffdf8] shadow-[0_16px_42px_-30px_rgba(18,61,50,0.35)] transition-all duration-500 hover:-translate-y-2 hover:border-[#c5a15a] hover:shadow-[0_28px_52px_-28px_rgba(18,61,50,0.45)]">
      {/* Image Container */}
      <div className="relative h-56 w-full overflow-hidden bg-slate-100">
        <img
          src={primaryImage}
          alt={hotel.name}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          loading="lazy"
        />

        {/* Wishlist Button */}
        <button
          onClick={handleToggleWishlist}
          disabled={isTogglingWishlist}
          aria-label="Save to Wishlist"
          className="absolute top-3 right-3 p-2 rounded-full bg-white/80 backdrop-blur-md hover:bg-white text-slate-700 hover:text-rose-500 transition-colors shadow-sm"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isWishlisted ? 'fill-rose-500 text-rose-500' : ''
            }`}
          />
        </button>

        {/* Property Type Badge */}
        <span className="absolute bottom-3 left-3 px-2.5 py-1 bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-bold rounded-lg uppercase tracking-wider">
          {hotel.propertyType}
        </span>
        {topRated && (
          <span className="premium-gold-badge absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-black">
            <Award className="h-3.5 w-3.5" />
            Top Rated
          </span>
        )}
      </div>

      {/* Details Container */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
        <div>
          {/* Header & StayEase Score */}
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-bold text-slate-900 text-base group-hover:text-emerald-600 transition-colors line-clamp-1">
              <Link to={`/hotels/${hotel.slug || hotel.id}`}>{hotel.name}</Link>
            </h3>
            <StayEaseScoreBadge score={hotel.stayEaseScore} summary={hotel.stayEaseScoreSummary} size="sm" />
          </div>

          {/* Location & Star Rating */}
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="flex items-center gap-1 font-medium text-slate-700">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              {hotel.city}, {hotel.state}
            </span>
            <span>•</span>
            <span className="flex items-center gap-0.5 text-amber-500 font-bold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {hotel.averageRating || hotel.starRating}
              {hotel.totalReviews ? (
                <span className="text-slate-400 font-normal ml-0.5">({hotel.totalReviews})</span>
              ) : null}
            </span>
          </div>

          {/* Short description */}
          <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
            {hotel.description}
          </p>
        </div>

        {/* Amenities Highlights */}
        {actualAmenities.length > 0 && (
          <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-2 text-[11px] text-slate-600">
            {actualAmenities.map((amenity: string) => (
              <span
                key={amenity}
                className="inline-flex items-center gap-1 rounded-md border border-slate-100 bg-slate-50 px-2 py-1"
              >
                <Check className="h-3 w-3 text-emerald-700" />
                {amenity}
              </span>
            ))}
          </div>
        )}

        {/* Price & CTA Footer */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-semibold">
              Per Night From
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-extrabold text-slate-900">
                {formatPrice(hotel.startingPrice || 3500)}
              </span>
              <span className="text-[11px] text-slate-500">+ taxes</span>
            </div>
          </div>

          <Link
            to={`/hotels/${hotel.slug || hotel.id}`}
            className="px-4 py-2 bg-slate-900 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1"
          >
            <span>View Deal</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
