import React, { useEffect, useState } from 'react';
import {
  CalendarPlus,
  Flag,
  Image as ImageIcon,
  Send,
  ShieldAlert,
  UserX,
} from 'lucide-react';
import {
  DogProfile,
  IndianCity,
  MatchThread,
  PlaydateInvite,
} from '../types/pawfect';
import { CITY_DOG_PARKS, validatePlaydateInput } from '../utils/matching';
import { DogAvatar } from './DogAvatar';
import { IMG_COMMUNITY_PLAYDATE, IMG_GOLDEN_MILO } from '../data/seedData';

interface MatchesMessagesViewProps {
  currentUserId: string;
  userDogs: DogProfile[];
  allDogs: DogProfile[];
  matches: MatchThread[];
  selectedMatchId: string | null;
  onSelectMatch: (matchId: string) => void;
  onSendMessage: (matchId: string, text: string, imageUrl?: string) => void;
  onSchedulePlaydate: (payload: Omit<PlaydateInvite, 'id' | 'status'>) => void;
  onBlockOwner: (ownerId: string, ownerName: string) => void;
  onReportTarget: (targetType: 'Profile' | 'Message', targetId: string, targetName: string, city: IndianCity) => void;
}

export const MatchesMessagesView: React.FC<MatchesMessagesViewProps> = ({
  currentUserId,
  userDogs,
  allDogs,
  matches,
  selectedMatchId,
  onSelectMatch,
  onSendMessage,
  onSchedulePlaydate,
  onBlockOwner,
  onReportTarget,
}) => {
  const [draftText, setDraftText] = useState('');
  const [attachPhoto, setAttachPhoto] = useState<string | null>(null);
  const [showInviteForm, setShowInviteForm] = useState(false);

  const activeMatch =
    matches.find((m) => m.id === selectedMatchId) ?? matches[0] ?? null;

  const matchedDog = activeMatch
    ? allDogs.find((d) => d.id === activeMatch.matchedDogId)
    : undefined;
  const myDog = activeMatch
    ? userDogs.find((d) => d.id === activeMatch.userDogId) ?? userDogs[0]
    : userDogs[0];

  const defaultPark = matchedDog
    ? CITY_DOG_PARKS[matchedDog.city]?.[0] ?? 'Public Dog-Friendly Park'
    : 'Cubbon Park Dog Park (Sunday Zone)';

  const [parkName, setParkName] = useState(defaultPark);
  const [dateISO, setDateISO] = useState('2026-12-21');
  const [timeIST, setTimeIST] = useState('07:30');
  const [notes, setNotes] = useState('');
  const [supervised, setSupervised] = useState(true);
  const [inviteErrors, setInviteErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (matchedDog) {
      setParkName(CITY_DOG_PARKS[matchedDog.city]?.[0] ?? '');
    }
    setInviteErrors({});
  }, [matchedDog?.id]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMatch) return;
    const trimmed = draftText.trim();
    if (!trimmed && !attachPhoto) return;
    onSendMessage(activeMatch.id, trimmed || 'Shared a dog photo', attachPhoto ?? undefined);
    setDraftText('');
    setAttachPhoto(null);
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMatch || !matchedDog || !myDog) return;
    const errs = validatePlaydateInput({
      parkName,
      dateISO,
      timeIST,
      ownerSupervisedConfirmed: supervised,
    });
    if (Object.keys(errs).length > 0) {
      setInviteErrors(errs);
      return;
    }

    onSchedulePlaydate({
      matchId: activeMatch.id,
      requesterOwnerId: currentUserId,
      targetDogId: matchedDog.id,
      userDogId: myDog.id,
      parkName: parkName.trim(),
      city: matchedDog.city,
      dateISO,
      timeIST,
      notes: notes.trim(),
      ownerSupervisedConfirmed: supervised,
    });

    onSendMessage(
      activeMatch.id,
      `Playdate invitation sent: ${parkName.trim()} on ${dateISO} at ${timeIST} IST.`
    );
    setShowInviteForm(false);
    setNotes('');
    setInviteErrors({});
  };

  if (matches.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <h1 className="text-xl font-bold text-slate-900">No Mutual Matches Yet</h1>
          <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto">
            Head to Discover and swipe right on friendly dogs nearby. When both pet parents like each other&apos;s dogs, your chat thread appears here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="mb-5">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Matches &amp; Messages</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Private conversations between verified pet parents · {matches.length} mutual{' '}
          {matches.length === 1 ? 'match' : 'matches'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Match List */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-100">
            <h2 className="text-xs font-semibold text-slate-600">Mutual Matches</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {matches.map((match) => {
              const dog = allDogs.find((d) => d.id === match.matchedDogId);
              if (!dog) return null;
              const lastMsg = match.messages[match.messages.length - 1];
              const isSelected = activeMatch?.id === match.id;
              return (
                <button
                  key={match.id}
                  type="button"
                  onClick={() => onSelectMatch(match.id)}
                  className={`w-full text-left px-4 py-3.5 flex items-center gap-3 transition-colors min-h-[64px] ${
                    isSelected ? 'bg-teal-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-slate-200">
                    <DogAvatar dog={dog} showFallbackLabel={false} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {dog.name} &amp; {dog.ownerName}
                      </p>
                      {match.unreadCount > 0 && (
                        <span className="text-xs font-semibold text-teal-800 tabular-nums shrink-0">
                          {match.unreadCount} new
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {lastMsg
                        ? lastMsg.text
                        : `${dog.breed} · ${dog.area}, ${dog.city}`}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Conversation Pane */}
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl flex flex-col min-h-[520px]">
          {activeMatch && matchedDog ? (
            <>
              {/* Chat Header */}
              <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl overflow-hidden border border-slate-200 shrink-0">
                    <DogAvatar dog={matchedDog} showFallbackLabel={false} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-slate-900 truncate">
                      {matchedDog.name} ({matchedDog.breed})
                    </h2>
                    <p className="text-xs text-slate-500 truncate">
                      Pet parent: {matchedDog.ownerName} · {matchedDog.area}, {matchedDog.city}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowInviteForm((prev) => !prev)}
                    className="min-h-[40px] px-3.5 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <CalendarPlus className="w-4 h-4" />
                    <span>Suggest Playdate</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onReportTarget('Message', matchedDog.id, `${matchedDog.name} (${matchedDog.ownerName})`, matchedDog.city)
                    }
                    aria-label={`Report ${matchedDog.ownerName}`}
                    title="Report user"
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:text-rose-700 hover:border-rose-200 transition-colors"
                  >
                    <Flag className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onBlockOwner(matchedDog.ownerId, matchedDog.ownerName)}
                    aria-label={`Block ${matchedDog.ownerName}`}
                    title="Block user"
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:text-rose-700 hover:border-rose-200 transition-colors"
                  >
                    <UserX className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Safety Notice */}
              <div className="px-5 py-2 bg-slate-50 border-b border-slate-100 flex items-center gap-2 text-xs text-slate-600">
                <ShieldAlert className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                <span>
                  Meet in public dog-friendly parks only. No exact home addresses, unattended handovers, or breeding/sale offers.
                </span>
              </div>

              {/* Inline Playdate Scheduler */}
              {showInviteForm && (
                <form
                  onSubmit={handleInviteSubmit}
                  className="p-4 bg-teal-50/50 border-b border-teal-100 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-900">
                      Propose Owner-Supervised Playdate ({matchedDog.city})
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowInviteForm(false)}
                      className="text-xs text-slate-500 hover:text-slate-800"
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-1">
                      <label htmlFor="chat-park" className="block text-xs font-medium text-slate-700 mb-1">
                        Public Dog Park
                      </label>
                      <select
                        id="chat-park"
                        value={parkName}
                        onChange={(e) => setParkName(e.target.value)}
                        className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                      >
                        {(CITY_DOG_PARKS[matchedDog.city] ?? []).map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                      {inviteErrors.parkName && (
                        <p className="text-xs text-rose-700 mt-1">{inviteErrors.parkName}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="chat-date" className="block text-xs font-medium text-slate-700 mb-1">
                        Date
                      </label>
                      <input
                        id="chat-date"
                        type="date"
                        value={dateISO}
                        onChange={(e) => setDateISO(e.target.value)}
                        className="w-full px-2.5 py-2 text-xs font-mono border border-slate-200 rounded-lg bg-white"
                      />
                    </div>
                    <div>
                      <label htmlFor="chat-time" className="block text-xs font-medium text-slate-700 mb-1">
                        Time (IST)
                      </label>
                      <input
                        id="chat-time"
                        type="time"
                        value={timeIST}
                        onChange={(e) => setTimeIST(e.target.value)}
                        className="w-full px-2.5 py-2 text-xs font-mono border border-slate-200 rounded-lg bg-white"
                      />
                    </div>
                  </div>
                  <div>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Optional note (e.g. bringing water bowl, 20 min leash intro first)"
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={supervised}
                        onChange={(e) => setSupervised(e.target.checked)}
                        className="rounded border-slate-300 text-teal-700"
                      />
                      <span>I confirm this meetup will be owner-supervised</span>
                    </label>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
                    >
                      Send Playdate Invite
                    </button>
                  </div>
                  {inviteErrors.ownerSupervisedConfirmed && (
                    <p className="text-xs text-rose-700">{inviteErrors.ownerSupervisedConfirmed}</p>
                  )}
                </form>
              )}

              {/* Message History */}
              <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[380px]">
                {activeMatch.messages.length === 0 ? (
                  <div className="text-center py-10">
                    <p className="text-sm font-semibold text-slate-800">
                      You matched with {matchedDog.name}!
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Say hello to {matchedDog.ownerName} or suggest a morning walk at a local park.
                    </p>
                  </div>
                ) : (
                  activeMatch.messages.map((msg) => {
                    const isMe = msg.senderOwnerId === currentUserId;
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                            isMe
                              ? 'bg-teal-700 text-white'
                              : 'bg-slate-100 text-slate-900'
                          }`}
                        >
                          {msg.imageUrl && (
                            <img
                              src={msg.imageUrl}
                              alt="Shared dog moment"
                              referrerPolicy="no-referrer"
                              className="rounded-xl mb-2 max-h-48 w-full object-cover"
                            />
                          )}
                          <p className="leading-relaxed">{msg.text}</p>
                        </div>
                        <span className="text-[11px] font-mono tabular-nums text-slate-400 mt-1 px-1">
                          {new Date(msg.sentAt).toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}{' '}
                          IST
                        </span>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Message Input */}
              <form
                onSubmit={handleSend}
                className="p-4 border-t border-slate-200 space-y-2"
              >
                {attachPhoto && (
                  <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700">
                    <span>Attached dog photo preview ready to send</span>
                    <button
                      type="button"
                      onClick={() => setAttachPhoto(null)}
                      className="text-rose-700 font-medium"
                    >
                      Remove
                    </button>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setAttachPhoto((prev) =>
                        prev ? null : IMG_GOLDEN_MILO === matchedDog.photos[0] ? IMG_COMMUNITY_PLAYDATE : IMG_GOLDEN_MILO
                      )
                    }
                    aria-label="Attach dog photo"
                    title="Attach dog photo"
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors shrink-0"
                  >
                    <ImageIcon className="w-5 h-5" />
                  </button>
                  <label htmlFor="chat-message-input" className="sr-only">
                    Message {matchedDog.ownerName}
                  </label>
                  <input
                    id="chat-message-input"
                    type="text"
                    value={draftText}
                    onChange={(e) => setDraftText(e.target.value)}
                    placeholder={`Message ${matchedDog.ownerName} about ${matchedDog.name}...`}
                    className="flex-1 px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    className="min-h-[44px] px-4 py-2.5 text-sm font-semibold text-white bg-teal-700 rounded-xl hover:bg-teal-800 transition-colors flex items-center gap-1.5 shrink-0"
                  >
                    <Send className="w-4 h-4" />
                    <span className="hidden sm:inline">Send</span>
                  </button>
                </div>
              </form>
            </>
          ) : null}
        </section>
      </div>
    </div>
  );
};
