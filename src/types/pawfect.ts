export enum IndianCity {
  Bengaluru = 'Bengaluru',
  DelhiNCR = 'Delhi NCR',
  Mumbai = 'Mumbai',
  Hyderabad = 'Hyderabad',
  Pune = 'Pune',
  Chennai = 'Chennai',
  Kolkata = 'Kolkata',
  Jaipur = 'Jaipur',
  Chandigarh = 'Chandigarh',
}

export enum DogSize {
  Small = 'Small',
  Medium = 'Medium',
  Large = 'Large',
}

export enum DogGender {
  Male = 'Male',
  Female = 'Female',
}

export enum DogPersonality {
  Friendly = 'Friendly',
  Playful = 'Playful',
  Calm = 'Calm',
  Energetic = 'Energetic',
  Gentle = 'Gentle',
  Curious = 'Curious',
}

export enum PlaydateStatus {
  Pending = 'Pending',
  Confirmed = 'Confirmed',
  Declined = 'Declined',
  Cancelled = 'Cancelled',
  Completed = 'Completed',
}

export enum SubscriptionPlan {
  Free = 'Free',
  Monthly = 'Monthly',
  Quarterly = 'Quarterly',
  Yearly = 'Yearly',
}

export enum ReportStatus {
  Open = 'Open',
  Reviewed = 'Reviewed',
  Removed = 'Removed',
  Dismissed = 'Dismissed',
}

export type AppView =
  | 'landing'
  | 'discover'
  | 'matches'
  | 'playdates'
  | 'community'
  | 'profile'
  | 'admin';

export interface OwnerAccount {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  city: IndianCity;
  pinCode: string;
  ageConfirmed18Plus: boolean;
  verified: boolean;
  dpdpConsent: boolean;
  hideExactAddress: boolean;
  discoverable: boolean;
  subscription: SubscriptionPlan;
  joinedAt: string;
}

export interface DogProfile {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerVerified: boolean;
  name: string;
  breed: string;
  ageYears: number;
  gender: DogGender;
  size: DogSize;
  city: IndianCity;
  area: string;
  distanceKm: number;
  personality: DogPersonality;
  interests: string[];
  vaccinationOwnerConfirmed: boolean;
  about: string;
  photos: string[];
  illustrationKey?: 'indie' | 'golden' | 'beagle' | 'lab' | 'cocker' | 'pug' | 'shihtzu' | 'husky';
  hasLikedUserDog?: boolean;
}

export interface DiscoveryFilters {
  city: IndianCity | 'All';
  maxDistanceKm: number;
  size: DogSize | 'All';
  personality: DogPersonality | 'All';
  breedQuery: string;
  minAgeYears: number;
  maxAgeYears: number;
  vaccinatedOnly: boolean;
}

export interface SwipeRecord {
  dogId: string;
  action: 'like' | 'pass';
  timestamp: string;
  createdMatchId?: string;
}

export interface ChatMessage {
  id: string;
  senderOwnerId: string;
  text: string;
  imageUrl?: string;
  playdateId?: string;
  sentAt: string;
}

export interface MatchThread {
  id: string;
  userDogId: string;
  matchedDogId: string;
  matchedAt: string;
  messages: ChatMessage[];
  unreadCount: number;
}

export interface PlaydateInvite {
  id: string;
  matchId: string;
  requesterOwnerId: string;
  targetDogId: string;
  userDogId: string;
  parkName: string;
  city: IndianCity;
  dateISO: string;
  timeIST: string;
  notes: string;
  ownerSupervisedConfirmed: boolean;
  status: PlaydateStatus;
  outcomeConfirmed?: boolean;
}

export interface PostComment {
  id: string;
  authorName: string;
  authorCity: IndianCity;
  text: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  authorOwnerId: string;
  authorName: string;
  dogName: string;
  city: IndianCity;
  caption: string;
  imageUrl?: string;
  illustrationKey?: DogProfile['illustrationKey'];
  topic: 'Playdate Moment' | 'Care Tip' | 'Park Meetup' | 'Adoption Story';
  likesCount: number;
  likedByUser: boolean;
  comments: PostComment[];
  createdAt: string;
}

export interface AppNotification {
  id: string;
  type: 'match' | 'like' | 'message' | 'playdate' | 'safety';
  title: string;
  detail: string;
  createdAt: string;
  read: boolean;
  targetView?: AppView;
}

export interface ModerationReport {
  id: string;
  targetType: 'Profile' | 'Message' | 'Post';
  targetId: string;
  targetName: string;
  reason: string;
  reportedBy: string;
  city: IndianCity;
  createdAt: string;
  status: ReportStatus;
}

export interface PawfectAppState {
  currentUser: OwnerAccount;
  activeDogId: string;
  userDogs: DogProfile[];
  discoveryDogs: DogProfile[];
  allOwners: OwnerAccount[];
  filters: DiscoveryFilters;
  swipes: SwipeRecord[];
  dailyLikesUsed: number;
  matches: MatchThread[];
  playdates: PlaydateInvite[];
  posts: CommunityPost[];
  followedOwnerIds: string[];
  blockedOwnerIds: string[];
  notifications: AppNotification[];
  reports: ModerationReport[];
}
