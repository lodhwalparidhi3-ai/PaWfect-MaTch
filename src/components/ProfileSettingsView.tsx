import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Crown,
  Edit3,
  Plus,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import {
  AppNotification,
  AppView,
  DogGender,
  DogPersonality,
  DogProfile,
  DogSize,
  IndianCity,
  OwnerAccount,
  SubscriptionPlan,
} from '../types/pawfect';
import { PREMIUM_PLANS_INR, isPremiumUser, validateDogProfileInput } from '../utils/matching';
import { DogAvatar } from './DogAvatar';

interface ProfileSettingsViewProps {
  currentUser: OwnerAccount;
  userDogs: DogProfile[];
  activeDogId: string;
  notifications: AppNotification[];
  onSwitchActiveDog: (dogId: string) => void;
  onSaveDog: (dog: DogProfile, isNew: boolean) => void;
  onUpdateOwnerPrivacy: (patch: Partial<OwnerAccount>) => void;
  onSelectSubscription: (plan: SubscriptionPlan, paymentMethod: string) => void;
  onMarkNotificationsRead: () => void;
  onNavigateView: (view: AppView) => void;
  onLogoutToLanding: () => void;
}

export const ProfileSettingsView: React.FC<ProfileSettingsViewProps> = ({
  currentUser,
  userDogs,
  activeDogId,
  notifications,
  onSwitchActiveDog,
  onSaveDog,
  onUpdateOwnerPrivacy,
  onSelectSubscription,
  onMarkNotificationsRead,
  onNavigateView,
  onLogoutToLanding,
}) => {
  const [activeTab, setActiveTab] = useState<'dogs' | 'notifications' | 'premium' | 'settings'>('dogs');
  const [editingDogId, setEditingDogId] = useState<string | null>(null);
  const [showDogForm, setShowDogForm] = useState(false);

  const [name, setName] = useState('');
  const [breed, setBreed] = useState('Indie (Indian Pariah)');
  const [ageYears, setAgeYears] = useState('2');
  const [gender, setGender] = useState<DogGender>(DogGender.Male);
  const [size, setSize] = useState<DogSize>(DogSize.Medium);
  const [city, setCity] = useState<IndianCity>(currentUser.city);
  const [area, setArea] = useState('');
  const [personality, setPersonality] = useState<DogPersonality>(DogPersonality.Friendly);
  const [interestsRaw, setInterestsRaw] = useState('Morning Walks, Fetch, Park Socialising');
  const [vaccinated, setVaccinated] = useState(true);
  const [about, setAbout] = useState('');
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan>(SubscriptionPlan.Quarterly);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'NetBanking'>('UPI');
  const [checkoutSuccess, setCheckoutSuccess] = useState<string | null>(null);

  const openNewDogForm = () => {
    setEditingDogId(null);
    setName('');
    setBreed('Indie (Indian Pariah)');
    setAgeYears('2');
    setGender(DogGender.Male);
    setSize(DogSize.Medium);
    setCity(currentUser.city);
    setArea('');
    setPersonality(DogPersonality.Friendly);
    setInterestsRaw('Morning Walks, Fetch, Park Socialising');
    setVaccinated(true);
    setAbout('');
    setUploadedPhotos([]);
    setFormErrors({});
    setShowDogForm(true);
  };

  const openEditDogForm = (dog: DogProfile) => {
    setEditingDogId(dog.id);
    setName(dog.name);
    setBreed(dog.breed);
    setAgeYears(String(dog.ageYears));
    setGender(dog.gender);
    setSize(dog.size);
    setCity(dog.city);
    setArea(dog.area);
    setPersonality(dog.personality);
    setInterestsRaw(dog.interests.join(', '));
    setVaccinated(dog.vaccinationOwnerConfirmed);
    setAbout(dog.about);
    setUploadedPhotos(dog.photos);
    setFormErrors({});
    setShowDogForm(true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedPhotos((prev) => [reader.result as string, ...prev].slice(0, 4));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveDogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAge = Number(ageYears);
    const errs = validateDogProfileInput({
      name,
      breed,
      ageYears: numericAge,
      area,
      about,
    });
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    const interests = interestsRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const existing = editingDogId ? userDogs.find((d) => d.id === editingDogId) : undefined;
    const dogPayload: DogProfile = {
      id: existing ? existing.id : `dog_user_${Date.now()}`,
      ownerId: currentUser.id,
      ownerName: currentUser.name,
      ownerVerified: currentUser.verified,
      name: name.trim(),
      breed: breed.trim(),
      ageYears: numericAge,
      gender,
      size,
      city,
      area: area.trim(),
      distanceKm: 0,
      personality,
      interests: interests.length > 0 ? interests : ['Morning Walks'],
      vaccinationOwnerConfirmed: vaccinated,
      about: about.trim(),
      photos: uploadedPhotos,
      illustrationKey: existing?.illustrationKey ?? 'indie',
    };

    onSaveDog(dogPayload, !existing);
    setShowDogForm(false);
    setEditingDogId(null);
    setActiveTab('dogs');
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            {currentUser.name}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            +91 <span className="font-mono tabular-nums">{currentUser.mobile}</span> · {currentUser.city}{' '}
            <span className="font-mono tabular-nums">({currentUser.pinCode})</span> ·{' '}
            {currentUser.verified ? 'Verified Account' : 'Verification Pending'} ·{' '}
            {isPremiumUser(currentUser.subscription)
              ? `Pawfect Premium (${currentUser.subscription})`
              : 'Free Plan'}
          </p>
        </div>

        <button
          type="button"
          onClick={openNewDogForm}
          className="min-h-[44px] px-4 py-2 text-sm font-semibold text-white bg-teal-700 rounded-xl hover:bg-teal-800 transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add Dog Profile</span>
        </button>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit">
        {(
          [
            { id: 'dogs', label: `My Dogs (${userDogs.length})` },
            { id: 'notifications', label: unreadCount > 0 ? `Notifications (${unreadCount})` : 'Notifications' },
            { id: 'premium', label: 'Premium (₹149+)' },
            { id: 'settings', label: 'Privacy & Settings' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Dog Profile Create / Edit Form */}
      {showDogForm && (
        <form
          onSubmit={handleSaveDogSubmit}
          className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              {editingDogId ? 'Edit Dog Profile' : 'Create New Dog Profile'}
            </h2>
            <button
              type="button"
              onClick={() => setShowDogForm(false)}
              className="text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label htmlFor="dog-name" className="block text-xs font-medium text-slate-700 mb-1">
                Dog Name
              </label>
              <input
                id="dog-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Chiku"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
              {formErrors.name && <p className="text-xs text-rose-700 mt-1">{formErrors.name}</p>}
            </div>

            <div>
              <label htmlFor="dog-breed" className="block text-xs font-medium text-slate-700 mb-1">
                Breed
              </label>
              <input
                id="dog-breed"
                type="text"
                value={breed}
                onChange={(e) => setBreed(e.target.value)}
                placeholder="Indie, Golden Retriever, Beagle..."
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
              {formErrors.breed && <p className="text-xs text-rose-700 mt-1">{formErrors.breed}</p>}
            </div>

            <div>
              <label htmlFor="dog-age" className="block text-xs font-medium text-slate-700 mb-1">
                Age (Years)
              </label>
              <input
                id="dog-age"
                type="number"
                step="0.1"
                min="0.2"
                max="20"
                value={ageYears}
                onChange={(e) => setAgeYears(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
              />
              {formErrors.ageYears && (
                <p className="text-xs text-rose-700 mt-1">{formErrors.ageYears}</p>
              )}
            </div>

            <div>
              <label htmlFor="dog-gender" className="block text-xs font-medium text-slate-700 mb-1">
                Gender
              </label>
              <select
                id="dog-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value as DogGender)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value={DogGender.Male}>Male</option>
                <option value={DogGender.Female}>Female</option>
              </select>
            </div>

            <div>
              <label htmlFor="dog-size" className="block text-xs font-medium text-slate-700 mb-1">
                Size
              </label>
              <select
                id="dog-size"
                value={size}
                onChange={(e) => setSize(e.target.value as DogSize)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value={DogSize.Small}>Small</option>
                <option value={DogSize.Medium}>Medium</option>
                <option value={DogSize.Large}>Large</option>
              </select>
            </div>

            <div>
              <label htmlFor="dog-personality" className="block text-xs font-medium text-slate-700 mb-1">
                Personality
              </label>
              <select
                id="dog-personality"
                value={personality}
                onChange={(e) => setPersonality(e.target.value as DogPersonality)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                {Object.values(DogPersonality).map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="dog-city" className="block text-xs font-medium text-slate-700 mb-1">
                City
              </label>
              <select
                id="dog-city"
                value={city}
                onChange={(e) => setCity(e.target.value as IndianCity)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                {Object.values(IndianCity).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="dog-area" className="block text-xs font-medium text-slate-700 mb-1">
                Approximate Neighbourhood (no house number)
              </label>
              <input
                id="dog-area"
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g., Koramangala 4th Block"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
              {formErrors.area && <p className="text-xs text-rose-700 mt-1">{formErrors.area}</p>}
            </div>

            <div>
              <label htmlFor="dog-interests" className="block text-xs font-medium text-slate-700 mb-1">
                Interests (comma-separated)
              </label>
              <input
                id="dog-interests"
                type="text"
                value={interestsRaw}
                onChange={(e) => setInterestsRaw(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label htmlFor="dog-about" className="block text-xs font-medium text-slate-700 mb-1">
              About Your Dog
            </label>
            <textarea
              id="dog-about"
              rows={2}
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              placeholder="Share play style, energy level, and favourite park routines..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
            {formErrors.about && <p className="text-xs text-rose-700 mt-1">{formErrors.about}</p>}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-100">
                <Upload className="w-4 h-4 text-teal-700" />
                <span>Upload Dog Photo ({uploadedPhotos.length})</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />
              </label>

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={vaccinated}
                  onChange={(e) => setVaccinated(e.target.checked)}
                  className="rounded border-slate-300 text-teal-700"
                />
                <span>Vaccination status is up to date (owner-confirmed)</span>
              </label>
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 rounded-xl hover:bg-teal-800 transition-colors"
            >
              Save Dog Profile
            </button>
          </div>
        </form>
      )}

      {/* Tab: My Dogs */}
      {activeTab === 'dogs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {userDogs.map((dog) => {
            const isActive = dog.id === activeDogId;
            return (
              <article
                key={dog.id}
                className={`bg-white border rounded-2xl p-5 flex gap-4 ${
                  isActive ? 'border-teal-600' : 'border-slate-200'
                }`}
              >
                <div className="w-24 h-28 rounded-xl overflow-hidden border border-slate-200 shrink-0">
                  <DogAvatar dog={dog} showFallbackLabel={false} />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-base font-bold text-slate-900">
                          {dog.name}, {dog.ageYears} yrs
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {dog.breed} · {dog.gender} · {dog.size}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openEditDogForm(dog)}
                        aria-label={`Edit ${dog.name}`}
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-600 mt-2 line-clamp-2">{dog.about}</p>
                    <p className="text-xs text-teal-800 font-medium mt-1.5">
                      {dog.area}, {dog.city} ·{' '}
                      {dog.vaccinationOwnerConfirmed
                        ? 'Vaccination owner-confirmed'
                        : 'Vaccination unconfirmed'}
                    </p>
                  </div>

                  <div className="pt-3 flex items-center justify-between">
                    {isActive ? (
                      <span className="text-xs font-semibold text-teal-800 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Active Profile for Swiping</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSwitchActiveDog(dog.id)}
                        className="text-xs font-semibold text-teal-700 hover:underline"
                      >
                        Switch to {dog.name}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Tab: Notifications */}
      {activeTab === 'notifications' && (
        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
          <div className="px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-teal-700" />
              <h2 className="text-sm font-bold text-slate-900">Recent Activity &amp; Reminders</h2>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkNotificationsRead}
                className="text-xs font-semibold text-teal-700 hover:underline"
              >
                Mark all read
              </button>
            )}
          </div>
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`px-5 py-4 flex items-start justify-between gap-4 ${
                n.read ? 'bg-white' : 'bg-teal-50/40'
              }`}
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                <p className="text-xs text-slate-600 mt-0.5">{n.detail}</p>
                <p className="text-[11px] font-mono text-slate-400 mt-1">
                  {new Date(n.createdAt).toLocaleString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}{' '}
                  IST
                </p>
              </div>
              {n.targetView && (
                <button
                  type="button"
                  onClick={() => onNavigateView(n.targetView!)}
                  className="px-3 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 shrink-0"
                >
                  Open
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Tab: Premium INR Plans */}
      {activeTab === 'premium' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Crown className="w-5 h-5 text-amber-600" />
                  <span>Pawfect Match Premium (India)</span>
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Unlock unlimited daily likes, Undo Swipe, Breed &amp; Vaccination filters, and profile boosts. Proposed INR test pricing.
                </p>
              </div>
              {isPremiumUser(currentUser.subscription) && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectSubscription(SubscriptionPlan.Free, 'None');
                    setCheckoutSuccess('Reverted to Free plan.');
                  }}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Switch back to Free
                </button>
              )}
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              {PREMIUM_PLANS_INR.map((tier) => {
                const isSelected = selectedPlan === tier.plan;
                const isActive = currentUser.subscription === tier.plan;
                return (
                  <button
                    key={tier.plan}
                    type="button"
                    onClick={() => {
                      setSelectedPlan(tier.plan);
                      setCheckoutSuccess(null);
                    }}
                    className={`text-left p-5 rounded-2xl border transition-colors flex flex-col justify-between ${
                      isSelected
                        ? 'border-teal-700 bg-teal-50/40'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-900">{tier.label}</span>
                        {isActive && (
                          <span className="text-xs font-semibold text-teal-800">Active Plan</span>
                        )}
                      </div>
                      <p className="text-2xl font-extrabold text-slate-900 font-mono tabular-nums mt-2">
                        ₹{tier.priceInr}
                        <span className="text-xs font-sans font-normal text-slate-500 ml-1">
                          {tier.cadence}
                        </span>
                      </p>
                      <p className="text-xs text-slate-600 mt-2">{tier.description}</p>
                      <ul className="mt-4 space-y-1.5 text-xs text-slate-700">
                        {tier.perks.map((perk) => (
                          <li key={perk} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 mt-0.5 shrink-0" />
                            <span>{perk}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Indian Payment Options Checkout */}
            <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-700 mr-1">
                  Indian Payment Method:
                </span>
                {(['UPI', 'Card', 'NetBanking'] as const).map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                      paymentMethod === method
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {method === 'UPI' ? 'UPI (GPay / PhonePe / Paytm)' : method}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  onSelectSubscription(selectedPlan, paymentMethod);
                  setCheckoutSuccess(
                    `Activated ${selectedPlan} Premium via ${paymentMethod}. Undo Swipe and Advanced Filters are now unlocked.`
                  );
                }}
                className="min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 rounded-xl hover:bg-teal-800 transition-colors"
              >
                Activate {selectedPlan} Plan (₹
                {PREMIUM_PLANS_INR.find((p) => p.plan === selectedPlan)?.priceInr})
              </button>
            </div>

            {checkoutSuccess && (
              <p className="mt-4 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded-lg px-3.5 py-2.5">
                {checkoutSuccess}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Tab: Privacy & Settings */}
      {activeTab === 'settings' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 max-w-2xl">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-teal-700" />
            <h2 className="text-base font-bold text-slate-900">
              Privacy &amp; India DPDP Act Controls
            </h2>
          </div>

          <div className="space-y-4 text-sm">
            <label className="flex items-start justify-between gap-4 cursor-pointer">
              <div>
                <p className="font-semibold text-slate-900">Hide exact home address</p>
                <p className="text-xs text-slate-500">
                  Only your city, approximate neighbourhood, and distance in km are shown to other users.
                </p>
              </div>
              <input
                type="checkbox"
                checked={currentUser.hideExactAddress}
                onChange={(e) =>
                  onUpdateOwnerPrivacy({ hideExactAddress: e.target.checked })
                }
                className="mt-1 rounded border-slate-300 text-teal-700"
              />
            </label>

            <label className="flex items-start justify-between gap-4 cursor-pointer pt-3 border-t border-slate-100">
              <div>
                <p className="font-semibold text-slate-900">Show my dog in Discover</p>
                <p className="text-xs text-slate-500">
                  Pause discovery anytime without losing your existing matches and playdate history.
                </p>
              </div>
              <input
                type="checkbox"
                checked={currentUser.discoverable}
                onChange={(e) =>
                  onUpdateOwnerPrivacy({ discoverable: e.target.checked })
                }
                className="mt-1 rounded border-slate-300 text-teal-700"
              />
            </label>

            <label className="flex items-start justify-between gap-4 cursor-pointer pt-3 border-t border-slate-100">
              <div>
                <p className="font-semibold text-slate-900">DPDP Act 2023 Data Processing Consent</p>
                <p className="text-xs text-slate-500">
                  Consent for processing pet profile photos and city-level discovery data within India.
                </p>
              </div>
              <input
                type="checkbox"
                checked={currentUser.dpdpConsent}
                onChange={(e) =>
                  onUpdateOwnerPrivacy({ dpdpConsent: e.target.checked })
                }
                className="mt-1 rounded border-slate-300 text-teal-700"
              />
            </label>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigateView('admin')}
              className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              Open Admin Moderation Console
            </button>
            <button
              type="button"
              onClick={onLogoutToLanding}
              className="px-4 py-2 text-xs font-semibold text-rose-700 border border-rose-200 rounded-lg hover:bg-rose-50"
            >
              Return to Landing / Switch Account
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
