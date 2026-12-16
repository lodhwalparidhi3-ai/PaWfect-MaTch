import {
  DiscoveryFilters,
  DogProfile,
  DogSize,
  IndianCity,
  MatchThread,
  PawfectAppState,
  PlaydateInvite,
  PlaydateStatus,
  SubscriptionPlan,
} from '../types/pawfect';

export const FREE_DAILY_LIKE_LIMIT = 10;
export const PREMIUM_DAILY_LIKE_LIMIT = 100;

export const PREMIUM_PLANS_INR = [
  {
    plan: SubscriptionPlan.Monthly,
    label: 'Monthly',
    priceInr: 149,
    cadence: 'per month',
    description: 'Flexible monthly access for active playdate planners.',
    perks: ['Unlimited daily likes (100/day)', 'Undo last swipe anytime', 'Breed, age & vaccination filters', 'See who liked your dog'],
  },
  {
    plan: SubscriptionPlan.Quarterly,
    label: 'Quarterly',
    priceInr: 349,
    cadence: 'every 3 months',
    description: 'Save 22% with quarterly park-season boosts included.',
    perks: ['Everything in Monthly', '2 weekly profile boosts', 'Priority city discovery placement', 'Ad-free community feed'],
  },
  {
    plan: SubscriptionPlan.Yearly,
    label: 'Annual',
    priceInr: 999,
    cadence: 'per year',
    description: 'Best value for year-round Indian pet parent communities.',
    perks: ['Everything in Quarterly', 'Unlimited profile boosts', 'Verified pet parent badge fast-track', 'Save ₹789 vs monthly'],
  },
] as const;

export const CITY_DOG_PARKS: Record<IndianCity, string[]> = {
  [IndianCity.Bengaluru]: [
    'Cubbon Park Dog Park (Sunday Zone)',
    'Agara Lake Walking Trail, HSR',
    'JP Park Lawn, Mathikere',
    'Indiranagar 100ft Tree Walk',
  ],
  [IndianCity.DelhiNCR]: [
    'Lodhi Garden Central Lawn',
    'Nehru Park Pet Trail, Chanakyapuri',
    'Leisure Valley Park, Gurugram',
    'Sunder Nursery Perimeter Path',
  ],
  [IndianCity.Mumbai]: [
    'Shivaji Park Outer Promenade, Dadar',
    'Bandra Carter Road Dog Zone',
    'Joggers Park, Bandra West',
    'Powai Lakefront Walkway',
  ],
  [IndianCity.Hyderabad]: [
    'KBR National Park Outer Trail, Jubilee Hills',
    'Necklace Road Dog Park, Hussain Sagar',
    'Botanical Garden Pet Zone, Kondapur',
  ],
  [IndianCity.Pune]: [
    'Koregaon Park Lane 7 Dog Lawn',
    'Vetal Tekdi Morning Trail',
    'Empress Botanical Perimeter, Camp',
  ],
  [IndianCity.Chennai]: [
    'Anna Nagar Tower Park Lawn',
    'Besant Nagar Elliot Beach Walk (Early AM)',
    'Semmozhi Poonga Outer Trail',
  ],
  [IndianCity.Kolkata]: [
    'Maidan Central Green, Esplanade',
    'Eco Park Pet Friendly Zone, New Town',
    'Rabindra Sarobar Morning Path',
  ],
  [IndianCity.Jaipur]: [
    'Central Park Walking Track, Rambagh',
    'Jawahar Circle Garden Lawn',
    'Smriti Van Morning Trail',
  ],
  [IndianCity.Chandigarh]: [
    'Sukhna Lake Promenade',
    'Leisure Valley Sector 10 Lawn',
    'Rose Garden Outer Path, Sector 16',
  ],
};

export function isPremiumUser(plan: SubscriptionPlan): boolean {
  return plan !== SubscriptionPlan.Free;
}

export function getRemainingDailyLikes(state: Pick<PawfectAppState, 'currentUser' | 'dailyLikesUsed'>): number {
  const limit = isPremiumUser(state.currentUser.subscription)
    ? PREMIUM_DAILY_LIKE_LIMIT
    : FREE_DAILY_LIKE_LIMIT;
  return Math.max(0, limit - state.dailyLikesUsed);
}

export function filterDiscoverableDogs(
  dogs: DogProfile[],
  activeDogId: string,
  swipedDogIds: Set<string>,
  blockedOwnerIds: Set<string>,
  filters: DiscoveryFilters,
  isPremium: boolean
): DogProfile[] {
  const breedNeedle = filters.breedQuery.trim().toLowerCase();

  return dogs.filter((dog) => {
    if (dog.id === activeDogId) return false;
    if (swipedDogIds.has(dog.id)) return false;
    if (blockedOwnerIds.has(dog.ownerId)) return false;
    if (filters.city !== 'All' && dog.city !== filters.city) return false;
    if (dog.distanceKm > filters.maxDistanceKm) return false;
    if (filters.size !== 'All' && dog.size !== filters.size) return false;
    if (filters.personality !== 'All' && dog.personality !== filters.personality) return false;

    if (isPremium) {
      if (dog.ageYears < filters.minAgeYears || dog.ageYears > filters.maxAgeYears) return false;
      if (filters.vaccinatedOnly && !dog.vaccinationOwnerConfirmed) return false;
      if (breedNeedle && !dog.breed.toLowerCase().includes(breedNeedle)) return false;
    } else if (breedNeedle && !dog.breed.toLowerCase().includes(breedNeedle)) {
      return false;
    }

    return true;
  });
}

export function computeCompatibilityDetails(
  myDog: DogProfile | undefined,
  candidate: DogProfile
): { sharedInterests: string[]; highlights: string[] } {
  if (!myDog) {
    return {
      sharedInterests: candidate.interests.slice(0, 2),
      highlights: [`Lives in ${candidate.area}, ${candidate.city}`, `${candidate.personality} temperament`],
    };
  }

  const myInterestSet = new Set(myDog.interests.map((item) => item.toLowerCase()));
  const sharedInterests = candidate.interests.filter((interest) =>
    myInterestSet.has(interest.toLowerCase())
  );

  const highlights: string[] = [];
  if (myDog.city === candidate.city) {
    highlights.push(`Same city (${candidate.city})`);
  }
  if (sharedInterests.length > 0) {
    highlights.push(`Both enjoy ${sharedInterests.slice(0, 2).join(' & ')}`);
  }
  if (myDog.size === candidate.size) {
    highlights.push(`Matched ${candidate.size.toLowerCase()} size play style`);
  } else if (
    (myDog.size === DogSize.Medium && candidate.size !== DogSize.Small) ||
    (myDog.size === DogSize.Small && candidate.size === DogSize.Medium)
  ) {
    highlights.push('Gentle size pairing');
  }
  if (candidate.vaccinationOwnerConfirmed) {
    highlights.push('Owner-confirmed vaccinated');
  }

  if (highlights.length === 0) {
    highlights.push(`${candidate.personality} companion · ${candidate.distanceKm} km away`);
  }

  return { sharedInterests, highlights };
}

export interface SwipeResult {
  nextState: PawfectAppState;
  matchedThread: MatchThread | null;
  blockedByLimit: boolean;
}

export function processSwipeAction(
  state: PawfectAppState,
  targetDogId: string,
  action: 'like' | 'pass',
  nowISO = new Date().toISOString()
): SwipeResult {
  const alreadySwiped = state.swipes.some((s) => s.dogId === targetDogId);
  if (alreadySwiped) {
    return { nextState: state, matchedThread: null, blockedByLimit: false };
  }

  if (action === 'like' && getRemainingDailyLikes(state) <= 0) {
    return { nextState: state, matchedThread: null, blockedByLimit: true };
  }

  const targetDog = state.discoveryDogs.find((d) => d.id === targetDogId);
  if (!targetDog) {
    return { nextState: state, matchedThread: null, blockedByLimit: false };
  }

  let createdMatch: MatchThread | null = null;
  let nextMatches = state.matches;
  let nextNotifications = state.notifications;

  if (action === 'like' && targetDog.hasLikedUserDog) {
    const matchId = `match_${state.activeDogId}_${targetDog.id}`;
    const existingMatch = state.matches.find((m) => m.matchedDogId === targetDog.id);
    if (!existingMatch) {
      createdMatch = {
        id: matchId,
        userDogId: state.activeDogId,
        matchedDogId: targetDog.id,
        matchedAt: nowISO,
        messages: [],
        unreadCount: 1,
      };
      nextMatches = [createdMatch, ...state.matches];
      nextNotifications = [
        {
          id: `notif_${Date.now()}_${targetDog.id}`,
          type: 'match',
          title: `New Match with ${targetDog.name}!`,
          detail: `${targetDog.ownerName} also liked your dog in ${targetDog.city}. Say hello and plan a safe park playdate.`,
          createdAt: nowISO,
          read: false,
          targetView: 'matches',
        },
        ...state.notifications,
      ];
    }
  }

  const nextState: PawfectAppState = {
    ...state,
    dailyLikesUsed: action === 'like' ? state.dailyLikesUsed + 1 : state.dailyLikesUsed,
    swipes: [
      ...state.swipes,
      {
        dogId: targetDogId,
        action,
        timestamp: nowISO,
        createdMatchId: createdMatch?.id,
      },
    ],
    matches: nextMatches,
    notifications: nextNotifications,
  };

  return { nextState, matchedThread: createdMatch, blockedByLimit: false };
}

export function undoLastSwipe(state: PawfectAppState): {
  nextState: PawfectAppState;
  requiresPremium: boolean;
  undoneDogId: string | null;
} {
  if (!isPremiumUser(state.currentUser.subscription)) {
    return { nextState: state, requiresPremium: true, undoneDogId: null };
  }
  if (state.swipes.length === 0) {
    return { nextState: state, requiresPremium: false, undoneDogId: null };
  }

  const lastSwipe = state.swipes[state.swipes.length - 1];
  const nextSwipes = state.swipes.slice(0, -1);
  const nextDailyLikesUsed =
    lastSwipe.action === 'like' ? Math.max(0, state.dailyLikesUsed - 1) : state.dailyLikesUsed;

  const nextMatches = lastSwipe.createdMatchId
    ? state.matches.filter((m) => m.id !== lastSwipe.createdMatchId || m.messages.length > 0)
    : state.matches;

  return {
    nextState: {
      ...state,
      swipes: nextSwipes,
      dailyLikesUsed: nextDailyLikesUsed,
      matches: nextMatches,
    },
    requiresPremium: false,
    undoneDogId: lastSwipe.dogId,
  };
}

export function validateIndianMobile(mobile: string): string | null {
  const digits = mobile.replace(/\D/g, '');
  const normalized = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  if (!/^[6-9]\d{9}$/.test(normalized)) {
    return 'Enter a valid 10-digit Indian mobile number (+91).';
  }
  return null;
}

export function validatePinCode(pinCode: string): string | null {
  if (!/^[1-8]\d{5}$/.test(pinCode.trim())) {
    return 'Enter a valid 6-digit Indian PIN code.';
  }
  return null;
}

export interface DogProfileInput {
  name: string;
  breed: string;
  ageYears: number;
  area: string;
  about: string;
}

export function validateDogProfileInput(input: DogProfileInput): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.name.trim() || input.name.trim().length < 2) {
    errors.name = 'Dog name must be at least 2 characters.';
  }
  if (!input.breed.trim()) {
    errors.breed = 'Please specify the dog breed (e.g., Indie, Golden Retriever).';
  }
  if (Number.isNaN(input.ageYears) || input.ageYears < 0.2 || input.ageYears > 20) {
    errors.ageYears = 'Enter a realistic age between 0.2 and 20 years.';
  }
  if (!input.area.trim() || input.area.trim().length < 2) {
    errors.area = 'Enter your neighbourhood or approximate area (no exact house number).';
  }
  if (!input.about.trim() || input.about.trim().length < 10) {
    errors.about = 'Write a short introduction (at least 10 characters) for other pet parents.';
  }
  return errors;
}

export interface PlaydateInput {
  parkName: string;
  dateISO: string;
  timeIST: string;
  ownerSupervisedConfirmed: boolean;
}

export function validatePlaydateInput(input: PlaydateInput): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.parkName.trim()) {
    errors.parkName = 'Select or enter a dog-friendly public park.';
  }
  if (!input.dateISO.trim()) {
    errors.dateISO = 'Choose a date for the playdate.';
  }
  if (!input.timeIST.trim()) {
    errors.timeIST = 'Choose a time slot (IST).';
  }
  if (!input.ownerSupervisedConfirmed) {
    errors.ownerSupervisedConfirmed =
      'All playdates must be owner-supervised in a public dog-friendly space.';
  }
  return errors;
}

export function updatePlaydateStatusList(
  playdates: PlaydateInvite[],
  playdateId: string,
  nextStatus: PlaydateStatus,
  outcomeConfirmed?: boolean
): PlaydateInvite[] {
  return playdates.map((pd) =>
    pd.id === playdateId
      ? {
          ...pd,
          status: nextStatus,
          outcomeConfirmed:
            typeof outcomeConfirmed === 'boolean' ? outcomeConfirmed : pd.outcomeConfirmed,
        }
      : pd
  );
}
