import React from 'react';
import { ArrowRight, CheckCircle2, HeartHandshake, MapPin, ShieldCheck } from 'lucide-react';
import { IndianCity } from '../types/pawfect';
import { IMG_COMMUNITY_PLAYDATE, IMG_GOLDEN_MILO, IMG_INDIE_LEO } from '../data/seedData';

interface LandingHeroProps {
  selectedCity: IndianCity;
  onSelectCity: (city: IndianCity) => void;
  onExploreDiscover: () => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

const LAUNCH_CITIES = Object.values(IndianCity);

export const LandingHero: React.FC<LandingHeroProps> = ({
  selectedCity,
  onSelectCity,
  onExploreDiscover,
  onOpenAuth,
}) => {
  return (
    <div className="bg-slate-50">
      {/* Hero Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 lg:pt-12 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-semibold text-teal-800 tracking-wide mb-3">
                India&apos;s Pet Parent Social Network · Friendship &amp; Supervised Playdates Only
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.12] [text-wrap:balance]">
                Every Paw Deserves a Perfect Match.
              </h1>
              <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Connect your dog with compatible playmates in your Indian neighbourhood. Filter by size, temperament, and walking style—then plan safe, owner-supervised park meetups.
              </p>

              {/* Quick City Selector + Primary CTA */}
              <div className="mt-7 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
                <label htmlFor="landing-city-select" className="block text-xs font-semibold text-slate-700 mb-2">
                  Choose your city to preview nearby dogs
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      id="landing-city-select"
                      value={selectedCity}
                      onChange={(e) => onSelectCity(e.target.value as IndianCity)}
                      className="w-full pl-9 pr-4 py-3 text-sm font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
                    >
                      {LAUNCH_CITIES.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={onExploreDiscover}
                    className="py-3 px-6 text-sm font-semibold text-white bg-teal-700 rounded-xl hover:bg-teal-800 transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <span>Explore {selectedCity} Dogs</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
                  <span>+91 Mobile OTP or Email sign-up</span>
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => onOpenAuth('login')}
                      className="font-semibold text-slate-700 hover:text-teal-800 underline-offset-4 hover:underline"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenAuth('signup')}
                      className="font-semibold text-teal-800 hover:text-teal-900 underline-offset-4 hover:underline"
                    >
                      Register (+91 OTP)
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Trust Principles */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-200">
              <div>
                <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0" />
                  <span>No Exact Addresses</span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Only approximate distance and neighbourhood are shared (DPDP Act 2023 aligned).
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <HeartHandshake className="w-4 h-4 text-teal-700 shrink-0" />
                  <span>Zero Breeding or Sales</span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Strictly for companionship, socialisation, and community walks—never pet sales.
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />
                  <span>Public Park Meetups</span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Owner-supervised playdates in curated dog-friendly Indian parks.
                </p>
              </div>
            </div>
          </div>

          {/* Right Media Frame */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-white flex-1 min-h-[300px]">
              <img
                src={IMG_COMMUNITY_PLAYDATE}
                alt="Golden Retriever and Indian Pariah dog playing together on sunlit park grass"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-5 text-white">
                <p className="text-xs font-medium text-teal-200">Cubbon Park Sunday Zone · Bengaluru</p>
                <p className="text-base font-semibold mt-0.5">
                  Supervised morning socialisation for Indies, Retrievers, Beagles &amp; apartment pups
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-3 flex items-center gap-3">
                <img
                  src={IMG_INDIE_LEO}
                  alt="Leo, Indian Pariah dog"
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">Leo · 2 yrs</p>
                  <p className="text-xs text-slate-500 truncate">Indie · Koramangala</p>
                  <p className="text-xs text-teal-700 font-medium mt-0.5">Owner-confirmed vaccinated</p>
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-3 flex items-center gap-3">
                <img
                  src={IMG_GOLDEN_MILO}
                  alt="Bruno, Golden Retriever"
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">Milo · 2 yrs</p>
                  <p className="text-xs text-slate-500 truncate">Golden · Bandra West</p>
                  <p className="text-xs text-teal-700 font-medium mt-0.5">Verified pet parent</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column Launch Snapshot Strip */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white border border-slate-200 rounded-2xl p-5">
          <div>
            <p className="text-xs text-slate-500">Launch Cities Across India</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">9 Cities</p>
            <p className="text-xs text-slate-500 mt-0.5">BLR · DEL · BOM · HYD · PUN · MAA</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Safety Standard</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">18+ Verified</p>
            <p className="text-xs text-slate-500 mt-0.5">+91 OTP &amp; public park rule</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Freemium Membership</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">₹0 to start</p>
            <p className="text-xs text-slate-500 mt-0.5">Premium from ₹149/month</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Community Focus</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">Indies &amp; Breeds</p>
            <p className="text-xs text-slate-500 mt-0.5">Matched by size &amp; energy</p>
          </div>
        </div>
      </section>
    </div>
  );
};
