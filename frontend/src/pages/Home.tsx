import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ShieldCheck,
  Award,
  Zap,
  TrendingUp,
  MapPin,
  CheckCircle2,
  ChevronRight,
  Star,
  Quote,
} from 'lucide-react';
import { SmartSearchBar } from '../components/SmartSearchBar';
import { HotelCard } from '../components/HotelCard';
import { HotelCardSkeleton } from '../components/Skeleton';
import { api } from '../api/client';
import { Hotel } from '../types';

export const Home: React.FC = () => {
  const [featuredHotels, setFeaturedHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [heroIndex, setHeroIndex] = useState(0);

  const heroImages = [
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1800&q=88',
    'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1800&q=88',
    'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1800&q=88',
  ];

  useEffect(() => {
    api
      .get('/hotels?limit=6&sortBy=score')
      .then((res) => {
        setFeaturedHotels(res.data.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setHeroIndex((current) => (current + 1) % heroImages.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [heroImages.length]);


  const topDestinations = [
    {
      name: 'Pune',
      state: 'Maharashtra',
      image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=600&q=80',
      description: 'Cosmopolitan heritage & green hills',
    },
    {
      name: 'Goa',
      state: 'Goa',
      image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=600&q=80',
      description: 'Sun-drenched beaches & coastal villas',
    },
    {
      name: 'Mumbai',
      state: 'Maharashtra',
      image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=600&q=80',
      description: 'Iconic harbors & ocean views',
    },
    {
      name: 'Jaipur',
      state: 'Rajasthan',
      image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=600&q=80',
      description: 'Grand palaces & royal suites',
    },
    {
      name: 'Udaipur',
      state: 'Rajasthan',
      image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=600&q=80',
      description: 'The Venice of the East & marble lakes',
    },
    {
      name: 'Bengaluru',
      state: 'Karnataka',
      image: 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=600&q=80',
      description: 'Garden city elegance & tech suites',
    },
  ];

  return (
    <div className="page-enter space-y-24">
      {/* Hero Section */}
      <section className="section-enter relative pb-16 sm:pb-20">
        <div className="relative min-h-[560px] w-full overflow-hidden shadow-[0_32px_72px_-42px_rgba(18,61,50,0.65)] sm:min-h-[620px]">
          <img
            key={heroImages[heroIndex]}
            src={heroImages[heroIndex]}
            alt="Luxury hotel retreat"
            className="absolute inset-0 h-full w-full object-cover animate-in"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(18,61,50,0.92)_0%,rgba(18,61,50,0.68)_48%,rgba(18,61,50,0.18)_100%)]" />
          <div className="float-soft absolute right-[8%] top-[18%] hidden h-28 w-28 rounded-full border border-amber-200/30 bg-amber-100/10 backdrop-blur-sm lg:block" />
          <div className="relative z-10 min-h-[560px] sm:min-h-[620px] flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-14">
            <div className="max-w-3xl space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                <span>Curated stays, ranked by StayEase</span>
              </div>
              <div className="space-y-4">
                <h1 className="font-display text-4xl font-semibold leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-[4.35rem]">
                  Stay somewhere <span className="text-amber-200">memorable.</span>
                </h1>
                <p className="max-w-2xl text-base font-medium leading-relaxed text-white/85 sm:text-lg">
                  Discover exceptional hotels, quiet retreats and design-led stays across India, with transparent rates and trusted guest insight.
                </p>
              </div>
              <div className="pt-2">
                <SmartSearchBar />
              </div>
            </div>
          </div>
          <div className="absolute bottom-5 right-6 z-20 flex gap-2">
            {heroImages.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setHeroIndex(index)}
                aria-label={`Show hero image ${index + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  heroIndex === index ? 'w-8 bg-amber-200' : 'w-3 bg-white/55 hover:bg-white'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* StayEase Score Feature Showcase Banner */}
      <section id="stayease-score" className="section-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 p-8 sm:p-12 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute right-0 bottom-0 translate-x-10 translate-y-10 opacity-10 pointer-events-none">
            <Award className="w-96 h-96 text-emerald-400" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>Proprietary Algorithm</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Meet the <span className="text-emerald-400">StayEase Score</span>
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Traditional star ratings only tell half the story. Our proprietary StayEase Score dynamically analyzes verified guest sentiment, real pricing value against local market benchmarks, location convenience, and amenity richness to give you an unbiased 0–100 score with crystal-clear explanations.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
                <div className="p-3 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm">
                  <span className="text-2xl font-black text-emerald-400">30%</span>
                  <span className="block text-xs text-slate-300 mt-0.5">Verified Reviews</span>
                </div>
                <div className="p-3 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm">
                  <span className="text-2xl font-black text-emerald-400">25%</span>
                  <span className="block text-xs text-slate-300 mt-0.5">Price / Value Index</span>
                </div>
                <div className="p-3 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm">
                  <span className="text-2xl font-black text-emerald-400">20%</span>
                  <span className="block text-xs text-slate-300 mt-0.5">Hygiene & Comfort</span>
                </div>
                <div className="p-3 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm">
                  <span className="text-2xl font-black text-emerald-400">15%</span>
                  <span className="block text-xs text-slate-300 mt-0.5">Rich Amenities</span>
                </div>
              </div>
            </div>

            {/* Visual Card Example */}
            <div className="lg:col-span-5 bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs uppercase font-bold text-emerald-300 tracking-wider">
                    Score Example
                  </span>
                  <h4 className="font-bold text-white text-base">Banyan Grove Residency</h4>
                </div>
                <div className="px-3.5 py-1.5 bg-emerald-500 text-slate-950 font-black rounded-xl text-lg shadow-md">
                  94/100
                </div>
              </div>
              <div className="space-y-2 text-xs text-slate-200 bg-black/20 p-4 rounded-xl border border-white/10">
                <p className="font-medium text-emerald-300">"Why this score?"</p>
                <p className="italic leading-relaxed">
                  "Outstanding luxury experience with top-tier hygiene, Michelin-inspired dining, and prime Koregaon Park location."
                </p>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                <span>Location: Pune, MH</span>
                <span className="text-emerald-300 font-semibold">100% Verified Stay</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Destinations Grid */}
      <section className="section-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 block mb-1">
              Popular Escapes
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Trending Destinations in India
            </h2>
          </div>
          <Link
            to="/search"
            className="text-sm font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 transition-colors"
          >
            <span>Browse all cities</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {topDestinations.map((dest) => (
            <Link
              key={dest.name}
              to={`/search?city=${dest.name}`}
              className="group relative h-64 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <img
                src={dest.image}
                alt={dest.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent p-4 flex flex-col justify-end text-white">
                <span className="text-xs text-emerald-300 font-semibold flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {dest.state}
                </span>
                <h3 className="font-extrabold text-lg text-white group-hover:text-emerald-300 transition-colors">
                  {dest.name}
                </h3>
                <p className="text-[11px] text-slate-300 line-clamp-1 opacity-90 mt-0.5">
                  {dest.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Hotels Section */}
      <section className="section-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 block mb-1">
              Hand-Picked Stays
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Highest Ranked by StayEase Score
            </h2>
          </div>
          <Link
            to="/search?sortBy=score"
            className="text-sm font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 transition-colors"
          >
            <span>View all ranked properties</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <HotelCardSkeleton />
            <HotelCardSkeleton />
            <HotelCardSkeleton />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredHotels.map((hotel) => (
              <HotelCard key={hotel.id} hotel={hotel} />
            ))}
          </div>
        )}
      </section>

      {/* Existing Promotional Offer */}
      <section className="section-enter max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[2rem] border border-amber-200 bg-[#fbf7ed] shadow-[0_24px_60px_-38px_rgba(125,84,40,0.45)]">
          <div className="grid grid-cols-1 items-stretch lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-4 p-8 sm:p-10">
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-white px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-amber-800">
                <Sparkles className="h-3.5 w-3.5" />
                StayEase10 offer
              </span>
              <h2 className="font-display text-3xl font-semibold text-slate-900 sm:text-4xl">
                A quieter way to travel, with 10% off the room charge.
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-slate-600">
                Apply <span className="font-black text-slate-900">STAYEASE10</span> during checkout for the available promotional discount.
              </p>
            </div>
            <div className="relative min-h-56 overflow-hidden lg:min-h-full">
              <img
                src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=82"
                alt="Elegant hotel suite"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* Why StayEase Platform Guarantee */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-emerald-50/70 border border-emerald-100 rounded-3xl p-8 sm:p-12">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Platform Standards
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Why Discerning Travelers Choose StayEase
            </h2>
            <p className="text-sm text-slate-600 font-medium">
              We eliminated the guesswork, fake reviews, and hidden charges common to hotel bookings.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Verified Stays Only</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Zero fake reviews. Only customers with completed reservations can write a review.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <Zap className="w-6 h-6" />
              </div>
                <h3 className="font-bold text-slate-900 text-base">Real-Time Safe Booking</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                  Concurrency-safe database transactions eliminate double-bookings and locked availability.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Transparent Pricing</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Complete upfront breakdown of taxes (12% GST) and service charges with zero checkout surprises.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-base">Natural Smart Search</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Type in natural conversational requests and let our intelligent engine configure your filters.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Guest Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Guest Testimonials
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Real Stories From Verified Guests
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <Quote className="w-8 h-8 text-emerald-200" />
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed italic">
              "The StayEase Score recommended Beyond by Sula in Nashik, and the explanation about its tranquil lake vistas and value was spot on. Seamless booking experience!"
            </p>
            <div className="flex items-center gap-3 pt-2 border-t border-slate-50">
              <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
                RV
              </div>
              <div>
                <p className="font-bold text-xs text-slate-900">Rohit Verma</p>
                <span className="text-[10px] text-emerald-600 font-semibold">Verified Stay in Pune & Nashik</span>
              </div>
            </div>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <Quote className="w-8 h-8 text-emerald-200" />
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed italic">
              "The Smart Search feature understood 'luxury resort in Goa with pool' instantly. Confirmed payment and instant booking pass on WhatsApp & email."
            </p>
            <div className="flex items-center gap-3 pt-2 border-t border-slate-50">
              <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
                PI
              </div>
              <div>
                <p className="font-bold text-xs text-slate-900">Priya Iyer</p>
                <span className="text-[10px] text-emerald-600 font-semibold">Verified Stay in Goa</span>
              </div>
            </div>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <Quote className="w-8 h-8 text-emerald-200" />
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed italic">
              "I manage two boutique properties. The StayEase owner analytics portal with revenue graphs and verified review replies is the best in the market."
            </p>
            <div className="flex items-center gap-3 pt-2 border-t border-slate-50">
              <div className="w-9 h-9 rounded-full bg-amber-600 text-white flex items-center justify-center font-bold text-xs">
                RS
              </div>
              <div>
                <p className="font-bold text-xs text-slate-900">Rajesh Singhania</p>
                <span className="text-[10px] text-emerald-600 font-semibold">Hotel Owner Partner</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
