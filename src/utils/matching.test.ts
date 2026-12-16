import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DogGender,
  DogPersonality,
  DogProfile,
  DogSize,
  IndianCity,
  PawfectAppState,
  PlaydateStatus,
  SubscriptionPlan,
} from '../types/pawfect';
import {
  FREE_DAILY_LIKE_LIMIT,
  computeCompatibilityDetails,
  filterDiscoverableDogs,
  getRemainingDailyLikes,
  processSwipeAction,
  undoLastSwipe,
  updatePlaydateStatusList,
  validateDogProfileInput,
  validateIndianMobile,
  validatePinCode,
  validatePlaydateInput,
} from './matching';

function makeDog(overrides: Partial<DogProfile>): DogProfile {
  return {
    id: 'dog_1',
    ownerId: 'owner_1',
    ownerName: 'Aarav',
    ownerVerified: true,
    name: 'Leo',
    breed: 'Indie',
    ageYears: 2,
    gender: DogGender.Male,
    size: DogSize.Medium,
    city: IndianCity.Bengaluru,
    area: 'Indiranagar',
    distanceKm: 2.5,
    personality: DogPersonality.Friendly,
    interests: ['Walking', 'Fetch'],
    vaccinationOwnerConfirmed: true,
    about: 'Friendly Indie who loves morning park walks.',
    photos: [],
    hasLikedUserDog: false,
    ...overrides,
  };
}

function makeState(overrides?: Partial<PawfectAppState>): PawfectAppState {
  const userDog = makeDog({ id: 'my_dog', ownerId: 'me', name: 'Simba' });
  const candidateMutual = makeDog({
    id: 'cand_1',
    ownerId: 'owner_2',
    name: 'Coco',
    hasLikedUserDog: true,
  });
  const candidateRegular = makeDog({
    id: 'cand_2',
    ownerId: 'owner_3',
    name: 'Milo',
    hasLikedUserDog: false,
  });

  return {
    currentUser: {
      id: 'me',
      name: 'Priya Sharma',
      mobile: '9876543210',
      city: IndianCity.Bengaluru,
      pinCode: '560038',
      ageConfirmed18Plus: true,
      verified: true,
      dpdpConsent: true,
      hideExactAddress: true,
      discoverable: true,
      subscription: SubscriptionPlan.Free,
      joinedAt: '2026-01-10T08:00:00Z',
    },
    activeDogId: 'my_dog',
    userDogs: [userDog],
    discoveryDogs: [candidateMutual, candidateRegular],
    allOwners: [],
    filters: {
      city: IndianCity.Bengaluru,
      maxDistanceKm: 15,
      size: 'All',
      personality: 'All',
      breedQuery: '',
      minAgeYears: 0,
      maxAgeYears: 15,
      vaccinatedOnly: false,
    },
    swipes: [],
    dailyLikesUsed: 0,
    matches: [],
    playdates: [],
    posts: [],
    followedOwnerIds: [],
    blockedOwnerIds: [],
    notifications: [],
    reports: [],
    ...overrides,
  };
}

test('filters discoverable dogs by city, distance, blocked owners, and swipes', () => {
  const dogs = [
    makeDog({ id: 'my_dog', ownerId: 'me' }),
    makeDog({ id: 'd1', ownerId: 'o1', city: IndianCity.Bengaluru, distanceKm: 4 }),
    makeDog({ id: 'd2', ownerId: 'o2', city: IndianCity.Mumbai, distanceKm: 3 }),
    makeDog({ id: 'd3', ownerId: 'o3', city: IndianCity.Bengaluru, distanceKm: 25 }),
    makeDog({ id: 'd4', ownerId: 'blocked_o', city: IndianCity.Bengaluru, distanceKm: 2 }),
  ];

  const result = filterDiscoverableDogs(
    dogs,
    'my_dog',
    new Set(['d1']),
    new Set(['blocked_o']),
    {
      city: IndianCity.Bengaluru,
      maxDistanceKm: 10,
      size: 'All',
      personality: 'All',
      breedQuery: '',
      minAgeYears: 0,
      maxAgeYears: 15,
      vaccinatedOnly: false,
    },
    false
  );

  assert.equal(result.length, 0);

  const resultUnfiltered = filterDiscoverableDogs(
    dogs,
    'my_dog',
    new Set(),
    new Set(['blocked_o']),
    {
      city: IndianCity.Bengaluru,
      maxDistanceKm: 10,
      size: 'All',
      personality: 'All',
      breedQuery: '',
      minAgeYears: 0,
      maxAgeYears: 15,
      vaccinatedOnly: false,
    },
    false
  );

  assert.deepEqual(
    resultUnfiltered.map((d) => d.id),
    ['d1']
  );
});

test('swipe right creates mutual match when target dog liked user dog and enforces free daily limit', () => {
  const state = makeState();
  const res1 = processSwipeAction(state, 'cand_1', 'like', '2026-12-16T10:00:00Z');
  assert.equal(res1.blockedByLimit, false);
  assert.ok(res1.matchedThread);
  assert.equal(res1.nextState.matches.length, 1);
  assert.equal(res1.nextState.dailyLikesUsed, 1);
  assert.equal(getRemainingDailyLikes(res1.nextState), FREE_DAILY_LIKE_LIMIT - 1);

  const exhaustedState = makeState({ dailyLikesUsed: FREE_DAILY_LIKE_LIMIT });
  const res2 = processSwipeAction(exhaustedState, 'cand_2', 'like');
  assert.equal(res2.blockedByLimit, true);
  assert.equal(res2.nextState.swipes.length, 0);
});

test('undoLastSwipe is gated to Premium and restores like count and unmessaged match', () => {
  const freeSwiped = processSwipeAction(makeState(), 'cand_1', 'like').nextState;
  const freeUndo = undoLastSwipe(freeSwiped);
  assert.equal(freeUndo.requiresPremium, true);
  assert.equal(freeUndo.nextState.swipes.length, 1);

  const premiumSwiped: PawfectAppState = {
    ...freeSwiped,
    currentUser: { ...freeSwiped.currentUser, subscription: SubscriptionPlan.Monthly },
  };
  const premiumUndo = undoLastSwipe(premiumSwiped);
  assert.equal(premiumUndo.requiresPremium, false);
  assert.equal(premiumUndo.undoneDogId, 'cand_1');
  assert.equal(premiumUndo.nextState.swipes.length, 0);
  assert.equal(premiumUndo.nextState.dailyLikesUsed, 0);
  assert.equal(premiumUndo.nextState.matches.length, 0);
});

test('computes transparent compatibility highlights from real shared attributes', () => {
  const myDog = makeDog({ interests: ['Walking', 'Swimming'], size: DogSize.Medium });
  const candidate = makeDog({
    id: 'c1',
    interests: ['Walking', 'Fetch'],
    size: DogSize.Medium,
    vaccinationOwnerConfirmed: true,
  });
  const details = computeCompatibilityDetails(myDog, candidate);
  assert.deepEqual(details.sharedInterests, ['Walking']);
  assert.ok(details.highlights.some((h) => h.includes('Walking')));
  assert.ok(details.highlights.some((h) => h.includes('Owner-confirmed vaccinated')));
});

test('validates Indian mobile numbers, PIN codes, dog profile inputs, and playdate supervision', () => {
  assert.equal(validateIndianMobile('9876543210'), null);
  assert.equal(validateIndianMobile('+91 98765 43210'), null);
  assert.ok(validateIndianMobile('1234567890'));

  assert.equal(validatePinCode('560038'), null);
  assert.ok(validatePinCode('999999'));

  const dogErrors = validateDogProfileInput({
    name: '',
    breed: '',
    ageYears: 0,
    area: '',
    about: 'hi',
  });
  assert.ok(dogErrors.name && dogErrors.breed && dogErrors.ageYears && dogErrors.area && dogErrors.about);

  const playdateErrors = validatePlaydateInput({
    parkName: 'Cubbon Park',
    dateISO: '2026-12-20',
    timeIST: '07:30',
    ownerSupervisedConfirmed: false,
  });
  assert.ok(playdateErrors.ownerSupervisedConfirmed);
});

test('updates playdate status and outcome confirmation cleanly', () => {
  const list = updatePlaydateStatusList(
    [
      {
        id: 'pd_1',
        matchId: 'm_1',
        requesterOwnerId: 'me',
        targetDogId: 'cand_1',
        userDogId: 'my_dog',
        parkName: 'Cubbon Park Dog Park',
        city: IndianCity.Bengaluru,
        dateISO: '2026-12-20',
        timeIST: '08:00',
        notes: 'Morning walk',
        ownerSupervisedConfirmed: true,
        status: PlaydateStatus.Confirmed,
      },
    ],
    'pd_1',
    PlaydateStatus.Completed,
    true
  );

  assert.equal(list[0].status, PlaydateStatus.Completed);
  assert.equal(list[0].outcomeConfirmed, true);
});
