import { memo, useMemo } from 'react';
import {
  Bell,
  Calendar,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  Clock,
  Mail,
  MapPin,
  Moon,
  QrCode,
  Sun,
  Users,
} from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';
import {
  AssignmentItem,
  OutlookMessage,
  ScheduleSession,
} from '../../../data/campusData';
import { CURRENT_SEMESTER_WEEK } from '../../../data/courseSessionsData';
import {
  FACULTY_GROUPS,
  FACULTY_STUDENTS_BY_GROUP,
  FacultyGroupCode,
} from '../../../data/facultyGroupsData';
import type { FacultyMemberProfile } from '../../../data/facultyPortalData';
import type { TaMainTab } from './TaBottomNav';

interface TaHomeDashboardProps {
  member: FacultyMemberProfile;
  selectedGroup: FacultyGroupCode;
  schedulesByGroup: Record<FacultyGroupCode, ScheduleSession[]>;
  studentAssignments: AssignmentItem[];
  outlookMessages: OutlookMessage[];
  pendingOfficeHoursCount: number;
  onNavigate: (tab: TaMainTab) => void;
  onOpenSectionForGroup: (group: FacultyGroupCode, sessionNumber?: number) => void;
}

export const TaHomeDashboard = memo(function TaHomeDashboard({
  member,
  selectedGroup,
  schedulesByGroup,
  studentAssignments,
  outlookMessages,
  pendingOfficeHoursCount,
  onNavigate,
  onOpenSectionForGroup,
}: TaHomeDashboardProps) {
  const { isDark, toggleTheme } = useTheme();

  // Resolve lab time/location for the currently selected group
  const activeGroupSession = useMemo(() => {
    const list = schedulesByGroup[selectedGroup] || [];
    const labMatch = list.find(
      (s) =>
        s.code === member.courseCode &&
        (s.type === 'Lab' || s.type === 'Tutorial' || s.type === 'Practical')
    );
    if (labMatch) return labMatch;
    return list.find((s) => s.code === member.courseCode) || null;
  }, [schedulesByGroup, selectedGroup, member.courseCode]);

  const assignedGroups = member.assignedGroups ?? FACULTY_GROUPS.slice(0, 3);
  const totalAssignedStudents = useMemo(
    () =>
      assignedGroups.reduce(
        (sum, grp) => sum + (FACULTY_STUDENTS_BY_GROUP[grp]?.length ?? 0),
        0
      ),
    [assignedGroups]
  );

  const courseAssignmentsCount = useMemo(() => {
    const exact = studentAssignments.filter((a) => a.courseCode === member.courseCode);
    return exact.length > 0 ? exact.length : studentAssignments.length;
  }, [studentAssignments, member.courseCode]);
  const unreadMessagesCount = useMemo(
    () => outlookMessages.filter((m) => m.unread).length,
    [outlookMessages]
  );
  const activeGroupStudentCount = FACULTY_STUDENTS_BY_GROUP[selectedGroup]?.length ?? 12;

  const workspaceTiles = [
    {
      title: 'Sections',
      meta: `14 Weeks · Group ${selectedGroup}`,
      icon: CalendarDays,
      onClick: () => onNavigate('sections'),
      iconBg: isDark ? 'rgba(242, 206, 99, 0.16)' : 'rgba(242, 204, 92, 0.28)',
      iconColor: isDark ? '#F2CE63' : '#96660B',
      iconBorder: isDark ? 'rgba(242, 206, 99, 0.30)' : 'rgba(217, 176, 72, 0.48)',
      orbColor: isDark ? 'rgba(242, 206, 99, 0.14)' : 'rgba(242, 204, 92, 0.16)',
      badgeCount: 0,
    },
    {
      title: 'Students',
      meta: `${totalAssignedStudents} Students · ${assignedGroups.length} Groups`,
      icon: Users,
      onClick: () => onNavigate('students'),
      iconBg: isDark ? 'rgba(86, 224, 193, 0.14)' : 'rgba(13, 138, 118, 0.12)',
      iconColor: isDark ? '#56E0C1' : '#0B7060',
      iconBorder: isDark ? 'rgba(86, 224, 193, 0.26)' : 'rgba(13, 138, 118, 0.24)',
      orbColor: isDark ? 'rgba(86, 224, 193, 0.11)' : 'rgba(13, 138, 118, 0.08)',
      badgeCount: 0,
    },
    {
      title: 'Assignments',
      meta: `${courseAssignmentsCount} Tasks · Add & Grade`,
      icon: ClipboardList,
      onClick: () => onNavigate('assignments'),
      iconBg: isDark ? 'rgba(242, 206, 99, 0.18)' : 'rgba(235, 188, 66, 0.26)',
      iconColor: isDark ? '#F5D576' : '#8A5D0A',
      iconBorder: isDark ? 'rgba(242, 206, 99, 0.34)' : 'rgba(212, 160, 36, 0.44)',
      orbColor: isDark ? 'rgba(242, 206, 99, 0.14)' : 'rgba(235, 188, 66, 0.16)',
      badgeCount: 0,
    },
    {
      title: 'Inbox & Q&A',
      meta: `${unreadMessagesCount} Mail · ${pendingOfficeHoursCount} Q&A`,
      icon: Mail,
      onClick: () => onNavigate('messages'),
      iconBg: isDark ? 'rgba(182, 196, 250, 0.15)' : 'rgba(38, 33, 92, 0.10)',
      iconColor: isDark ? '#C5D1FF' : '#26215C',
      iconBorder: isDark ? 'rgba(182, 196, 250, 0.26)' : 'rgba(38, 33, 92, 0.18)',
      orbColor: isDark ? 'rgba(182, 196, 250, 0.11)' : 'rgba(38, 33, 92, 0.07)',
      badgeCount: unreadMessagesCount + pendingOfficeHoursCount,
    },
  ];

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      {/* Calm Cinematic Course Hero Header */}
      <header
        className={`relative px-4 pt-3 pb-3.5 overflow-hidden text-white shrink-0 ${
          isDark ? 'rounded-b-[24px]' : 'rounded-b-[24px] shadow-[0_10px_28px_rgba(22,30,68,0.16)]'
        }`}
      >
        <img
          src={member.courseImage}
          alt={member.courseTitle}
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none scale-[1.03]"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background: isDark
              ? 'linear-gradient(180deg, rgba(11, 16, 48, 0.62) 0%, rgba(19, 24, 69, 0.56) 46%, rgba(11, 16, 48, 0.94) 100%)'
              : 'linear-gradient(180deg, rgba(30, 33, 70, 0.58) 0%, rgba(38, 40, 86, 0.52) 48%, rgba(29, 30, 58, 0.92) 100%)',
          }}
        />

        <div className="relative z-10 flex items-center justify-between gap-2">
          <img
            src="/assets/aistudio/uec_logo_official_d32b3238.png"
            alt="University of East Capital"
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            className="h-7 w-auto object-contain shrink-0 drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]"
          />

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('more')}
              className="ta-gloss-tile px-2.5 py-1 rounded-[12px] text-right cursor-pointer backdrop-blur-md"
              style={{
                background: 'rgba(18, 25, 48, 0.54)',
                border: '1px solid rgba(240, 224, 178, 0.28)',
                boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.16)',
              }}
            >
              <p className="text-[10px] font-sans font-bold text-[#F3E2B3] leading-tight whitespace-nowrap">
                {member.courseCode}
              </p>
              <p className="text-[9px] font-sans text-white/80 leading-tight tabular-nums whitespace-nowrap">
                {member.id}
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('messages')}
              aria-label="Open Student Gmail"
              className="ta-gloss-tile relative w-8 h-8 rounded-full flex items-center justify-center cursor-pointer backdrop-blur-md text-white/95"
              style={{
                background: 'rgba(18, 25, 48, 0.54)',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.18)',
              }}
            >
              <Bell className="w-[15px] h-[15px]" strokeWidth={1.9} />
              {unreadMessagesCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-[14px] px-1 rounded-full bg-[#E6C87E] text-[#11172A] text-[8.5px] font-extrabold flex items-center justify-center tabular-nums shadow-sm">
                  {unreadMessagesCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="ta-gloss-tile w-8 h-8 rounded-full flex items-center justify-center cursor-pointer backdrop-blur-md text-white/95"
              style={{
                background: 'rgba(18, 25, 48, 0.54)',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.18)',
              }}
            >
              {isDark ? (
                <Sun className="w-[15px] h-[15px] text-[#E6C87E]" />
              ) : (
                <Moon className="w-[15px] h-[15px] text-[#F3E2B3]" />
              )}
            </button>
          </div>
        </div>

        <div className="relative z-10 mt-2.5">
          <h1 className="text-[19.5px] font-serif font-bold leading-tight tracking-tight text-[#F6E9C6] drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] truncate">
            {member.name}
          </h1>
          <p className="text-[11px] font-sans font-medium text-white/85 mt-0.5 truncate">
            {member.courseTitle} ({member.courseCode}) · Group {selectedGroup}
          </p>
        </div>
      </header>

      {/* Single-Screen Body: Calmly proportioned above the Floating Dock */}
      <div className="flex-1 min-h-0 px-3.5 pt-2.5 pb-[82px] flex flex-col justify-between gap-2">
        {/* Zone 1: Velvet Spotlight Current Section Card */}
        <section className="space-y-1 shrink-0">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[10px] font-sans font-bold tracking-[0.09em] uppercase text-[var(--text-secondary)]">
              Current Section
            </h2>
            <span className="text-[10px] font-sans font-semibold text-[var(--text-secondary)] tabular-nums">
              Week {CURRENT_SEMESTER_WEEK} of 14
            </span>
          </div>

          <div
            className="relative overflow-hidden rounded-[20px] px-3.5 py-2.5 space-y-2"
            style={{
              background: isDark
                ? 'linear-gradient(145deg, #212A5C 0%, #12183B 100%)'
                : 'linear-gradient(145deg, #272562 0%, #171D48 100%)',
              border: isDark
                ? '1px solid rgba(242, 206, 99, 0.32)'
                : '1px solid rgba(242, 206, 99, 0.30)',
              boxShadow: isDark
                ? '0 12px 28px rgba(5, 8, 28, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.08)'
                : '0 12px 26px rgba(23, 29, 72, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.16)',
            }}
          >
            {/* Warm Golden Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-10 w-36 h-36 rounded-full opacity-30 blur-sm"
              style={{
                background: 'radial-gradient(circle, #F2CA57 0%, rgba(242, 202, 87, 0) 70%)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-12 -left-10 w-32 h-32 rounded-full opacity-20 blur-sm"
              style={{
                background: 'radial-gradient(circle, #EBC974 0%, rgba(235, 201, 116, 0) 70%)',
              }}
            />

            <div className="relative z-10 flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-1.5 text-[10px] font-sans font-bold tracking-[0.07em] uppercase text-[#E9D193]">
                  <Calendar className="w-3 h-3" />
                  {member.courseCode} · Group {selectedGroup}
                </p>
                <h3 className="text-[16px] font-sans font-extrabold text-[#F5F7FD] leading-tight mt-0.5">
                  Section {CURRENT_SEMESTER_WEEK}
                </h3>
                {activeGroupSession && (
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10.5px] font-sans text-white/78 mt-0.5">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3 text-[#E9D193]" />
                      {activeGroupSession.startTime} – {activeGroupSession.endTime}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#E9D193]" />
                      {activeGroupSession.location}
                    </span>
                  </div>
                )}
              </div>

              <div
                className="flex items-center gap-1 px-2 py-1 rounded-full shrink-0"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.09)',
                  border: '1px solid rgba(255, 255, 255, 0.14)',
                }}
              >
                <Users className="w-3 h-3 text-[#E9D193]" />
                <span className="text-[10.5px] font-sans font-bold text-white/92 tabular-nums">
                  {activeGroupStudentCount}
                </span>
              </div>
            </div>

            <div className="relative z-10 flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenSectionForGroup(selectedGroup, CURRENT_SEMESTER_WEEK)}
                className="ta-cta-shine flex-1 h-8 px-3 rounded-[11px] inline-flex items-center justify-center gap-1.5 text-[11.5px] font-sans font-extrabold tracking-wide cursor-pointer active:scale-[0.97] transition-transform whitespace-nowrap"
                style={{
                  background: 'linear-gradient(135deg, #FCE492 0%, #F0C44C 52%, #D49E24 100%)',
                  color: '#191D3D',
                  boxShadow:
                    '0 5px 16px rgba(240, 196, 76, 0.30), inset 0 1px 0 rgba(255, 255, 255, 0.62)',
                }}
              >
                <QrCode className="w-3.5 h-3.5 shrink-0" />
                Open Section {CURRENT_SEMESTER_WEEK}
              </button>

              <button
                type="button"
                onClick={() => onOpenSectionForGroup(selectedGroup)}
                className="ta-gloss-tile h-8 px-3.5 rounded-[11px] text-[11.5px] font-sans font-semibold text-[#F2F5FC] bg-white/10 hover:bg-white/16 border border-white/18 cursor-pointer whitespace-nowrap"
              >
                All 14
              </button>
            </div>
          </div>
        </section>

        {/* Zone 2: Soft-Tinted Eye-Comfort 2x2 Bento Workspace */}
        <section className="space-y-1.5 shrink-0">
          <h2 className="text-[10px] font-sans font-bold tracking-[0.09em] uppercase text-[var(--text-secondary)] px-1">
            Workspace
          </h2>

          <div className="grid grid-cols-2 gap-2">
            {workspaceTiles.map((tile) => {
              const Icon = tile.icon;
              return (
                <button
                  key={tile.title}
                  type="button"
                  onClick={tile.onClick}
                  className="ta-gloss-tile rounded-[18px] px-3 py-2.5 text-left flex flex-col justify-between gap-1.5 cursor-pointer active:scale-[0.97]"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  {/* Whisper-soft corner tint */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-6 -right-6 w-16 h-16 rounded-full blur-md"
                    style={{ backgroundColor: tile.orbColor }}
                  />

                  <div className="relative z-10 flex items-center justify-between gap-1.5">
                    <span
                      className="w-8 h-8 rounded-[11px] flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: tile.iconBg,
                        color: tile.iconColor,
                        border: `1px solid ${tile.iconBorder}`,
                      }}
                    >
                      <Icon className="w-[15px] h-[15px]" strokeWidth={2.05} />
                    </span>

                    <div className="flex items-center gap-1 shrink-0">
                      {tile.badgeCount > 0 && (
                        <span
                          className="min-w-[17px] h-[17px] px-1 rounded-full text-[9px] font-sans font-extrabold flex items-center justify-center tabular-nums"
                          style={{
                            backgroundColor: 'var(--ta-badge-bg)',
                            color: 'var(--ta-badge-text)',
                          }}
                        >
                          {tile.badgeCount}
                        </span>
                      )}
                      <ChevronRight className="w-3.5 h-3.5 text-[var(--text-secondary)] opacity-65 shrink-0" />
                    </div>
                  </div>

                  <div className="relative z-10 min-w-0">
                    <h3 className="text-[12.5px] font-sans font-bold text-[var(--text-primary)] leading-tight truncate">
                      {tile.title}
                    </h3>
                    <p className="text-[10px] font-sans text-[var(--text-secondary)] mt-0.5 tabular-nums truncate">
                      {tile.meta}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Zone 3: Calm Bento Groups Row */}
        <section className="space-y-1.5 shrink-0">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[10px] font-sans font-bold tracking-[0.09em] uppercase text-[var(--text-secondary)]">
              My Groups ({assignedGroups.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('sections')}
              className="text-[10.5px] font-sans font-bold cursor-pointer hover:opacity-80 text-[var(--text-accent)]"
            >
              All Sections
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {assignedGroups.map((grp) => {
              const count = FACULTY_STUDENTS_BY_GROUP[grp]?.length ?? 0;
              const isSelected = grp === selectedGroup;
              return (
                <button
                  key={grp}
                  type="button"
                  onClick={() => onOpenSectionForGroup(grp)}
                  className="ta-gloss-tile rounded-[18px] py-2 px-2 flex flex-col items-center justify-center text-center gap-0.5 cursor-pointer active:scale-[0.96]"
                  style={{
                    backgroundColor: isSelected
                      ? isDark
                        ? 'rgba(34, 42, 86, 0.94)'
                        : '#FFF9E8'
                      : 'var(--bg-card)',
                    border: isSelected
                      ? isDark
                        ? '1.5px solid rgba(242, 206, 99, 0.58)'
                        : '1.5px solid #D9B048'
                      : '1px solid var(--border-color)',
                    boxShadow: isSelected
                      ? isDark
                        ? '0 8px 20px rgba(5, 8, 28, 0.42), inset 0 1px 0 rgba(242, 206, 99, 0.14)'
                        : '0 8px 20px rgba(217, 176, 72, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.95)'
                      : 'var(--shadow-card)',
                  }}
                >
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="w-6 h-[2.5px] rounded-full mb-0.5"
                      style={{
                        backgroundColor: isDark ? '#F2CE63' : '#E3B030',
                      }}
                    />
                  )}
                  <span
                    className="relative z-10 text-[9px] font-sans font-bold tracking-[0.08em] uppercase leading-none"
                    style={{
                      color: isSelected ? 'var(--text-accent)' : 'var(--text-secondary)',
                    }}
                  >
                    {isSelected ? 'Active' : 'Group'}
                  </span>
                  <span className="relative z-10 text-[20px] font-serif font-extrabold text-[var(--text-primary)] leading-none my-0.5">
                    {grp}
                  </span>
                  <span className="relative z-10 text-[9.5px] font-sans font-semibold text-[var(--text-secondary)] tabular-nums leading-tight">
                    {count} Students
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
});
