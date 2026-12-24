import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  SlidersHorizontal,
  Sparkles,
  MapPin,
  Star,
  Search as SearchIcon,
  RotateCcw,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import { Hotel } from '../types';
import { HotelCard } from '../components/HotelCard';
import { HotelCardSkeleton } from '../components/Skeleton';
import { formatPrice } from '../utils/formatters';

export const Search: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [smartExplanation, setSmartExplanation] = useState<string | null>(null);

  // Filter States
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [maxPrice, setMaxPrice] = useState<number>(
    searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : 30000
  );
  const [minRating, setMinRating] = useState<number | null>(
    searchParams.get('minRating') ? Number(searchParams.get('minRating')) : null
  );
  const [propertyType, setPropertyType] = useState(searchParams.get('propertyType') || '');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(
    searchParams.getAll('amenities') || []
  );
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'score');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  const popularCities = ['Pune', 'Mumbai', 'Goa', 'Bengaluru', 'Jaipur', 'Udaipur', 'Delhi', 'Nashik', 'Hyderabad', 'Ahmedabad'];

  const amenitiesList = [
    'Free High-Speed Wi-Fi',
    'Swimming Pool',
    'Complimentary Breakfast',
    'Luxury Wellness Spa',
    'Fitness Center & Gym',
    'Free Valet Parking',
    'Rooftop Bar & Lounge',
    'Air Conditioning',
  ];

  // Fetch hotels whenever searchParams change
  useEffect(() => {
    const fetchHotels = async () => {
      setLoading(true);
      try {
        const smart = searchParams.get('smart');
        let endpoint = '/hotels';

        if (smart) {
          endpoint = '/hotels/smart-search';
        }

        const { data } = await api.get(endpoint, {
          params: {
            ...Object.fromEntries(searchParams.entries()),
            page: currentPage,
            limit: 9,
          },
        });

        setHotels(data.data);
        setTotalCount(data.pagination?.total || data.data.length);
        setTotalPages(data.pagination?.totalPages || 1);

        if (data.smartFilters?.explanation) {
          setSmartExplanation(data.smartFilters.explanation);
        } else {
          setSmartExplanation(null);
        }
      } catch (err) {
        console.error('Failed to search hotels:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHotels();
  }, [searchParams, currentPage]);

  const applyFilters = () => {
    const params = new URLSearchParams();
    if (city) params.set('city', city);
    if (maxPrice && maxPrice < 30000) params.set('maxPrice', maxPrice.toString());
    if (minRating) params.set('minRating', minRating.toString());
    if (propertyType) params.set('propertyType', propertyType);
    selectedAmenities.forEach((a) => params.append('amenities', a));
    if (sortBy) params.set('sortBy', sortBy);

    setSearchParams(params);
    setCurrentPage(1);
    setIsMobileFiltersOpen(false);
  };

  const handleResetFilters = () => {
    setCity('');
    setMaxPrice(30000);
    setMinRating(null);
    setPropertyType('');
    setSelectedAmenities([]);
    setSortBy('score');
    setSearchParams(new URLSearchParams());
    setCurrentPage(1);
  };

  const toggleAmenity = (name: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(name) ? prev.filter((a) => a !== name) : [...prev, name]
    );
  };

  return (
    <div className="page-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col gap-2 border-b border-slate-200/80 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-[11px] font-black uppercase tracking-[0.18em] text-emerald-700">Discover your stay</span>
          <h1 className="premium-section-heading mt-1 text-3xl font-semibold text-slate-900 sm:text-4xl">
            Exceptional places across India
          </h1>
        </div>
        <p className="max-w-md text-xs leading-relaxed text-slate-500 sm:text-right">
          Compare live inventory, amenities and StayEase rankings.
        </p>
      </div>
      {/* Smart Search Derived Explanation Banner */}
      {smartExplanation && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start justify-between gap-3 text-emerald-900 shadow-sm animate-in fade-in">
          <div className="flex items-start gap-2.5">
            <Sparkles className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                AI Smart Search Processed
              </p>
              <p className="text-sm font-medium mt-0.5">{smartExplanation}</p>
            </div>
          </div>
          <button
            onClick={() => setSmartExplanation(null)}
            className="text-emerald-700 hover:text-emerald-900 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:block bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6 sticky top-28">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2 font-black text-slate-900 text-base">
              <SlidersHorizontal className="w-4 h-4 text-emerald-600" />
              <span>Filters</span>
            </div>
            <button
              onClick={handleResetFilters}
              className="text-xs font-semibold text-slate-500 hover:text-emerald-600 flex items-center gap-1 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          {/* City / Destination */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
              City Destination
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">All Indian Destinations</option>
                {popularCities.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Max Price Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold uppercase tracking-wider text-slate-500">Max Budget</span>
              <span className="font-black text-emerald-700">{formatPrice(maxPrice)}</span>
            </div>
            <input
              type="range"
              min="2000"
              max="35000"
              step="500"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-medium">
              <span>₹2,000</span>
              <span>₹35,000+</span>
            </div>
          </div>

          {/* Minimum Star Rating */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
              Star Rating
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[5, 4, 3].map((stars) => (
                <button
                  key={stars}
                  type="button"
                  onClick={() => setMinRating(minRating === stars ? null : stars)}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 transition-all ${
                    minRating === stars
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  <span>{stars}★</span>
                </button>
              ))}
            </div>
          </div>

          {/* Property Type */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
              Property Style
            </label>
            <div className="space-y-1.5 text-xs">
              {['HOTEL', 'RESORT', 'BOUTIQUE', 'VILLA'].map((type) => (
                <label key={type} className="flex items-center gap-2 cursor-pointer text-slate-700">
                  <input
                    type="radio"
                    name="propertyType"
                    checked={propertyType === type}
                    onChange={() => setPropertyType(propertyType === type ? '' : type)}
                    className="accent-emerald-600"
                  />
                  <span className="capitalize">{type.toLowerCase()}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Amenities Multi-Select */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
              Key Amenities
            </label>
            <div className="space-y-1.5 text-xs max-h-48 overflow-y-auto">
              {amenitiesList.map((amenity) => (
                <label key={amenity} className="flex items-center gap-2 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={selectedAmenities.includes(amenity)}
                    onChange={() => toggleAmenity(amenity)}
                    className="rounded accent-emerald-600"
                  />
                  <span>{amenity}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            onClick={applyFilters}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-200 transition-colors"
          >
            Apply Filters
          </button>
        </aside>

        {/* Results Column */}
        <main className="lg:col-span-3 space-y-6">
          {/* Controls Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="text-sm font-extrabold text-slate-900">
                {totalCount} Verified Properties Available
              </p>
              <p className="text-xs text-slate-500">
                Displaying real-time inventory and StayEase Score rankings
              </p>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              {/* Mobile Filter Toggle */}
              <button
                onClick={() => setIsMobileFiltersOpen(true)}
                className="lg:hidden px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters</span>
              </button>

              {/* Sort By Dropdown */}
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  const p = new URLSearchParams(searchParams);
                  p.set('sortBy', e.target.value);
                  setSearchParams(p);
                }}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
              >
                <option value="score">StayEase Score (Recommended)</option>
                <option value="rating">Guest Rating (High to Low)</option>
                <option value="popularity">Most Popular Stays</option>
                <option value="price_asc">Price (Low to High)</option>
                <option value="price_desc">Price (High to Low)</option>
              </select>

              {/* View Switcher */}
              <div className="hidden sm:flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-lg transition-colors ${
                    viewMode === 'grid' ? 'bg-white shadow text-emerald-600' : 'text-slate-500'
                  }`}
                  aria-label="Grid View"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg transition-colors ${
                    viewMode === 'list' ? 'bg-white shadow text-emerald-600' : 'text-slate-500'
                  }`}
                  aria-label="List View"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Results Grid / List */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <HotelCardSkeleton />
              <HotelCardSkeleton />
              <HotelCardSkeleton />
              <HotelCardSkeleton />
              <HotelCardSkeleton />
              <HotelCardSkeleton />
            </div>
          ) : hotels.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <SearchIcon className="w-8 h-8" />
              </div>
              <h3 className="font-extrabold text-slate-900 text-lg">No Hotels Matched Your Criteria</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Try widening your price range, relaxing amenities, or searching for other prominent cities such as Pune, Mumbai, or Goa.
              </p>
              <button
                onClick={handleResetFilters}
                className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-colors shadow-sm"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div
              className={`grid gap-6 ${
                viewMode === 'grid'
                  ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
                  : 'grid-cols-1'
              }`}
            >
              {hotels.map((hotel) => (
                <HotelCard key={hotel.id} hotel={hotel} />
              ))}
            </div>
          )}

          {/* Server-Side Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-6">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-slate-700 shadow-sm"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-slate-700">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-bold text-slate-700 shadow-sm"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
