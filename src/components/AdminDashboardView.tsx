import React, { useState } from 'react';
import { CheckCircle2, ShieldAlert, Trash2, UserCheck } from 'lucide-react';
import {
  DogProfile,
  ModerationReport,
  OwnerAccount,
  PlaydateInvite,
  PlaydateStatus,
  ReportStatus,
  SubscriptionPlan,
} from '../types/pawfect';

interface AdminDashboardViewProps {
  owners: OwnerAccount[];
  dogs: DogProfile[];
  matchesCount: number;
  playdates: PlaydateInvite[];
  reports: ModerationReport[];
  onToggleVerifyOwner: (ownerId: string) => void;
  onResolveReport: (reportId: string, status: ReportStatus) => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  owners,
  dogs,
  matchesCount,
  playdates,
  reports,
  onToggleVerifyOwner,
  onResolveReport,
}) => {
  const [section, setSection] = useState<'overview' | 'reports' | 'users'>('overview');

  const openReportsCount = reports.filter((r) => r.status === ReportStatus.Open).length;
  const completedPlaydatesCount = playdates.filter(
    (p) => p.status === PlaydateStatus.Completed
  ).length;
  const paidSubscribersCount = owners.filter(
    (o) => o.subscription !== SubscriptionPlan.Free
  ).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Platform Trust &amp; Admin Console
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Verify Indian pet parent accounts, moderate reports, and track city socialisation KPIs
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
          {(
            [
              { id: 'overview', label: 'Analytics & Queue' },
              { id: 'reports', label: `Reports (${openReportsCount})` },
              { id: 'users', label: `Accounts (${owners.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                section === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500">Registered Owners</p>
          <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
            {owners.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500">Active Dog Profiles</p>
          <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
            {dogs.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500">Mutual Matches</p>
          <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
            {matchesCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500">Completed Playdates</p>
          <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
            {completedPlaydatesCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500">Premium Members</p>
          <p className="text-2xl font-bold text-teal-800 font-mono tabular-nums mt-1">
            {paidSubscribersCount}
          </p>
        </div>
      </div>

      {/* Reported Accounts & Content Moderation */}
      {(section === 'overview' || section === 'reports') && (
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Safety &amp; Moderation Reports
              </h2>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {openReportsCount} open
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="px-5 py-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1 max-w-2xl">
                  <p className="text-sm font-semibold text-slate-900">
                    {rep.targetType}: {rep.targetName}
                  </p>
                  <p className="text-xs text-slate-600">{rep.reason}</p>
                  <p className="text-xs text-slate-400">
                    Reported by {rep.reportedBy} · {rep.city} · Status:{' '}
                    <span className="font-semibold text-slate-700">{rep.status}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {rep.status === ReportStatus.Open ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onResolveReport(rep.id, ReportStatus.Removed)}
                        className="min-h-[36px] px-3 py-1.5 text-xs font-semibold text-white bg-rose-700 rounded-lg hover:bg-rose-800 flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Content</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onResolveReport(rep.id, ReportStatus.Dismissed)}
                        className="min-h-[36px] px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
                      >
                        Dismiss
                      </button>
                    </>
                  ) : (
                    <span className="text-xs font-medium text-teal-800 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Resolved ({rep.status})</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Owner Verification & Subscriptions Table */}
      {(section === 'overview' || section === 'users') && (
        <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">
              Pet Parent Verification &amp; Subscriptions
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="py-3 px-5 font-semibold">Pet Parent</th>
                  <th className="py-3 px-4 font-semibold">City &amp; PIN</th>
                  <th className="py-3 px-4 font-semibold">Mobile</th>
                  <th className="py-3 px-4 font-semibold">Plan</th>
                  <th className="py-3 px-4 font-semibold">Verification</th>
                  <th className="py-3 px-5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {owners.map((owner) => (
                  <tr key={owner.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-5 font-semibold text-slate-900">
                      {owner.name}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {owner.city} · <span className="font-mono tabular-nums">{owner.pinCode}</span>
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-600">
                      +91 {owner.mobile}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800">
                      {owner.subscription}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-semibold ${
                          owner.verified ? 'text-teal-800' : 'text-amber-700'
                        }`}
                      >
                        {owner.verified ? 'Verified' : 'Pending'}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => onToggleVerifyOwner(owner.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
                      >
                        <UserCheck className="w-3.5 h-3.5 text-teal-700" />
                        <span>{owner.verified ? 'Revoke' : 'Verify Account'}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
