import { memo, useMemo } from 'react';
import {
  ChevronRight,
  ClipboardCheck,
  Clock,
  Coffee,
  FolderOpen,
  LogOut,
  Mail,
  MapPin,
  Moon,
  Sun,
} from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';
import {
  FACULTY_TAS,
  FacultyMemberProfile,
} from '../../../data/facultyPortalData';
import type { TaMainTab } from './TaBottomNav';
import { AppSelect } from '../../ui/AppSelect';
import { PWAInstallButton } from '../../ui/PWAInstallButton';

interface TaMoreViewProps {
  member: FacultyMemberProfile;
  unreadMessagesCount: number;
  pendingOfficeHoursCount: number;
  onSwitchMember: (member: FacultyMemberProfile) => void;
  onNavigate: (tab: TaMainTab) => void;
  onSignOut: () => void;
}

export const TaMoreView = memo(function TaMoreView({
  member,
  unreadMessagesCount,
  pendingOfficeHoursCount,
  onSwitchMember,
  onNavigate,
  onSignOut,
}: TaMoreViewProps) {
  const { isDark, toggleTheme } = useTheme();

  const taOptions = useMemo(
    () =>
      FACULTY_TAS.map((ta) => ({
        value: ta.id,
        label: `${ta.name} (${ta.courseCode} — ${ta.id})`,
      })),
    []
  );

  const medallions = useMemo(
    () => ({
      gradebook: isDark
        ? { bg: 'rgba(242, 206, 99, 0.16)', fg: '#F2CE63' }
        : { bg: 'rgba(242, 204, 92, 0.26)', fg: '#96660B' },
      files: isDark
        ? { bg: 'rgba(86, 224, 193, 0.14)', fg: '#56E0C1' }
        : { bg: 'rgba(13, 138, 118, 0.12)', fg: '#0B7060' },
      mail: isDark
        ? { bg: 'rgba(182, 196, 250, 0.15)', fg: '#C5D1FF' }
        : { bg: 'rgba(38, 33, 92, 0.10)', fg: '#26215C' },
      hours: isDark
        ? { bg: 'rgba(242, 206, 99, 0.18)', fg: '#F5D576' }
        : { bg: 'rgba(235, 188, 66, 0.26)', fg: '#8A5D0A' },
      map: isDark
        ? { bg: 'rgba(86, 224, 193, 0.14)', fg: '#56E0C1' }
        : { bg: 'rgba(13, 138, 118, 0.12)', fg: '#0B7060' },
      cafe: isDark
        ? { bg: 'rgba(242, 206, 99, 0.16)', fg: '#F2CE63' }
        : { bg: 'rgba(242, 204, 92, 0.26)', fg: '#96660B' },
      theme: isDark
        ? { bg: 'rgba(242, 206, 99, 0.18)', fg: '#F2CE63' }
        : { bg: 'rgba(242, 204, 92, 0.28)', fg: '#8A5D0A' },
    }),
    [isDark]
  );

  return (
    <div className="space-y-4 pb-6">
      {/* TA Profile & Course Switcher */}
      <section
        className="relative overflow-hidden rounded-[22px] p-4 space-y-3.5"
        style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full blur-2xl"
          style={{
            background: isDark
              ? 'radial-gradient(circle, rgba(242, 206, 99, 0.16) 0%, transparent 72%)'
              : 'radial-gradient(circle, rgba(242, 204, 92, 0.24) 0%, transparent 72%)',
          }}
        />

        <div className="relative flex items-center gap-3.5">
          <div
            className="w-14 h-14 rounded-[16px] overflow-hidden shrink-0 shadow-sm"
            style={{
              border: '1.5px solid var(--border-tan)',
            }}
          >
            <img
              src={member.courseImage}
              alt={member.courseTitle}
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <h2 className="text-[16px] font-serif font-bold text-[var(--text-primary)] truncate">
              {member.name}
            </h2>
            <p className="text-[11.5px] font-sans text-[var(--text-accent)] font-semibold truncate mt-0.5">
              {member.courseCode} · {member.courseTitle}
            </p>
            <p className="text-[11px] font-sans text-[var(--text-secondary)] truncate mt-0.5">
              {member.office} · {member.officeHours}
            </p>
          </div>
        </div>

        <AppSelect
          id="ta-switcher-select"
          ariaLabel="Switch Teaching Assistant profile"
          value={member.id}
          options={taOptions}
          onChange={(nextId) => {
            const found = FACULTY_TAS.find((ta) => ta.id === nextId);
            if (found) onSwitchMember(found);
          }}
        />
      </section>

      {/* Group 1: Academic & Communication */}
      <section className="space-y-2">
        <h3 className="px-1 text-[10.5px] font-sans font-bold tracking-[0.1em] uppercase text-[var(--text-secondary)]">
          Workspace &amp; Communication
        </h3>
        <div
          className="rounded-[20px] overflow-hidden divide-y"
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <button
            type="button"
            onClick={() => onNavigate('gradebook')}
            className="ta-soft-row w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: medallions.gradebook.bg,
                  color: medallions.gradebook.fg,
                }}
              >
                <ClipboardCheck className="w-[18px] h-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-sans font-bold text-[var(--text-primary)] truncate">
                  Gradebook &amp; Tasks
                </p>
                <p className="text-[11px] font-sans text-[var(--text-secondary)] truncate">
                  Bulk grading, assignments &amp; quizzes
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-secondary)] shrink-0 opacity-70" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('materials')}
            className="ta-soft-row w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: medallions.files.bg,
                  color: medallions.files.fg,
                }}
              >
                <FolderOpen className="w-[18px] h-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-sans font-bold text-[var(--text-primary)] truncate">
                  Course Files
                </p>
                <p className="text-[11px] font-sans text-[var(--text-secondary)] truncate">
                  All uploaded lab sheets &amp; PDFs
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-secondary)] shrink-0 opacity-70" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('messages')}
            className="ta-soft-row w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: medallions.mail.bg,
                  color: medallions.mail.fg,
                }}
              >
                <Mail className="w-[18px] h-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-sans font-bold text-[var(--text-primary)] truncate">
                  Student Gmail
                </p>
                <p className="text-[11px] font-sans text-[var(--text-secondary)] tabular-nums">
                  {unreadMessagesCount > 0
                    ? `${unreadMessagesCount} unread messages`
                    : 'All caught up'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {unreadMessagesCount > 0 && (
                <span
                  className="px-2 py-0.5 rounded-full text-[10.5px] font-sans font-bold tabular-nums"
                  style={{
                    backgroundColor: medallions.mail.bg,
                    color: medallions.mail.fg,
                  }}
                >
                  {unreadMessagesCount}
                </span>
              )}
              <ChevronRight className="w-4 h-4 text-[var(--text-secondary)] opacity-70" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('office-hours')}
            className="ta-soft-row w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: medallions.hours.bg,
                  color: medallions.hours.fg,
                }}
              >
                <Clock className="w-[18px] h-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-sans font-bold text-[var(--text-primary)] truncate">
                  Office Hours &amp; Q&amp;A
                </p>
                <p className="text-[11px] font-sans text-[var(--text-secondary)] tabular-nums">
                  {pendingOfficeHoursCount} pending requests
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {pendingOfficeHoursCount > 0 && (
                <span
                  className="px-2 py-0.5 rounded-full text-[10.5px] font-sans font-bold tabular-nums"
                  style={{
                    backgroundColor: 'var(--status-pending-bg)',
                    color: 'var(--status-pending-text)',
                  }}
                >
                  {pendingOfficeHoursCount}
                </span>
              )}
              <ChevronRight className="w-4 h-4 text-[var(--text-secondary)] opacity-70" />
            </div>
          </button>
        </div>
      </section>

      {/* Group 2: Campus */}
      <section className="space-y-2">
        <h3 className="px-1 text-[10.5px] font-sans font-bold tracking-[0.1em] uppercase text-[var(--text-secondary)]">
          Campus
        </h3>
        <div
          className="rounded-[20px] overflow-hidden divide-y"
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="ta-soft-row w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: medallions.map.bg,
                  color: medallions.map.fg,
                }}
              >
                <MapPin className="w-[18px] h-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-sans font-bold text-[var(--text-primary)] truncate">
                  Campus Map
                </p>
                <p className="text-[11px] font-sans text-[var(--text-secondary)] truncate">
                  Navigate lecture halls, labs &amp; offices
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-secondary)] shrink-0 opacity-70" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('cafeteria')}
            className="ta-soft-row w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: medallions.cafe.bg,
                  color: medallions.cafe.fg,
                }}
              >
                <Coffee className="w-[18px] h-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-sans font-bold text-[var(--text-primary)] truncate">
                  Cafeteria Ordering
                </p>
                <p className="text-[11px] font-sans text-[var(--text-secondary)] truncate">
                  Quick coffee &amp; campus meals
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-secondary)] shrink-0 opacity-70" />
          </button>
        </div>
      </section>

      {/* Group 3: Settings & Account */}
      <section className="space-y-2">
        <h3 className="px-1 text-[10.5px] font-sans font-bold tracking-[0.1em] uppercase text-[var(--text-secondary)]">
          Account
        </h3>
        <div
          className="rounded-[20px] overflow-hidden divide-y"
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <PWAInstallButton variant="row" />

          <button
            type="button"
            onClick={toggleTheme}
            className="ta-soft-row w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <div className="flex items-center gap-3">
              <span
                className="w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: medallions.theme.bg,
                  color: medallions.theme.fg,
                }}
              >
                {isDark ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
              </span>
              <div>
                <p className="text-[13px] font-sans font-bold text-[var(--text-primary)]">
                  Appearance
                </p>
                <p className="text-[11px] font-sans text-[var(--text-secondary)]">
                  {isDark ? 'Dark Mode' : 'Light Mode'}
                </p>
              </div>
            </div>
            <span
              className="px-2.5 py-1 rounded-full text-[11px] font-sans font-bold"
              style={{
                backgroundColor: 'var(--bg-subcard)',
                color: 'var(--text-accent)',
                border: '1px solid var(--border-color)',
              }}
            >
              {isDark ? 'Dark' : 'Light'}
            </span>
          </button>

          <button
            type="button"
            onClick={onSignOut}
            className="ta-soft-row w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <div className="flex items-center gap-3">
              <span
                className="w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--status-danger-bg)',
                  color: 'var(--status-danger-text)',
                }}
              >
                <LogOut className="w-[18px] h-[18px]" />
              </span>
              <p className="text-[13px] font-sans font-bold text-[var(--status-danger-text)]">
                Sign Out
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-secondary)] shrink-0 opacity-70" />
          </button>
        </div>
      </section>
    </div>
  );
});
