import { lazy, Suspense, useMemo, useState } from 'react';
import {
  Banknote,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  Megaphone,
  Moon,
  Search,
  Send,
  ShieldCheck,
  Sun,
  Trash2,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import type { MenuItem, OutlookMessage } from '../../data/campusData';
import type { CafeteriaOrder } from '../../data/cafeteriaOrdersData';
import { FACULTY_GROUPS, TOTAL_FACULTY_STUDENTS } from '../../data/facultyGroupsData';
import { FACULTY_DOCTORS, FACULTY_TAS } from '../../data/facultyPortalData';
import type { RegisteredAccount } from '../../utils/authAccounts';
import { PortalSkeleton } from '../ui/PortalSkeleton';

const CampusMapView = lazy(() =>
  import('../campus/CampusMapView').then((m) => ({ default: m.CampusMapView }))
);

type AdminTab = 'overview' | 'users' | 'campus' | 'broadcast';
type UserDirectoryFilter = 'All' | 'Doctors' | 'TAs' | 'Registered';

interface AdminPortalProps {
  adminId: string;
  registeredAccount?: RegisteredAccount | null;
  registeredAccounts: RegisteredAccount[];
  onDeleteRegisteredAccount: (role: RegisteredAccount['role'], universityId: string) => void;
  cafeteriaMenu: MenuItem[];
  cafeteriaOrders: CafeteriaOrder[];
  studentOutlookMessages: OutlookMessage[];
  onSendStudentMessage: (msg: Omit<OutlookMessage, 'id' | 'time' | 'unread'>) => void;
  onSignOut: () => void;
}

export function AdminPortal({
  adminId,
  registeredAccount,
  registeredAccounts,
  onDeleteRegisteredAccount,
  cafeteriaMenu,
  cafeteriaOrders,
  studentOutlookMessages,
  onSendStudentMessage,
  onSignOut,
}: AdminPortalProps) {
  const { isDark, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [showMap, setShowMap] = useState(false);

  // Users directory filters
  const [userFilter, setUserFilter] = useState<UserDirectoryFilter>('All');
  const [userSearch, setUserSearch] = useState('');

  // Broadcast form
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState<OutlookMessage['category']>('Campus');
  const [sentFeedback, setSentFeedback] = useState(false);

  const adminName =
    registeredAccount && registeredAccount.role === 'Admin'
      ? registeredAccount.fullName
      : 'UEC System Administrator';

  const stats = useMemo(() => {
    const activeOrders = cafeteriaOrders.filter(
      (o) => o.status === 'Pending' || o.status === 'Preparing' || o.status === 'Ready'
    ).length;
    const cafeteriaRevenue = cafeteriaOrders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.total, 0);
    const availableMenu = cafeteriaMenu.filter((i) => i.available !== false).length;
    return {
      students: TOTAL_FACULTY_STUDENTS,
      faculty: FACULTY_DOCTORS.length + FACULTY_TAS.length,
      registered: registeredAccounts.length,
      activeOrders,
      cafeteriaRevenue,
      availableMenu,
    };
  }, [cafeteriaOrders, cafeteriaMenu, registeredAccounts.length]);

  const directoryRows = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    const list: {
      key: string;
      name: string;
      id: string;
      role: string;
      meta: string;
      email: string;
      removable?: RegisteredAccount;
    }[] = [];

    if (userFilter === 'All' || userFilter === 'Registered') {
      registeredAccounts.forEach((acc) => {
        list.push({
          key: `reg-${acc.role}-${acc.universityId}`,
          name: acc.fullName,
          id: acc.universityId,
          role: acc.role,
          meta: acc.faculty,
          email: acc.email,
          removable: acc,
        });
      });
    }

    if (userFilter === 'All' || userFilter === 'Doctors') {
      FACULTY_DOCTORS.forEach((doc) => {
        list.push({
          key: `doc-${doc.id}`,
          name: doc.name,
          id: doc.id,
          role: 'Doctor',
          meta: `${doc.courseCode} • ${doc.department}`,
          email: doc.email,
        });
      });
    }

    if (userFilter === 'All' || userFilter === 'TAs') {
      FACULTY_TAS.forEach((ta) => {
        list.push({
          key: `ta-${ta.id}`,
          name: ta.name,
          id: ta.id,
          role: 'Teaching Assistant',
          meta: `${ta.courseCode} • ${ta.department}`,
          email: ta.email,
        });
      });
    }

    if (!q) return list;
    return list.filter(
      (row) =>
        row.name.toLowerCase().includes(q) ||
        row.id.toLowerCase().includes(q) ||
        row.role.toLowerCase().includes(q) ||
        row.meta.toLowerCase().includes(q) ||
        row.email.toLowerCase().includes(q)
    );
  }, [userFilter, userSearch, registeredAccounts]);

  const handleBroadcastSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSubj = subject.trim();
    const cleanBody = body.trim();
    if (!cleanSubj || !cleanBody) return;

    onSendStudentMessage({
      sender: `UEC Administration (${adminName})`,
      senderEmail: 'admin@uec.edu.eg',
      subject: cleanSubj,
      preview: cleanBody.slice(0, 95),
      body: cleanBody,
      category,
    });
    setSubject('');
    setBody('');
    setSentFeedback(true);
    setTimeout(() => setSentFeedback(false), 3000);
  };

  if (showMap) {
    return (
      <Suspense fallback={<PortalSkeleton variant="subview" />}>
        <CampusMapView onBack={() => setShowMap(false)} />
      </Suspense>
    );
  }

  return (
    <div
      className="min-h-screen min-h-dvh w-full flex flex-col pb-24 transition-colors duration-200"
      style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
    >
      {/* Header */}
      <header
        className="relative px-5 pt-5 pb-6 rounded-b-[28px] overflow-hidden shadow-lg"
        style={{
          background: isDark
            ? 'linear-gradient(155deg, #0D1438 0%, #171D52 52%, #2B1859 100%)'
            : 'linear-gradient(155deg, #0E1B54 0%, #1D1F60 52%, #3B196C 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-12 w-48 h-48 rounded-full opacity-25"
          style={{
            background: 'radial-gradient(circle, #DFD0B8 0%, rgba(223,208,184,0) 70%)',
          }}
        />

        <div className="relative z-10 flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/assets/aistudio/uec_logo_official_d32b3238.png"
              alt="UEC"
              className="h-8 w-auto object-contain shrink-0"
            />
            <span
              className="px-2.5 py-1 rounded-full text-[10.5px] font-sans font-semibold tracking-wide inline-flex items-center gap-1 shrink-0"
              style={{
                backgroundColor: 'rgba(250, 238, 190, 0.2)',
                color: '#FAEEBE',
                border: '1px solid rgba(250, 238, 190, 0.36)',
              }}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin Portal
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="w-9 h-9 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4 text-[#FAEEBE]" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              className="w-9 h-9 rounded-full flex items-center justify-center bg-white/10 hover:bg-red-500/25 text-white transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="relative z-10">
          <p className="text-[11px] font-sans text-[#DFD0B8]/85 uppercase tracking-wider font-semibold">
            University Control Center • ID {adminId}
          </p>
          <h1 className="text-[22px] font-serif font-bold text-white leading-tight mt-0.5 truncate">
            {adminName}
          </h1>
          <p className="text-[11.5px] font-sans text-white/75 mt-1">
            Faculty of Computer Science &amp; Information Technology
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 pt-5 space-y-4">
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* KPI Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div
                className="rounded-[18px] p-4"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-sans font-semibold text-[var(--text-secondary)]">
                    Total Students
                  </span>
                  <GraduationCap className="w-4 h-4 text-[var(--text-accent)]" />
                </div>
                <p className="text-[24px] font-serif font-bold text-[var(--text-primary)] mt-1.5 tabular-nums leading-none">
                  {stats.students}
                </p>
                <p className="text-[10.5px] font-sans text-[var(--text-secondary)] mt-1">
                  Across {FACULTY_GROUPS.length} groups
                </p>
              </div>

              <div
                className="rounded-[18px] p-4"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-sans font-semibold text-[var(--text-secondary)]">
                    Faculty &amp; TAs
                  </span>
                  <BookOpen className="w-4 h-4 text-[var(--text-accent)]" />
                </div>
                <p className="text-[24px] font-serif font-bold text-[var(--text-primary)] mt-1.5 tabular-nums leading-none">
                  {stats.faculty}
                </p>
                <p className="text-[10.5px] font-sans text-[var(--text-secondary)] mt-1">
                  {FACULTY_DOCTORS.length} Doctors • {FACULTY_TAS.length} TAs
                </p>
              </div>

              <div
                className="rounded-[18px] p-4"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-sans font-semibold text-[var(--text-secondary)]">
                    Cafeteria Sales
                  </span>
                  <Banknote className="w-4 h-4 text-emerald-500" />
                </div>
                <p className="text-[22px] font-serif font-bold text-[var(--text-primary)] mt-1.5 tabular-nums leading-none">
                  {stats.cafeteriaRevenue} EGP
                </p>
                <p className="text-[10.5px] font-sans text-[var(--text-secondary)] mt-1">
                  {stats.activeOrders} active orders
                </p>
              </div>

              <div
                className="rounded-[18px] p-4"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-sans font-semibold text-[var(--text-secondary)]">
                    New Accounts
                  </span>
                  <Users className="w-4 h-4 text-[var(--text-accent)]" />
                </div>
                <p className="text-[24px] font-serif font-bold text-[var(--text-primary)] mt-1.5 tabular-nums leading-none">
                  {stats.registered}
                </p>
                <p className="text-[10.5px] font-sans text-[var(--text-secondary)] mt-1">
                  Self-registered users
                </p>
              </div>
            </div>

            {/* Quick Administrative Actions */}
            <div className="space-y-2.5">
              <p className="text-[11px] font-sans font-semibold uppercase tracking-[0.06em] text-[var(--text-accent-muted)] px-0.5">
                Quick Actions
              </p>

              {[
                {
                  title: 'Inspect 3D Campus Map',
                  subtitle: 'Explore the updated interactive UEC campus model',
                  icon: MapIcon,
                  onClick: () => setShowMap(true),
                },
                {
                  title: 'Manage Directory & Accounts',
                  subtitle: 'Review faculty, TAs, and newly registered accounts',
                  icon: Users,
                  onClick: () => setActiveTab('users'),
                },
                {
                  title: 'Send Campus Announcement',
                  subtitle: 'Broadcast directly to Student Outlook notifications',
                  icon: Megaphone,
                  onClick: () => setActiveTab('broadcast'),
                },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.title}
                    type="button"
                    onClick={action.onClick}
                    className="w-full text-left rounded-[16px] p-3.5 flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] transition-transform"
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      border: '1px solid var(--border-color)',
                      boxShadow: 'var(--shadow-card)',
                    }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: 'var(--bg-card-accent)',
                          color: 'var(--text-accent)',
                        }}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-sans font-bold text-[var(--text-primary)] truncate">
                          {action.title}
                        </p>
                        <p className="text-[11.5px] font-sans text-[var(--text-secondary)] truncate">
                          {action.subtitle}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[var(--text-accent-muted)] shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="space-y-3.5">
            <div
              className="h-[42px] rounded-[13px] px-3 flex items-center gap-2"
              style={{
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-color)',
              }}
            >
              <Search className="w-4 h-4 text-[var(--text-accent-muted)] shrink-0" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search by name, ID, role, or email..."
                className="w-full bg-transparent text-[13px] font-sans text-[var(--text-primary)] placeholder:text-[var(--text-placeholder)] focus:outline-none"
              />
              {userSearch && (
                <button
                  type="button"
                  onClick={() => setUserSearch('')}
                  className="text-[var(--text-secondary)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {(['All', 'Doctors', 'TAs', 'Registered'] as const).map((flt) => {
                const active = userFilter === flt;
                return (
                  <button
                    key={flt}
                    type="button"
                    onClick={() => setUserFilter(flt)}
                    className="h-[34px] px-3.5 rounded-full text-[11.5px] font-sans font-semibold whitespace-nowrap cursor-pointer shrink-0"
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--pill-active-bg)',
                            color: 'var(--pill-active-text)',
                          }
                        : {
                            backgroundColor: 'var(--bg-card)',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-secondary)',
                          }
                    }
                  >
                    {flt}
                  </button>
                );
              })}
            </div>

            {directoryRows.length === 0 ? (
              <div
                className="rounded-[18px] p-6 text-center space-y-1.5"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <Users className="w-6 h-6 mx-auto text-[var(--text-accent-muted)]" />
                <p className="text-[13.5px] font-sans font-semibold text-[var(--text-primary)]">
                  No matching accounts
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {directoryRows.map((row) => (
                  <div
                    key={row.key}
                    className="rounded-[16px] p-3.5 flex items-center justify-between gap-3"
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-[13.5px] font-sans font-bold text-[var(--text-primary)] truncate">
                          {row.name}
                        </p>
                        <span
                          className="px-2 py-0.5 rounded-full text-[10px] font-sans font-semibold shrink-0"
                          style={{
                            backgroundColor: 'var(--bg-card-accent)',
                            color: 'var(--text-accent)',
                          }}
                        >
                          {row.role}
                        </span>
                      </div>
                      <p className="text-[11.5px] font-sans text-[var(--text-secondary)] truncate mt-0.5">
                        ID {row.id} • {row.meta}
                      </p>
                      <p className="text-[11px] font-sans text-[var(--text-secondary)] opacity-80 truncate">
                        {row.email}
                      </p>
                    </div>

                    {row.removable && (
                      <button
                        type="button"
                        onClick={() =>
                          onDeleteRegisteredAccount(
                            row.removable!.role,
                            row.removable!.universityId
                          )
                        }
                        aria-label={`Remove account ${row.name}`}
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-red-400 hover:bg-red-500/15 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'campus' && (
          <div className="space-y-3.5">
            {/* 3D Map Launch Card */}
            <div
              className="rounded-[18px] p-4 space-y-3"
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-[14px] flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--bg-card-accent)',
                    color: 'var(--text-accent)',
                  }}
                >
                  <MapIcon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-[15px] font-serif font-bold text-[var(--text-primary)]">
                    Interactive 3D Campus Map
                  </h2>
                  <p className="text-[11.5px] font-sans text-[var(--text-secondary)]">
                    Updated UEC 3D model with 18 landmarks &amp; aerial angles
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowMap(true)}
                className="w-full h-[40px] rounded-[11px] font-sans font-semibold text-[13px] cursor-pointer"
                style={{
                  backgroundColor: 'var(--btn-primary-bg)',
                  color: 'var(--btn-primary-text)',
                }}
              >
                Open 3D Campus Map
              </button>
            </div>

            {/* Cafeteria Live Summary */}
            <div
              className="rounded-[18px] p-4 space-y-2.5"
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UtensilsCrossed className="w-4 h-4 text-[var(--text-accent)]" />
                  <h2 className="text-[14px] font-serif font-bold text-[var(--text-primary)]">
                    Cafeteria Operations
                  </h2>
                </div>
                <span className="text-[11px] font-sans font-semibold text-emerald-500">
                  {stats.availableMenu}/{cafeteriaMenu.length} In Stock
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                <div
                  className="rounded-[12px] p-2.5"
                  style={{ backgroundColor: 'var(--bg-input)' }}
                >
                  <p className="text-[16px] font-serif font-bold tabular-nums">
                    {cafeteriaOrders.length}
                  </p>
                  <p className="text-[10.5px] font-sans text-[var(--text-secondary)]">Orders</p>
                </div>
                <div
                  className="rounded-[12px] p-2.5"
                  style={{ backgroundColor: 'var(--bg-input)' }}
                >
                  <p className="text-[16px] font-serif font-bold tabular-nums text-amber-500">
                    {stats.activeOrders}
                  </p>
                  <p className="text-[10.5px] font-sans text-[var(--text-secondary)]">Active</p>
                </div>
                <div
                  className="rounded-[12px] p-2.5"
                  style={{ backgroundColor: 'var(--bg-input)' }}
                >
                  <p className="text-[15px] font-serif font-bold tabular-nums text-emerald-500">
                    {stats.cafeteriaRevenue}
                  </p>
                  <p className="text-[10.5px] font-sans text-[var(--text-secondary)]">EGP</p>
                </div>
              </div>
            </div>

            {/* Academic Groups */}
            <div
              className="rounded-[18px] p-4 space-y-2.5"
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[var(--text-accent)]" />
                <h2 className="text-[14px] font-serif font-bold text-[var(--text-primary)]">
                  Active Academic Groups
                </h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {FACULTY_GROUPS.map((grp) => (
                  <span
                    key={grp}
                    className="px-3 py-1 rounded-full text-[11.5px] font-sans font-semibold"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    Group {grp}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'broadcast' && (
          <div className="space-y-4">
            <form
              onSubmit={handleBroadcastSubmit}
              className="rounded-[18px] p-4 space-y-3"
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <h2 className="text-[15px] font-serif font-bold text-[var(--text-primary)]">
                Send Official Campus Notice
              </h2>

              <div className="flex items-center gap-1.5">
                {(['Campus', 'Academic', 'Events'] as const).map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className="h-[32px] px-3 rounded-full text-[11.5px] font-sans font-semibold cursor-pointer"
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--pill-active-bg)',
                              color: 'var(--pill-active-text)',
                            }
                          : {
                              backgroundColor: 'var(--bg-input)',
                              border: '1px solid var(--border-color)',
                              color: 'var(--text-secondary)',
                            }
                      }
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Announcement subject..."
                required
                className="w-full h-[42px] px-3 rounded-[11px] text-[13px] font-sans focus:outline-none"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-primary)',
                }}
              />

              <textarea
                rows={4}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write official notice to deliver to student notifications..."
                required
                className="w-full p-3 rounded-[11px] text-[13px] font-sans focus:outline-none resize-none"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-primary)',
                }}
              />

              {sentFeedback && (
                <div className="flex items-center gap-2 text-[12px] font-sans font-semibold text-emerald-500">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Announcement delivered to student Outlook inbox.</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full h-[42px] rounded-[11px] font-sans font-semibold text-[13px] inline-flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  backgroundColor: 'var(--btn-primary-bg)',
                  color: 'var(--btn-primary-text)',
                }}
              >
                <Send className="w-4 h-4" />
                Send Broadcast
              </button>
            </form>

            {/* Recent Notices */}
            <div className="space-y-2">
              <p className="text-[11px] font-sans font-semibold uppercase tracking-[0.06em] text-[var(--text-accent-muted)] px-0.5">
                Recent Student Inbox Notices ({studentOutlookMessages.length})
              </p>
              {studentOutlookMessages.slice(0, 5).map((msg) => (
                <div
                  key={msg.id}
                  className="rounded-[15px] p-3.5 space-y-1"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[13px] font-sans font-bold text-[var(--text-primary)] truncate">
                      {msg.subject}
                    </p>
                    <span className="text-[10.5px] font-sans text-[var(--text-secondary)] shrink-0">
                      {msg.time}
                    </span>
                  </div>
                  <p className="text-[11.5px] font-sans text-[var(--text-secondary)] line-clamp-2">
                    {msg.preview}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav
        aria-label="Admin portal navigation"
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40 px-2.5 pt-2 pb-[calc(env(safe-area-inset-bottom)+10px)]"
        style={{
          backgroundColor: 'var(--nav-bg)',
          boxShadow: 'var(--nav-shadow)',
          borderTop: '1px solid var(--border-color)',
        }}
      >
        <div className="grid grid-cols-4 gap-1">
          {[
            { id: 'overview' as const, label: 'Overview', icon: LayoutDashboard },
            { id: 'users' as const, label: 'Users', icon: Users },
            { id: 'campus' as const, label: 'Campus', icon: Building2 },
            { id: 'broadcast' as const, label: 'Broadcast', icon: Megaphone },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className="relative flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-[14px] transition-all cursor-pointer"
                style={{
                  backgroundColor: isActive ? 'var(--nav-active-bg)' : 'transparent',
                  color: isActive ? 'var(--nav-active-text)' : 'var(--nav-inactive-text)',
                }}
              >
                <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.1 : 1.75} />
                <span className="text-[10.5px] font-sans font-semibold leading-none">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
