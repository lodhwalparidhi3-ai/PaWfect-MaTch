import React, { useState } from 'react';
import { Calendar, Check, Clock, MapPin, Plus, ShieldCheck, X } from 'lucide-react';
import {
  DogProfile,
  IndianCity,
  MatchThread,
  PlaydateInvite,
  PlaydateStatus,
} from '../types/pawfect';
import { CITY_DOG_PARKS, validatePlaydateInput } from '../utils/matching';
import { DogAvatar } from './DogAvatar';

interface PlaydatesViewProps {
  currentUserId: string;
  userDogs: DogProfile[];
  allDogs: DogProfile[];
  matches: MatchThread[];
  playdates: PlaydateInvite[];
  onCreatePlaydate: (payload: Omit<PlaydateInvite, 'id' | 'status'>) => void;
  onUpdatePlaydateStatus: (
    playdateId: string,
    status: PlaydateStatus,
    outcomeConfirmed?: boolean
  ) => void;
  onReschedulePlaydate: (playdateId: string, dateISO: string, timeIST: string) => void;
}

export const PlaydatesView: React.FC<PlaydatesViewProps> = ({
  currentUserId,
  userDogs,
  allDogs,
  matches,
  playdates,
  onCreatePlaydate,
  onUpdatePlaydateStatus,
  onReschedulePlaydate,
}) => {
  const [filterTab, setFilterTab] = useState<'all' | 'upcoming' | 'pending' | 'past'>('all');
  const [showNewModal, setShowNewModal] = useState(false);
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('2026-12-22');
  const [rescheduleTime, setRescheduleTime] = useState('07:45');

  const firstMatch = matches[0];
  const [selectedMatchId, setSelectedMatchId] = useState(firstMatch?.id ?? '');
  const activeMatch = matches.find((m) => m.id === selectedMatchId) ?? firstMatch;
  const matchedDog = activeMatch
    ? allDogs.find((d) => d.id === activeMatch.matchedDogId)
    : undefined;
  const targetCity = matchedDog?.city ?? userDogs[0]?.city ?? IndianCity.Bengaluru;

  const [parkName, setParkName] = useState(CITY_DOG_PARKS[targetCity]?.[0] ?? '');
  const [dateISO, setDateISO] = useState('2026-12-21');
  const [timeIST, setTimeIST] = useState('07:30');
  const [notes, setNotes] = useState('');
  const [supervised, setSupervised] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filteredPlaydates = playdates.filter((pd) => {
    if (filterTab === 'upcoming') return pd.status === PlaydateStatus.Confirmed;
    if (filterTab === 'pending') return pd.status === PlaydateStatus.Pending;
    if (filterTab === 'past')
      return (
        pd.status === PlaydateStatus.Completed ||
        pd.status === PlaydateStatus.Cancelled ||
        pd.status === PlaydateStatus.Declined
      );
    return true;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMatch || !matchedDog) return;
    const errs = validatePlaydateInput({
      parkName,
      dateISO,
      timeIST,
      ownerSupervisedConfirmed: supervised,
    });
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    onCreatePlaydate({
      matchId: activeMatch.id,
      requesterOwnerId: currentUserId,
      targetDogId: matchedDog.id,
      userDogId: activeMatch.userDogId,
      parkName: parkName.trim(),
      city: matchedDog.city,
      dateISO,
      timeIST,
      notes: notes.trim(),
      ownerSupervisedConfirmed: supervised,
    });
    setShowNewModal(false);
    setNotes('');
    setErrors({});
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Playdate Schedule</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            All meetups are owner-supervised in dog-friendly public Indian parks (IST)
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewModal((prev) => !prev)}
          disabled={matches.length === 0}
          className="min-h-[44px] px-4 py-2 text-sm font-semibold text-white bg-teal-700 rounded-xl hover:bg-teal-800 disabled:opacity-50 transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Plan Playdate</span>
        </button>
      </div>

      {/* Filter Segmented Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'pending', label: 'Requests' },
              { id: 'upcoming', label: 'Confirmed' },
              { id: 'past', label: 'Completed & Past' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterTab(tab.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                filterTab === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <p className="text-xs text-slate-600 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-teal-700" />
          <span>Safety rule: Never hand over dogs unattended</span>
        </p>
      </div>

      {/* New Playdate Modal/Panel */}
      {showNewModal && activeMatch && (
        <form
          onSubmit={handleCreateSubmit}
          className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Schedule a Supervised Park Playdate</h2>
            <button
              type="button"
              onClick={() => setShowNewModal(false)}
              className="text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="pd-match" className="block text-xs font-medium text-slate-700 mb-1">
                Matched Playmate
              </label>
              <select
                id="pd-match"
                value={activeMatch.id}
                onChange={(e) => {
                  const nextM = matches.find((m) => m.id === e.target.value);
                  setSelectedMatchId(e.target.value);
                  const d = nextM ? allDogs.find((x) => x.id === nextM.matchedDogId) : undefined;
                  if (d) setParkName(CITY_DOG_PARKS[d.city]?.[0] ?? '');
                }}
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white"
              >
                {matches.map((m) => {
                  const d = allDogs.find((x) => x.id === m.matchedDogId);
                  return (
                    <option key={m.id} value={m.id}>
                      {d ? `${d.name} (${d.city})` : m.id}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label htmlFor="pd-park" className="block text-xs font-medium text-slate-700 mb-1">
                Dog-Friendly Public Park
              </label>
              <select
                id="pd-park"
                value={parkName}
                onChange={(e) => setParkName(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white"
              >
                {(CITY_DOG_PARKS[targetCity] ?? []).map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              {errors.parkName && <p className="text-xs text-rose-700 mt-1">{errors.parkName}</p>}
            </div>

            <div>
              <label htmlFor="pd-date" className="block text-xs font-medium text-slate-700 mb-1">
                Date
              </label>
              <input
                id="pd-date"
                type="date"
                value={dateISO}
                onChange={(e) => setDateISO(e.target.value)}
                className="w-full px-3 py-2.5 text-sm font-mono border border-slate-200 rounded-lg bg-white"
              />
              {errors.dateISO && <p className="text-xs text-rose-700 mt-1">{errors.dateISO}</p>}
            </div>

            <div>
              <label htmlFor="pd-time" className="block text-xs font-medium text-slate-700 mb-1">
                Time (IST)
              </label>
              <input
                id="pd-time"
                type="time"
                value={timeIST}
                onChange={(e) => setTimeIST(e.target.value)}
                className="w-full px-3 py-2.5 text-sm font-mono border border-slate-200 rounded-lg bg-white"
              />
              {errors.timeIST && <p className="text-xs text-rose-700 mt-1">{errors.timeIST}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="pd-notes" className="block text-xs font-medium text-slate-700 mb-1">
              Meetup Notes
            </label>
            <input
              id="pd-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Let's meet near the main gate lawn with water bowls"
              className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={supervised}
                onChange={(e) => setSupervised(e.target.checked)}
                className="rounded border-slate-300 text-teal-700"
              />
              <span>Confirm both pet parents will supervise dogs throughout the meetup</span>
            </label>

            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 rounded-xl hover:bg-teal-800 transition-colors"
            >
              Send Invitation
            </button>
          </div>
          {errors.ownerSupervisedConfirmed && (
            <p className="text-xs text-rose-700">{errors.ownerSupervisedConfirmed}</p>
          )}
        </form>
      )}

      {/* Playdate Cards List */}
      {filteredPlaydates.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <p className="text-base font-bold text-slate-900">No playdates in this view</p>
          <p className="text-sm text-slate-600 mt-1">
            Use Plan Playdate above or invite a match directly from Messages.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredPlaydates.map((pd) => {
            const partnerDog = allDogs.find((d) => d.id === pd.targetDogId);
            const myDog = userDogs.find((d) => d.id === pd.userDogId);
            const isIncoming = pd.requesterOwnerId !== currentUserId;

            return (
              <article
                key={pd.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-200 shrink-0">
                        {partnerDog ? (
                          <DogAvatar dog={partnerDog} showFallbackLabel={false} />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base font-bold text-slate-900 truncate">
                          {myDog?.name ?? 'Your Dog'} &amp; {partnerDog?.name ?? 'Playmate'}
                        </h3>
                        <p className="text-xs text-slate-500 truncate">
                          With {partnerDog?.ownerName ?? 'Pet Parent'} · {pd.city}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-semibold whitespace-nowrap ${
                        pd.status === PlaydateStatus.Confirmed || pd.status === PlaydateStatus.Completed
                          ? 'text-teal-800'
                          : pd.status === PlaydateStatus.Pending
                            ? 'text-amber-700'
                            : 'text-slate-500'
                      }`}
                    >
                      {pd.status}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-sm text-slate-700 pt-1">
                    <p className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-teal-700 shrink-0" />
                      <span className="font-medium">{pd.parkName}</span>
                    </p>
                    <p className="flex items-center gap-4 text-xs text-slate-600 font-mono tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {pd.dateISO}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {pd.timeIST} IST
                      </span>
                    </p>
                    {pd.notes && <p className="text-xs text-slate-600 pt-1">{pd.notes}</p>}
                  </div>
                </div>

                {/* Reschedule inline box */}
                {rescheduleId === pd.id && (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="date"
                        aria-label="New playdate date"
                        value={rescheduleDate}
                        onChange={(e) => setRescheduleDate(e.target.value)}
                        className="px-2.5 py-1.5 text-xs font-mono border border-slate-200 rounded-lg bg-white"
                      />
                      <input
                        type="time"
                        aria-label="New playdate time"
                        value={rescheduleTime}
                        onChange={(e) => setRescheduleTime(e.target.value)}
                        className="px-2.5 py-1.5 text-xs font-mono border border-slate-200 rounded-lg bg-white"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setRescheduleId(null)}
                        className="px-3 py-1.5 text-xs text-slate-600"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onReschedulePlaydate(pd.id, rescheduleDate, rescheduleTime);
                          setRescheduleId(null);
                        }}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-teal-700 rounded-lg"
                      >
                        Save New Time
                      </button>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  {pd.status === PlaydateStatus.Pending && isIncoming && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onUpdatePlaydateStatus(pd.id, PlaydateStatus.Confirmed)}
                        className="min-h-[40px] px-3.5 py-1.5 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Accept</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdatePlaydateStatus(pd.id, PlaydateStatus.Declined)}
                        className="min-h-[40px] px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Decline</span>
                      </button>
                    </div>
                  )}

                  {pd.status === PlaydateStatus.Confirmed && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdatePlaydateStatus(pd.id, PlaydateStatus.Completed, true)
                      }
                      className="min-h-[40px] px-3.5 py-1.5 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800"
                    >
                      Confirm Playdate Happened
                    </button>
                  )}

                  {pd.status === PlaydateStatus.Completed && (
                    <span className="text-xs font-medium text-teal-800">
                      {pd.outcomeConfirmed
                        ? 'Playdate completed & confirmed'
                        : 'Completed'}
                    </span>
                  )}

                  {(pd.status === PlaydateStatus.Pending ||
                    pd.status === PlaydateStatus.Confirmed) && (
                    <div className="flex items-center gap-3 ml-auto text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setRescheduleDate(pd.dateISO);
                          setRescheduleTime(pd.timeIST);
                          setRescheduleId(pd.id);
                        }}
                        className="font-medium text-slate-700 hover:text-teal-800"
                      >
                        Reschedule
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdatePlaydateStatus(pd.id, PlaydateStatus.Cancelled)}
                        className="font-medium text-rose-700 hover:underline"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
