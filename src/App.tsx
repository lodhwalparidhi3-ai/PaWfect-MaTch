import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Compass,
  Heart,
  MessageCircle,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import {
  AppView,
  DogProfile,
  IndianCity,
  MatchThread,
  OwnerAccount,
  PawfectAppState,
  PlaydateInvite,
  PlaydateStatus,
  ReportStatus,
  SubscriptionPlan,
} from './types/pawfect';
import { createInitialSeedState } from './data/seedData';
import {
  FREE_DAILY_LIKE_LIMIT,
  PREMIUM_DAILY_LIKE_LIMIT,
  filterDiscoverableDogs,
  getRemainingDailyLikes,
  isPremiumUser,
  processSwipeAction,
  undoLastSwipe,
  updatePlaydateStatusList,
} from './utils/matching';
import { LandingHero } from './components/LandingHero';
import { AuthModal } from './components/AuthModal';
import { DiscoverView } from './components/DiscoverView';
import { MatchesMessagesView } from './components/MatchesMessagesView';
import { PlaydatesView } from './components/PlaydatesView';
import { CommunityView } from './components/CommunityView';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { DogAvatar } from './components/DogAvatar';

const STORAGE_KEY = 'pawfect_match_india_state_v1';

function loadInitialState(): PawfectAppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PawfectAppState;
      if (parsed && parsed.currentUser && Array.isArray(parsed.userDogs)) {
        return parsed;
      }
    }
  } catch {
    // Fall back to fresh deterministic seed data
  }
  return createInitialSeedState();
}

export default function App() {
  const [appState, setAppState] = useState<PawfectAppState>(() => loadInitialState());
  const [currentView, setCurrentView] = useState<AppView>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1' ? 'discover' : 'landing';
  });

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('signup');
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [celebrationMatch, setCelebrationMatch] = useState<{
    match: MatchThread;
    dog: DogProfile;
  } | null>(null);
  const [limitNotice, setLimitNotice] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch {
      // Ignore storage quota issues in restricted browsers
    }
  }, [appState]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const activeDog = useMemo(
    () =>
      appState.userDogs.find((d) => d.id === appState.activeDogId) ??
      appState.userDogs[0],
    [appState.userDogs, appState.activeDogId]
  );

  const isPremium = isPremiumUser(appState.currentUser.subscription);
  const remainingLikes = getRemainingDailyLikes(appState);
  const dailyLimit = isPremium ? PREMIUM_DAILY_LIKE_LIMIT : FREE_DAILY_LIKE_LIMIT;

  const discoverCandidates = useMemo(() => {
    const swipedSet = new Set(appState.swipes.map((s) => s.dogId));
    const blockedSet = new Set(appState.blockedOwnerIds);
    return filterDiscoverableDogs(
      appState.discoveryDogs,
      appState.activeDogId,
      swipedSet,
      blockedSet,
      appState.filters,
      isPremium
    );
  }, [
    appState.discoveryDogs,
    appState.activeDogId,
    appState.swipes,
    appState.blockedOwnerIds,
    appState.filters,
    isPremium,
  ]);

  const allDogsCombined = useMemo(
    () => [...appState.userDogs, ...appState.discoveryDogs],
    [appState.userDogs, appState.discoveryDogs]
  );

  const handleSwipe = (dogId: string, action: 'like' | 'pass') => {
    const result = processSwipeAction(appState, dogId, action);
    if (result.blockedByLimit) {
      setLimitNotice(true);
      return;
    }
    setAppState(result.nextState);
    if (result.matchedThread) {
      const matchedDog = appState.discoveryDogs.find(
        (d) => d.id === result.matchedThread!.matchedDogId
      );
      if (matchedDog) {
        setCelebrationMatch({ match: result.matchedThread, dog: matchedDog });
      }
    }
  };

  const handleUndo = () => {
    const res = undoLastSwipe(appState);
    if (res.requiresPremium) {
      setLimitNotice(true);
      return;
    }
    if (res.undoneDogId) {
      setAppState(res.nextState);
      setToastMessage('Restored previous dog card.');
    }
  };

  const handleSendMessage = (matchId: string, text: string, imageUrl?: string) => {
    const now = new Date().toISOString();
    setAppState((prev) => ({
      ...prev,
      matches: prev.matches.map((m) =>
        m.id === matchId
          ? {
              ...m,
              unreadCount: 0,
              messages: [
                ...m.messages,
                {
                  id: `msg_${Date.now()}`,
                  senderOwnerId: prev.currentUser.id,
                  text,
                  imageUrl,
                  sentAt: now,
                },
              ],
            }
          : m
      ),
    }));
  };

  const handleSchedulePlaydate = (payload: Omit<PlaydateInvite, 'id' | 'status'>) => {
    const newInvite: PlaydateInvite = {
      ...payload,
      id: `pd_${Date.now()}`,
      status: PlaydateStatus.Pending,
    };
    setAppState((prev) => ({
      ...prev,
      playdates: [newInvite, ...prev.playdates],
      notifications: [
        {
          id: `notif_${Date.now()}`,
          type: 'playdate',
          title: 'Playdate Invitation Sent',
          detail: `${payload.parkName} on ${payload.dateISO} at ${payload.timeIST} IST.`,
          createdAt: new Date().toISOString(),
          read: false,
          targetView: 'playdates',
        },
        ...prev.notifications,
      ],
    }));
    setToastMessage(`Playdate invite sent for ${payload.parkName}.`);
  };

  const handleReportTarget = (
    targetType: 'Profile' | 'Message' | 'Post',
    targetId: string,
    targetName: string,
    city: IndianCity
  ) => {
    setAppState((prev) => ({
      ...prev,
      reports: [
        {
          id: `rep_${Date.now()}`,
          targetType,
          targetId,
          targetName,
          reason: 'Flagged by pet parent for safety & moderation review.',
          reportedBy: prev.currentUser.name,
          city,
          createdAt: new Date().toISOString(),
          status: ReportStatus.Open,
        },
        ...prev.reports,
      ],
    }));
    setToastMessage(`Reported ${targetName} to the moderation queue.`);
  };

  const handleBlockOwner = (ownerId: string, ownerName: string) => {
    setAppState((prev) => ({
      ...prev,
      blockedOwnerIds: [...prev.blockedOwnerIds, ownerId],
      matches: prev.matches.filter((m) => {
        const d = prev.discoveryDogs.find((x) => x.id === m.matchedDogId);
        return d?.ownerId !== ownerId;
      }),
    }));
    setSelectedMatchId(null);
    setToastMessage(`Blocked ${ownerName}. They will no longer appear.`);
  };

  const handleSaveDog = (dog: DogProfile, isNew: boolean) => {
    setAppState((prev) => ({
      ...prev,
      userDogs: isNew
        ? [dog, ...prev.userDogs]
        : prev.userDogs.map((d) => (d.id === dog.id ? dog : d)),
      activeDogId: dog.id,
    }));
    setToastMessage(isNew ? `${dog.name}'s profile added!` : `Updated ${dog.name}'s profile.`);
  };

  const handleAuthenticated = (payload: {
    name: string;
    mobile: string;
    email?: string;
    city: IndianCity;
    pinCode: string;
  }) => {
    setAppState((prev) => ({
      ...prev,
      currentUser: {
        ...prev.currentUser,
        name: payload.name,
        mobile: payload.mobile,
        email: payload.email ?? prev.currentUser.email,
        city: payload.city,
        pinCode: payload.pinCode,
        verified: true,
      },
      filters: {
        ...prev.filters,
        city: payload.city,
      },
    }));
    setAuthModalOpen(false);
    setCurrentView('discover');
    setToastMessage(`Welcome, ${payload.name}! Showing dogs in ${payload.city}.`);
  };

  const totalUnreadMessages = appState.matches.reduce((sum, m) => sum + m.unreadCount, 0);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 pb-20 md:pb-0">
      {/* Desktop 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setCurrentView('landing')}
            className="text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-display hover:text-teal-800 transition-colors"
          >
            Pawfect Match
          </button>

          {/* Zone 2: 5 concise single-line nav links (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            {(
              [
                { id: 'discover', label: 'Discover' },
                {
                  id: 'matches',
                  label:
                    totalUnreadMessages > 0
                      ? `Matches (${appState.matches.length})`
                      : 'Matches',
                },
                { id: 'playdates', label: 'Playdates' },
                { id: 'community', label: 'Community' },
                { id: 'admin', label: 'Admin' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCurrentView(item.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  currentView === item.id
                    ? 'border-teal-700 text-teal-800 font-semibold'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            {currentView === 'landing' ? (
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup');
                  setAuthModalOpen(true);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
              >
                Sign In / Join
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCurrentView('profile')}
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                My Profile
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {currentView === 'landing' && (
          <LandingHero
            selectedCity={
              appState.filters.city === 'All'
                ? appState.currentUser.city
                : appState.filters.city
            }
            onSelectCity={(city) =>
              setAppState((prev) => ({
                ...prev,
                currentUser: { ...prev.currentUser, city },
                filters: { ...prev.filters, city },
              }))
            }
            onExploreDiscover={() => setCurrentView('discover')}
            onOpenAuth={(mode) => {
              setAuthMode(mode);
              setAuthModalOpen(true);
            }}
          />
        )}

        {currentView === 'discover' && (
          <DiscoverView
            activeDog={activeDog}
            userDogs={appState.userDogs}
            onSwitchActiveDog={(dogId) =>
              setAppState((prev) => ({ ...prev, activeDogId: dogId }))
            }
            candidates={discoverCandidates}
            filters={appState.filters}
            onUpdateFilters={(filters) =>
              setAppState((prev) => ({ ...prev, filters }))
            }
            onSwipe={handleSwipe}
            onUndo={handleUndo}
            canUndo={appState.swipes.length > 0}
            isPremium={isPremium}
            remainingDailyLikes={remainingLikes}
            dailyLimit={dailyLimit}
            onOpenUpgrade={() => setCurrentView('profile')}
            onReportDog={(dog) =>
              handleReportTarget('Profile', dog.id, `${dog.name} (${dog.ownerName})`, dog.city)
            }
          />
        )}

        {currentView === 'matches' && (
          <MatchesMessagesView
            currentUserId={appState.currentUser.id}
            userDogs={appState.userDogs}
            allDogs={allDogsCombined}
            matches={appState.matches}
            selectedMatchId={selectedMatchId}
            onSelectMatch={(matchId) => {
              setSelectedMatchId(matchId);
              setAppState((prev) => ({
                ...prev,
                matches: prev.matches.map((m) =>
                  m.id === matchId ? { ...m, unreadCount: 0 } : m
                ),
              }));
            }}
            onSendMessage={handleSendMessage}
            onSchedulePlaydate={handleSchedulePlaydate}
            onBlockOwner={handleBlockOwner}
            onReportTarget={handleReportTarget}
          />
        )}

        {currentView === 'playdates' && (
          <PlaydatesView
            currentUserId={appState.currentUser.id}
            userDogs={appState.userDogs}
            allDogs={allDogsCombined}
            matches={appState.matches}
            playdates={appState.playdates}
            onCreatePlaydate={handleSchedulePlaydate}
            onUpdatePlaydateStatus={(playdateId, status, outcomeConfirmed) =>
              setAppState((prev) => ({
                ...prev,
                playdates: updatePlaydateStatusList(
                  prev.playdates,
                  playdateId,
                  status,
                  outcomeConfirmed
                ),
              }))
            }
            onReschedulePlaydate={(playdateId, dateISO, timeIST) => {
              setAppState((prev) => ({
                ...prev,
                playdates: prev.playdates.map((pd) =>
                  pd.id === playdateId
                    ? { ...pd, dateISO, timeIST, status: PlaydateStatus.Pending }
                    : pd
                ),
              }));
              setToastMessage(`Rescheduled playdate to ${dateISO} at ${timeIST} IST.`);
            }}
          />
        )}

        {currentView === 'community' && (
          <CommunityView
            currentUserId={appState.currentUser.id}
            currentUserName={appState.currentUser.name}
            currentUserCity={appState.currentUser.city}
            activeDog={activeDog}
            posts={appState.posts}
            followedOwnerIds={appState.followedOwnerIds}
            onCreatePost={({ caption, topic, imageUrl }) => {
              setAppState((prev) => ({
                ...prev,
                posts: [
                  {
                    id: `post_${Date.now()}`,
                    authorOwnerId: prev.currentUser.id,
                    authorName: prev.currentUser.name,
                    dogName: activeDog?.name ?? 'Bruno',
                    city: prev.currentUser.city,
                    caption,
                    imageUrl,
                    topic,
                    likesCount: 0,
                    likedByUser: false,
                    comments: [],
                    createdAt: new Date().toISOString(),
                  },
                  ...prev.posts,
                ],
              }));
              setToastMessage('Moment published to Community feed.');
            }}
            onToggleLikePost={(postId) =>
              setAppState((prev) => ({
                ...prev,
                posts: prev.posts.map((p) =>
                  p.id === postId
                    ? {
                        ...p,
                        likedByUser: !p.likedByUser,
                        likesCount: p.likedByUser ? p.likesCount - 1 : p.likesCount + 1,
                      }
                    : p
                ),
              }))
            }
            onAddComment={(postId, text) =>
              setAppState((prev) => ({
                ...prev,
                posts: prev.posts.map((p) =>
                  p.id === postId
                    ? {
                        ...p,
                        comments: [
                          ...p.comments,
                          {
                            id: `c_${Date.now()}`,
                            authorName: prev.currentUser.name,
                            authorCity: prev.currentUser.city,
                            text,
                            createdAt: new Date().toISOString(),
                          },
                        ],
                      }
                    : p
                ),
              }))
            }
            onToggleFollow={(ownerId) =>
              setAppState((prev) => {
                const exists = prev.followedOwnerIds.includes(ownerId);
                return {
                  ...prev,
                  followedOwnerIds: exists
                    ? prev.followedOwnerIds.filter((id) => id !== ownerId)
                    : [...prev.followedOwnerIds, ownerId],
                };
              })
            }
          />
        )}

        {currentView === 'profile' && (
          <ProfileSettingsView
            currentUser={appState.currentUser}
            userDogs={appState.userDogs}
            activeDogId={appState.activeDogId}
            notifications={appState.notifications}
            onSwitchActiveDog={(dogId) =>
              setAppState((prev) => ({ ...prev, activeDogId: dogId }))
            }
            onSaveDog={handleSaveDog}
            onUpdateOwnerPrivacy={(patch: Partial<OwnerAccount>) =>
              setAppState((prev) => ({
                ...prev,
                currentUser: { ...prev.currentUser, ...patch },
              }))
            }
            onSelectSubscription={(plan) =>
              setAppState((prev) => ({
                ...prev,
                currentUser: { ...prev.currentUser, subscription: plan },
              }))
            }
            onMarkNotificationsRead={() =>
              setAppState((prev) => ({
                ...prev,
                notifications: prev.notifications.map((n) => ({ ...n, read: true })),
              }))
            }
            onNavigateView={(view) => setCurrentView(view)}
            onLogoutToLanding={() => setCurrentView('landing')}
          />
        )}

        {currentView === 'admin' && (
          <AdminDashboardView
            owners={appState.allOwners}
            dogs={allDogsCombined}
            matchesCount={appState.matches.length}
            playdates={appState.playdates}
            reports={appState.reports}
            onToggleVerifyOwner={(ownerId) =>
              setAppState((prev) => ({
                ...prev,
                allOwners: prev.allOwners.map((o) =>
                  o.id === ownerId ? { ...o, verified: !o.verified } : o
                ),
                currentUser:
                  prev.currentUser.id === ownerId
                    ? { ...prev.currentUser, verified: !prev.currentUser.verified }
                    : prev.currentUser,
              }))
            }
            onResolveReport={(reportId, status) =>
              setAppState((prev) => ({
                ...prev,
                reports: prev.reports.map((r) =>
                  r.id === reportId ? { ...r, status } : r
                ),
              }))
            }
          />
        )}
      </main>

      {/* Quiet Desktop Footer */}
      <footer className="hidden md:block border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            Pawfect Match – India · Friendship, companionship &amp; supervised park playdates only (no breeding or pet sales)
          </p>
          <p>DPDP Act 2023 aligned · IST timezone</p>
        </div>
      </footer>

      {/* Mobile Fixed Thumb-Zone Navigation Bar (<= 60px, fits <15% sticky cap) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-5 items-center"
      >
        {(
          [
            { id: 'discover', label: 'Discover', icon: Compass },
            { id: 'matches', label: 'Matches', icon: MessageCircle },
            { id: 'playdates', label: 'Playdates', icon: Calendar },
            { id: 'community', label: 'Community', icon: Users },
            { id: 'profile', label: 'Profile', icon: User },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = currentView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCurrentView(tab.id)}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
                active ? 'text-teal-800' : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        initialMode={authMode}
        defaultCity={appState.currentUser.city}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
      />

      {/* Mutual Match Celebration Dialog */}
      {celebrationMatch && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="match-dialog-title"
        >
          <div className="w-full max-w-sm bg-white border border-slate-200 rounded-3xl p-6 text-center space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <Heart className="w-6 h-6 fill-current" />
            </div>
            <div>
              <h2 id="match-dialog-title" className="text-xl font-extrabold text-slate-900">
                It&apos;s a Pawfect Match!
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                {activeDog?.name} and {celebrationMatch.dog.name} liked each other in{' '}
                {celebrationMatch.dog.city}.
              </p>
            </div>

            <div className="flex items-center justify-center gap-4 py-2">
              <div className="w-20 h-20 rounded-2xl overflow-hidden border border-slate-200">
                {activeDog && <DogAvatar dog={activeDog} showFallbackLabel={false} />}
              </div>
              <div className="w-20 h-20 rounded-2xl overflow-hidden border border-slate-200">
                <DogAvatar dog={celebrationMatch.dog} showFallbackLabel={false} />
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setSelectedMatchId(celebrationMatch.match.id);
                  setCelebrationMatch(null);
                  setCurrentView('matches');
                }}
                className="w-full py-3 px-4 text-sm font-semibold text-white bg-teal-700 rounded-xl hover:bg-teal-800 transition-colors"
              >
                Message {celebrationMatch.dog.ownerName}
              </button>
              <button
                type="button"
                onClick={() => setCelebrationMatch(null)}
                className="w-full py-2.5 px-4 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Keep Swiping
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Premium Upgrade / Limit Prompt Modal */}
      {limitNotice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="premium-limit-title"
        >
          <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 text-amber-700">
              <Sparkles className="w-5 h-5" />
              <h2 id="premium-limit-title" className="text-base font-bold text-slate-900">
                Unlock Pawfect Match Premium
              </h2>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Undo Swipe and higher daily likes are part of Pawfect Match Premium, starting at ₹149/month with UPI or Card.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setLimitNotice(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
              >
                Not now
              </button>
              <button
                type="button"
                onClick={() => {
                  setLimitNotice(false);
                  setCurrentView('profile');
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800"
              >
                View ₹149 Plans
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Transient Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-3 rounded-xl shadow-lg max-w-xs"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
