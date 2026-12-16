import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Heart,
  Info,
  Lock,
  MapPin,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  DiscoveryFilters,
  DogPersonality,
  DogProfile,
  DogSize,
  IndianCity,
} from '../types/pawfect';
import { computeCompatibilityDetails } from '../utils/matching';
import { DogAvatar } from './DogAvatar';

interface DiscoverViewProps {
  activeDog: DogProfile | undefined;
  userDogs: DogProfile[];
  onSwitchActiveDog: (dogId: string) => void;
  candidates: DogProfile[];
  filters: DiscoveryFilters;
  onUpdateFilters: (next: DiscoveryFilters) => void;
  onSwipe: (dogId: string, action: 'like' | 'pass') => void;
  onUndo: () => void;
  canUndo: boolean;
  isPremium: boolean;
  remainingDailyLikes: number;
  dailyLimit: number;
  onOpenUpgrade: () => void;
  onReportDog: (dog: DogProfile) => void;
}

export const DiscoverView: React.FC<DiscoverViewProps> = ({
  activeDog,
  userDogs,
  onSwitchActiveDog,
  candidates,
  filters,
  onUpdateFilters,
  onSwipe,
  onUndo,
  canUndo,
  isPremium,
  remainingDailyLikes,
  dailyLimit,
  onOpenUpgrade,
  onReportDog,
}) => {
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
  const [expandedProfile, setExpandedProfile] = useState(false);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [dragStartX, setDragStartX] = useState<number | null>(null);

  const currentCard = candidates[0];
  const nextCard = candidates[1];

  useEffect(() => {
    setExpandedProfile(false);
    setDragOffsetX(0);
    setDragStartX(null);
  }, [currentCard?.id]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!currentCard) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        onSwipe(currentCard.id, 'like');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onSwipe(currentCard.id, 'pass');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentCard, onSwipe]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragStartX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX === null) return;
    setDragOffsetX(e.clientX - dragStartX);
  };

  const handlePointerUp = () => {
    if (dragStartX === null || !currentCard) {
      setDragStartX(null);
      setDragOffsetX(0);
      return;
    }
    if (dragOffsetX > 90) {
      onSwipe(currentCard.id, 'like');
    } else if (dragOffsetX < -90) {
      onSwipe(currentCard.id, 'pass');
    }
    setDragStartX(null);
    setDragOffsetX(0);
  };

  const compatibility = currentCard
    ? computeCompatibilityDetails(activeDog, currentCard)
    : null;

  const filterPanelContent = (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-900">Discovery Filters</h2>
        <button
          type="button"
          onClick={() =>
            onUpdateFilters({
              city: activeDog?.city ?? IndianCity.Bengaluru,
              maxDistanceKm: 15,
              size: 'All',
              personality: 'All',
              breedQuery: '',
              minAgeYears: 0,
              maxAgeYears: 15,
              vaccinatedOnly: false,
            })
          }
          className="text-xs font-medium text-teal-700 hover:underline"
        >
          Reset
        </button>
      </div>

      <div>
        <label htmlFor="filter-city" className="block text-xs font-medium text-slate-700 mb-1">
          City Location
        </label>
        <select
          id="filter-city"
          value={filters.city}
          onChange={(e) =>
            onUpdateFilters({ ...filters, city: e.target.value as IndianCity | 'All' })
          }
          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
        >
          <option value="All">All Launch Cities</option>
          {Object.values(IndianCity).map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <label htmlFor="filter-distance" className="text-xs font-medium text-slate-700">
            Max Approximate Distance
          </label>
          <span className="text-xs font-mono tabular-nums text-slate-700">
            {filters.maxDistanceKm} km
          </span>
        </div>
        <input
          id="filter-distance"
          type="range"
          min={2}
          max={25}
          value={filters.maxDistanceKm}
          onChange={(e) =>
            onUpdateFilters({ ...filters, maxDistanceKm: Number(e.target.value) })
          }
          className="w-full accent-teal-700"
        />
      </div>

      <div>
        <span className="block text-xs font-medium text-slate-700 mb-1.5">Dog Size</span>
        <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
          {(['All', DogSize.Small, DogSize.Medium, DogSize.Large] as const).map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => onUpdateFilters({ ...filters, size: sz })}
              className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
                filters.size === sz
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="filter-personality" className="block text-xs font-medium text-slate-700 mb-1">
          Temperament
        </label>
        <select
          id="filter-personality"
          value={filters.personality}
          onChange={(e) =>
            onUpdateFilters({
              ...filters,
              personality: e.target.value as DogPersonality | 'All',
            })
          }
          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
        >
          <option value="All">All Temperaments</option>
          {Object.values(DogPersonality).map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-breed" className="block text-xs font-medium text-slate-700 mb-1">
          Breed Search
        </label>
        <input
          id="filter-breed"
          type="text"
          value={filters.breedQuery}
          onChange={(e) => onUpdateFilters({ ...filters, breedQuery: e.target.value })}
          placeholder="Indie, Golden, Beagle..."
          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
        />
      </div>

      {/* Advanced Premium Filters */}
      <div className="pt-3 border-t border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-800">Advanced Filters</span>
          {!isPremium && (
            <button
              type="button"
              onClick={onOpenUpgrade}
              className="text-xs font-semibold text-teal-700 hover:underline flex items-center gap-1"
            >
              <Lock className="w-3 h-3" />
              <span>Unlock ₹149</span>
            </button>
          )}
        </div>

        <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer">
          <span>Owner-confirmed vaccinated only</span>
          <input
            type="checkbox"
            disabled={!isPremium}
            checked={filters.vaccinatedOnly}
            onChange={(e) =>
              onUpdateFilters({ ...filters, vaccinatedOnly: e.target.checked })
            }
            className="rounded border-slate-300 text-teal-700 focus:ring-teal-600 disabled:opacity-50"
          />
        </label>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label htmlFor="filter-max-age" className="text-xs text-slate-700">
              Max Age (yrs)
            </label>
            <span className="text-xs font-mono tabular-nums text-slate-600">
              Up to {filters.maxAgeYears} yrs
            </span>
          </div>
          <input
            id="filter-max-age"
            type="range"
            min={1}
            max={15}
            disabled={!isPremium}
            value={filters.maxAgeYears}
            onChange={(e) =>
              onUpdateFilters({ ...filters, maxAgeYears: Number(e.target.value) })
            }
            className="w-full accent-teal-700 disabled:opacity-50"
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      {/* Top Contextual Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 sm:pb-5 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-lg sm:text-2xl font-bold text-slate-900">
              Discover Dogs in {filters.city === 'All' ? 'India' : filters.city}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Matching as <span className="font-semibold text-slate-700">{activeDog?.name ?? 'Your Dog'}</span>
              <span aria-hidden="true"> · </span>
              <span className="tabular-nums">{remainingDailyLikes}</span> of {dailyLimit} daily likes left
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {userDogs.length > 1 && (
            <div className="flex items-center gap-2">
              <label htmlFor="active-dog-switcher" className="text-xs font-medium text-slate-600 hidden sm:inline">
                Active dog:
              </label>
              <select
                id="active-dog-switcher"
                value={activeDog?.id ?? ''}
                onChange={(e) => onSwitchActiveDog(e.target.value)}
                className="px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-semibold text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {userDogs.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.breed})
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowFiltersMobile((prev) => !prev)}
            className="lg:hidden min-h-[38px] px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg flex items-center gap-1.5"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      {/* Mobile collapsible filters */}
      {showFiltersMobile && (
        <div className="lg:hidden mt-4 bg-white border border-slate-200 rounded-2xl p-4">
          {filterPanelContent}
        </div>
      )}

      {/* Main Desktop Split: Filters Sidebar + Swipe Deck + Compatibility Details */}
      <div className="mt-4 sm:mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Filters Sidebar (Desktop) */}
        <aside className="hidden lg:block lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5">
          {filterPanelContent}
        </aside>

        {/* Center Swipe Card Stack */}
        <div className="lg:col-span-5 flex flex-col items-center">
          {currentCard ? (
            <div className="w-full max-w-[420px]">
              <div className="relative">
                {/* Underlying card preview */}
                {nextCard && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 translate-y-2 scale-[0.97] bg-white border border-slate-200 rounded-3xl opacity-60 pointer-events-none"
                  />
                )}

                {/* Active Card */}
                <article
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  style={{
                    transform: `translateX(${dragOffsetX}px) rotate(${dragOffsetX * 0.03}deg)`,
                    transition: dragStartX === null ? 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
                  }}
                  className="relative bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm select-none touch-pan-y"
                  data-testid="active-dog-card"
                >
                  <div className="relative h-[320px] sm:h-[420px] w-full bg-slate-100">
                    <DogAvatar dog={currentCard} className="w-full h-full object-cover" />

                    {/* Swipe Feedback Indicator during drag */}
                    {dragOffsetX > 35 && (
                      <div className="absolute top-5 left-5 px-3 py-1.5 border-2 border-emerald-400 bg-emerald-950/75 text-emerald-200 text-sm font-bold rounded-lg">
                        LIKE
                      </div>
                    )}
                    {dragOffsetX < -35 && (
                      <div className="absolute top-5 right-5 px-3 py-1.5 border-2 border-rose-400 bg-rose-950/75 text-rose-200 text-sm font-bold rounded-lg">
                        SKIP
                      </div>
                    )}

                    {/* Measured Gradient Scrim for 4.5:1 Contrast */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-transparent p-5 text-white">
                      <div className="flex items-end justify-between gap-3">
                        <div>
                          <h2 className="text-2xl font-bold tracking-tight">
                            {currentCard.name}, {currentCard.ageYears} yrs
                          </h2>
                          <p className="text-sm text-slate-200 mt-0.5">
                            {currentCard.breed} · {currentCard.gender} · {currentCard.size}
                          </p>
                          <p className="text-xs text-teal-200 mt-1 flex items-start gap-1.5">
                            <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                            <span>
                              {currentCard.area}, {currentCard.city} · {currentCard.distanceKm} km away
                            </span>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setExpandedProfile((prev) => !prev)}
                          aria-label={`View full details for ${currentCard.name}`}
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-white/15 hover:bg-white/25 text-white backdrop-blur-xs transition-colors shrink-0"
                        >
                          <Info className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 sm:p-5 space-y-2.5 sm:space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                      <span className="font-medium text-slate-800">
                        Parent: {currentCard.ownerName}
                        {currentCard.ownerVerified && ' · Verified Account'}
                      </span>
                      {currentCard.vaccinationOwnerConfirmed && (
                        <span className="inline-flex items-center gap-1 text-teal-800 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Vaccination owner-confirmed</span>
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-slate-700 leading-relaxed line-clamp-2 sm:line-clamp-none">{currentCard.about}</p>

                    <div className="text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">Temperament &amp; Interests: </span>
                      <span>
                        {currentCard.personality} · {currentCard.interests.join(' · ')}
                      </span>
                    </div>

                    {expandedProfile && (
                      <div className="pt-2.5 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                        <p className="font-semibold text-slate-800">Safety &amp; Meet Preferences</p>
                        <p>
                          Exact address hidden for privacy. Public park meetups only with owner supervision.
                        </p>
                        <button
                          type="button"
                          onClick={() => onReportDog(currentCard)}
                          className="text-rose-700 font-medium hover:underline"
                        >
                          Report inappropriate profile
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              </div>

              {/* Action Controls (Thumb-Friendly >=48px) */}
              <div className="mt-4 sm:mt-5 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={onUndo}
                  disabled={!canUndo}
                  aria-label="Undo last swipe"
                  title={isPremium ? 'Undo last swipe' : 'Undo last swipe (Premium)'}
                  className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-full bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300 disabled:opacity-40 transition-colors"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={() => onSwipe(currentCard.id, 'pass')}
                  aria-label={`Skip ${currentCard.name}`}
                  className="min-h-[56px] min-w-[56px] px-5 flex items-center justify-center gap-2 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300 font-semibold text-sm transition-colors"
                >
                  <X className="w-5 h-5" />
                  <span>Skip</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSwipe(currentCard.id, 'like')}
                  aria-label={`Like ${currentCard.name}`}
                  className="min-h-[56px] min-w-[56px] px-6 flex items-center justify-center gap-2 rounded-full bg-rose-600 text-white hover:bg-rose-700 font-semibold text-sm shadow-sm transition-colors"
                >
                  <Heart className="w-5 h-5 fill-current" />
                  <span>Like</span>
                </button>
              </div>
              <p className="text-center text-xs text-slate-400 mt-2 hidden sm:block">
                Tip: Drag card or use Left / Right arrow keys
              </p>
            </div>
          ) : (
            <div className="w-full max-w-[420px] bg-white border border-slate-200 rounded-3xl p-8 text-center">
              <p className="text-lg font-bold text-slate-900">No more dogs match these filters</p>
              <p className="text-sm text-slate-600 mt-2">
                Try increasing your distance radius, switching to All Launch Cities, or resetting your filters.
              </p>
              <button
                type="button"
                onClick={() =>
                  onUpdateFilters({
                    city: 'All',
                    maxDistanceKm: 25,
                    size: 'All',
                    personality: 'All',
                    breedQuery: '',
                    minAgeYears: 0,
                    maxAgeYears: 15,
                    vaccinatedOnly: false,
                  })
                }
                className="mt-5 px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 rounded-xl hover:bg-teal-800 transition-colors"
              >
                Show Dogs Across All Launch Cities
              </button>
            </div>
          )}
        </div>

        {/* Right Compatibility & Safety Context (Desktop) */}
        <aside className="lg:col-span-4 space-y-5">
          {currentCard && compatibility && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Why {activeDog?.name ?? 'Your dog'} &amp; {currentCard.name} click
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Based on shared play preferences and city proximity
                </p>
              </div>
              <ul className="space-y-2 text-sm text-slate-700">
                {compatibility.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-700 mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <ShieldCheck className="w-4 h-4 text-teal-700" />
              <span>Responsible Playdate Pledge</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Pawfect Match connects Indian pet parents strictly for canine companionship and socialisation. Breeding inquiries, pet sales, and unattended dog handovers are prohibited.
            </p>
            {!isPremium && (
              <div className="pt-3 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-900">
                  Want Undo Swipe &amp; Breed Filters?
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Upgrade to Pawfect Premium starting at ₹149/month via UPI or Card.
                </p>
                <button
                  type="button"
                  onClick={onOpenUpgrade}
                  className="mt-2.5 w-full py-2 px-3 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 transition-colors"
                >
                  View Premium Plans (₹149–₹999)
                </button>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
