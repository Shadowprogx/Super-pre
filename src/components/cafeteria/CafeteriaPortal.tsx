import { useMemo, useState } from 'react';
import {
  BadgeCheck,
  Banknote,
  CheckCircle2,
  ChefHat,
  ClipboardList,
  Clock,
  LayoutDashboard,
  LogOut,
  Minus,
  Moon,
  Phone,
  Plus,
  Search,
  Sun,
  UtensilsCrossed,
  X,
  XCircle,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import type { CafeteriaCategory, MenuItem } from '../../data/campusData';
import type { CafeteriaOrder, CafeteriaOrderStatus } from '../../data/cafeteriaOrdersData';
import type { RegisteredAccount } from '../../utils/authAccounts';

type CafeteriaPortalTab = 'orders' | 'menu' | 'overview';
type OrderFilter = 'Active' | 'Pending' | 'Preparing' | 'Ready' | 'History';

interface CafeteriaPortalProps {
  staffId: string;
  registeredAccount?: RegisteredAccount | null;
  menuItems: MenuItem[];
  orders: CafeteriaOrder[];
  onUpdateOrderStatus: (orderId: string, status: CafeteriaOrderStatus) => void;
  onToggleMenuItemAvailability: (itemId: string) => void;
  onUpdateMenuItemPrice: (itemId: string, nextPrice: number) => void;
  onAddMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  onSignOut: () => void;
}

const CATEGORIES: CafeteriaCategory[] = [
  'All',
  'Hot Meals',
  'Sandwiches',
  'Beverages',
  'Snacks',
];

const ORDER_FILTERS: OrderFilter[] = ['Active', 'Pending', 'Preparing', 'Ready', 'History'];

const STATUS_BADGE_STYLES: Record<
  CafeteriaOrderStatus,
  { bg: string; color: string; border: string; label: string }
> = {
  Pending: {
    bg: 'rgba(245, 158, 11, 0.16)',
    color: '#F59E0B',
    border: '1px solid rgba(245, 158, 11, 0.35)',
    label: 'New Order',
  },
  Preparing: {
    bg: 'rgba(59, 130, 246, 0.16)',
    color: '#60A5FA',
    border: '1px solid rgba(59, 130, 246, 0.35)',
    label: 'Preparing',
  },
  Ready: {
    bg: 'rgba(16, 185, 129, 0.16)',
    color: '#34D399',
    border: '1px solid rgba(16, 185, 129, 0.35)',
    label: 'Ready for Pickup',
  },
  Completed: {
    bg: 'rgba(148, 163, 184, 0.16)',
    color: '#94A3B8',
    border: '1px solid rgba(148, 163, 184, 0.3)',
    label: 'Picked Up',
  },
  Cancelled: {
    bg: 'rgba(239, 68, 68, 0.16)',
    color: '#F87171',
    border: '1px solid rgba(239, 68, 68, 0.32)',
    label: 'Cancelled',
  },
};

export function CafeteriaPortal({
  staffId,
  registeredAccount,
  menuItems,
  orders,
  onUpdateOrderStatus,
  onToggleMenuItemAvailability,
  onUpdateMenuItemPrice,
  onAddMenuItem,
  onSignOut,
}: CafeteriaPortalProps) {
  const { isDark, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<CafeteriaPortalTab>('orders');
  const [orderFilter, setOrderFilter] = useState<OrderFilter>('Active');
  const [menuCategory, setMenuCategory] = useState<CafeteriaCategory>('All');
  const [menuSearch, setMenuSearch] = useState('');
  const [counterStatus, setCounterStatus] = useState<'Open' | 'Busy' | 'Break'>('Open');
  const [showAddForm, setShowAddForm] = useState(false);

  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('45');
  const [newCalories, setNewCalories] = useState('280');
  const [newCategory, setNewCategory] =
    useState<Exclude<CafeteriaCategory, 'All'>>('Hot Meals');
  const [newDesc, setNewDesc] = useState('');
  const [addError, setAddError] = useState<string | null>(null);

  const staffName =
    registeredAccount && registeredAccount.role === 'Cafeteria'
      ? registeredAccount.fullName
      : 'UEC Cafeteria Desk';

  const stats = useMemo(() => {
    const pending = orders.filter((o) => o.status === 'Pending').length;
    const preparing = orders.filter((o) => o.status === 'Preparing').length;
    const ready = orders.filter((o) => o.status === 'Ready').length;
    const revenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.total, 0);
    const availableCount = menuItems.filter((i) => i.available !== false).length;
    return {
      totalOrders: orders.length,
      activeOrders: pending + preparing + ready,
      pending,
      preparing,
      ready,
      revenue,
      availableCount,
    };
  }, [orders, menuItems]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'Active') {
      return orders.filter(
        (o) => o.status === 'Pending' || o.status === 'Preparing' || o.status === 'Ready'
      );
    }
    if (orderFilter === 'History') {
      return orders.filter((o) => o.status === 'Completed' || o.status === 'Cancelled');
    }
    return orders.filter((o) => o.status === orderFilter);
  }, [orders, orderFilter]);

  const filteredMenu = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCat = menuCategory === 'All' || item.category === menuCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [menuItems, menuCategory, menuSearch]);

  const handleCreateMenuItem = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = newName.trim();
    const parsedPrice = Number.parseFloat(newPrice);
    const parsedCals = Number.parseInt(newCalories, 10);
    if (cleanedName.length < 2) {
      setAddError('Enter an item name (at least 2 characters).');
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setAddError('Enter a valid price in EGP.');
      return;
    }
    const fallbackImage =
      menuItems.find((m) => m.category === newCategory)?.image || menuItems[0]?.image || '';

    onAddMenuItem({
      name: cleanedName,
      price: Math.round(parsedPrice),
      calories: Number.isNaN(parsedCals) ? 250 : Math.max(0, parsedCals),
      category: newCategory,
      description: newDesc.trim() || 'Freshly prepared daily at UEC Main Cafeteria.',
      image: fallbackImage,
      available: true,
    });
    setNewName('');
    setNewPrice('45');
    setNewCalories('280');
    setNewDesc('');
    setAddError(null);
    setShowAddForm(false);
  };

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
            ? 'linear-gradient(155deg, #101742 0%, #231D54 55%, #3C244A 100%)'
            : 'linear-gradient(155deg, #152154 0%, #28205D 55%, #462652 100%)',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-12 w-48 h-48 rounded-full opacity-25"
          style={{
            background: 'radial-gradient(circle, #FAEEBE 0%, rgba(250,238,190,0) 70%)',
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
              className="px-2.5 py-1 rounded-full text-[10.5px] font-sans font-semibold tracking-wide shrink-0"
              style={{
                backgroundColor: 'rgba(250, 238, 190, 0.2)',
                color: '#FAEEBE',
                border: '1px solid rgba(250, 238, 190, 0.36)',
              }}
            >
              Cafeteria Portal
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

        <div className="relative z-10 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-sans text-[#DFD0B8]/85 uppercase tracking-wider font-semibold">
              Main Food Court • ID {staffId}
            </p>
            <h1 className="text-[22px] font-serif font-bold text-white leading-tight mt-0.5 truncate">
              {staffName}
            </h1>
          </div>

          <button
            type="button"
            onClick={() =>
              setCounterStatus((prev) =>
                prev === 'Open' ? 'Busy' : prev === 'Busy' ? 'Break' : 'Open'
              )
            }
            className="px-3 py-1.5 rounded-xl text-[11px] font-sans font-semibold cursor-pointer shrink-0 transition-transform active:scale-95"
            style={{
              backgroundColor:
                counterStatus === 'Open'
                  ? 'rgba(16, 185, 129, 0.22)'
                  : counterStatus === 'Busy'
                    ? 'rgba(245, 158, 11, 0.24)'
                    : 'rgba(239, 68, 68, 0.22)',
              color:
                counterStatus === 'Open'
                  ? '#6EE7B7'
                  : counterStatus === 'Busy'
                    ? '#FCD34D'
                    : '#FCA5A5',
              border: '1px solid rgba(255,255,255,0.18)',
            }}
          >
            Counter: {counterStatus}
          </button>
        </div>
      </header>

      {/* Body */}
      <main className="flex-1 px-4 pt-5 space-y-4">
        {activeTab === 'orders' && (
          <div className="space-y-3.5">
            {/* Compact Live Counters */}
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { label: 'New', value: stats.pending, accent: '#F59E0B' },
                { label: 'Preparing', value: stats.preparing, accent: '#60A5FA' },
                { label: 'Ready', value: stats.ready, accent: '#34D399' },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-[16px] p-3 text-center"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <p
                    className="text-[22px] font-serif font-bold leading-none tabular-nums"
                    style={{ color: kpi.accent }}
                  >
                    {kpi.value}
                  </p>
                  <p className="text-[11px] font-sans font-semibold text-[var(--text-secondary)] mt-1">
                    {kpi.label}
                  </p>
                </div>
              ))}
            </div>

            {/* Order Status Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {ORDER_FILTERS.map((flt) => {
                const active = orderFilter === flt;
                return (
                  <button
                    key={flt}
                    type="button"
                    onClick={() => setOrderFilter(flt)}
                    className="h-[34px] px-3.5 rounded-full text-[11.5px] font-sans font-semibold whitespace-nowrap cursor-pointer transition-all shrink-0"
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

            {/* Orders Queue */}
            {filteredOrders.length === 0 ? (
              <div
                className="rounded-[18px] p-6 text-center space-y-2"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <ClipboardList className="w-6 h-6 mx-auto text-[var(--text-accent-muted)]" />
                <p className="text-[14px] font-sans font-semibold text-[var(--text-primary)]">
                  No orders in {orderFilter}
                </p>
                <p className="text-[12px] font-sans text-[var(--text-secondary)]">
                  New student cafeteria orders will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map((order) => {
                  const badge = STATUS_BADGE_STYLES[order.status];
                  return (
                    <div
                      key={order.id}
                      className="rounded-[18px] p-4 space-y-3"
                      style={{
                        backgroundColor: 'var(--bg-card)',
                        border: '1px solid var(--border-color)',
                        boxShadow: 'var(--shadow-card)',
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[15px] font-serif font-bold text-[var(--text-primary)] tabular-nums">
                              {order.orderNumber}
                            </span>
                            {order.idCardVerified && (
                              <span className="inline-flex items-center gap-1 text-[10.5px] font-sans font-semibold text-emerald-500">
                                <BadgeCheck className="w-3.5 h-3.5" />
                                ID Verified
                              </span>
                            )}
                          </div>
                          <p className="text-[12px] font-sans font-medium text-[var(--text-primary)] mt-0.5 truncate">
                            {order.studentName} • ID {order.studentId}
                          </p>
                          <div className="flex items-center gap-3 mt-0.5 text-[11px] font-sans text-[var(--text-secondary)]">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {order.createdAt}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {order.phoneNumber}
                            </span>
                          </div>
                        </div>

                        <span
                          className="px-2.5 py-1 rounded-full text-[10.5px] font-sans font-bold shrink-0"
                          style={{
                            backgroundColor: badge.bg,
                            color: badge.color,
                            border: badge.border,
                          }}
                        >
                          {badge.label}
                        </span>
                      </div>

                      {/* Order Items */}
                      <div
                        className="rounded-[12px] p-3 space-y-1.5"
                        style={{
                          backgroundColor: 'var(--bg-input)',
                          border: '1px solid var(--border-color)',
                        }}
                      >
                        {order.items.map((line) => (
                          <div
                            key={`${order.id}-${line.id}`}
                            className="flex items-center justify-between gap-2 text-[12.5px] font-sans"
                          >
                            <span className="text-[var(--text-primary)]">
                              <strong className="tabular-nums text-[var(--text-accent)]">
                                {line.qty}×
                              </strong>{' '}
                              {line.name}
                            </span>
                            <span className="text-[var(--text-secondary)] font-semibold tabular-nums shrink-0">
                              {line.price * line.qty} EGP
                            </span>
                          </div>
                        ))}
                        <div className="pt-1.5 mt-1.5 border-t border-[var(--border-color)] flex items-center justify-between text-[13px] font-sans font-bold">
                          <span>Cash on Pickup</span>
                          <span className="text-[var(--text-accent)] tabular-nums">
                            {order.total} EGP
                          </span>
                        </div>
                      </div>

                      {order.note && (
                        <p className="text-[11.5px] font-sans text-[var(--text-secondary)] italic px-1">
                          Note: “{order.note}”
                        </p>
                      )}

                      {/* Status Action Controls */}
                      {order.status !== 'Completed' && order.status !== 'Cancelled' && (
                        <div className="flex items-center gap-2 pt-0.5">
                          {order.status === 'Pending' && (
                            <button
                              type="button"
                              onClick={() => onUpdateOrderStatus(order.id, 'Preparing')}
                              className="flex-1 h-[38px] rounded-[11px] font-sans font-semibold text-[12.5px] inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
                              style={{
                                backgroundColor: 'var(--btn-primary-bg)',
                                color: 'var(--btn-primary-text)',
                              }}
                            >
                              <ChefHat className="w-4 h-4" />
                              Start Preparing
                            </button>
                          )}
                          {order.status === 'Preparing' && (
                            <button
                              type="button"
                              onClick={() => onUpdateOrderStatus(order.id, 'Ready')}
                              className="flex-1 h-[38px] rounded-[11px] bg-emerald-600 text-white font-sans font-semibold text-[12.5px] inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              Mark Ready
                            </button>
                          )}
                          {order.status === 'Ready' && (
                            <button
                              type="button"
                              onClick={() => onUpdateOrderStatus(order.id, 'Completed')}
                              className="flex-1 h-[38px] rounded-[11px] bg-emerald-600 text-white font-sans font-semibold text-[12.5px] inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              Confirm Pickup
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onUpdateOrderStatus(order.id, 'Cancelled')}
                            aria-label="Cancel order"
                            className="h-[38px] px-3 rounded-[11px] text-[12px] font-sans font-semibold text-red-400 inline-flex items-center justify-center gap-1 cursor-pointer"
                            style={{
                              backgroundColor: 'rgba(239, 68, 68, 0.12)',
                              border: '1px solid rgba(239, 68, 68, 0.25)',
                            }}
                          >
                            <XCircle className="w-4 h-4" />
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'menu' && (
          <div className="space-y-3.5">
            {/* Search & Add Button */}
            <div className="flex items-center gap-2">
              <div
                className="flex-1 h-[42px] rounded-[13px] px-3 flex items-center gap-2"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <Search className="w-4 h-4 text-[var(--text-accent-muted)] shrink-0" />
                <input
                  type="text"
                  value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                  placeholder="Search menu items..."
                  className="w-full bg-transparent text-[13px] font-sans text-[var(--text-primary)] placeholder:text-[var(--text-placeholder)] focus:outline-none"
                />
                {menuSearch && (
                  <button
                    type="button"
                    onClick={() => setMenuSearch('')}
                    className="text-[var(--text-secondary)] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="h-[42px] px-3.5 rounded-[13px] font-sans font-semibold text-[12.5px] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                style={{
                  backgroundColor: 'var(--btn-primary-bg)',
                  color: 'var(--btn-primary-text)',
                }}
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>

            {/* Add New Menu Item Form */}
            {showAddForm && (
              <form
                onSubmit={handleCreateMenuItem}
                className="rounded-[18px] p-4 space-y-3"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-[14px] font-serif font-bold text-[var(--text-primary)]">
                    Add New Menu Item
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="text-[var(--text-secondary)] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Item Name (e.g. Chicken Shawarma Wrap)"
                  className="w-full h-[40px] px-3 rounded-[10px] text-[13px] font-sans focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-color)',
                    color: 'var(--text-primary)',
                  }}
                />

                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="number"
                    min="1"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="Price (EGP)"
                    className="h-[40px] px-3 rounded-[10px] text-[13px] font-sans focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-primary)',
                    }}
                  />
                  <input
                    type="number"
                    min="0"
                    value={newCalories}
                    onChange={(e) => setNewCalories(e.target.value)}
                    placeholder="Calories"
                    className="h-[40px] px-3 rounded-[10px] text-[13px] font-sans focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-primary)',
                    }}
                  />
                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as Exclude<CafeteriaCategory, 'All'>)
                    }
                    className="h-[40px] px-2 rounded-[10px] text-[12px] font-sans focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <option value="Hot Meals">Hot Meals</option>
                    <option value="Sandwiches">Sandwiches</option>
                    <option value="Beverages">Beverages</option>
                    <option value="Snacks">Snacks</option>
                  </select>
                </div>

                <input
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Short description (optional)"
                  className="w-full h-[40px] px-3 rounded-[10px] text-[13px] font-sans focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-color)',
                    color: 'var(--text-primary)',
                  }}
                />

                {addError && (
                  <p className="text-[12px] font-sans text-red-400 font-medium">{addError}</p>
                )}

                <button
                  type="submit"
                  className="w-full h-[40px] rounded-[10px] font-sans font-semibold text-[13px] cursor-pointer"
                  style={{
                    backgroundColor: 'var(--btn-primary-bg)',
                    color: 'var(--btn-primary-text)',
                  }}
                >
                  Save to Student Menu
                </button>
              </form>
            )}

            {/* Category Filter */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {CATEGORIES.map((cat) => {
                const active = menuCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setMenuCategory(cat)}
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
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Menu List */}
            <div className="space-y-2.5">
              {filteredMenu.map((item) => {
                const isAvailable = item.available !== false;
                return (
                  <div
                    key={item.id}
                    className="rounded-[16px] p-3 flex items-center gap-3"
                    style={{
                      backgroundColor: 'var(--bg-card)',
                      border: '1px solid var(--border-color)',
                      opacity: isAvailable ? 1 : 0.72,
                    }}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-14 h-14 rounded-[12px] object-cover shrink-0 bg-black/10"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[13.5px] font-sans font-bold text-[var(--text-primary)] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] font-sans text-[var(--text-secondary)]">
                        {item.category} • {item.calories} kcal
                      </p>

                      <div className="flex items-center justify-between gap-2 mt-2">
                        {/* Price stepper */}
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateMenuItemPrice(item.id, Math.max(5, item.price - 5))
                            }
                            aria-label={`Decrease price of ${item.name}`}
                            className="w-6 h-6 rounded-md flex items-center justify-center cursor-pointer"
                            style={{
                              backgroundColor: 'var(--bg-input)',
                              border: '1px solid var(--border-color)',
                            }}
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-[12.5px] font-sans font-bold text-[var(--text-accent)] tabular-nums min-w-[54px] text-center">
                            {item.price} EGP
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateMenuItemPrice(item.id, item.price + 5)}
                            aria-label={`Increase price of ${item.name}`}
                            className="w-6 h-6 rounded-md flex items-center justify-center cursor-pointer"
                            style={{
                              backgroundColor: 'var(--bg-input)',
                              border: '1px solid var(--border-color)',
                            }}
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Availability toggle */}
                        <button
                          type="button"
                          onClick={() => onToggleMenuItemAvailability(item.id)}
                          className="px-2.5 py-1 rounded-full text-[10.5px] font-sans font-bold cursor-pointer"
                          style={
                            isAvailable
                              ? {
                                  backgroundColor: 'rgba(16, 185, 129, 0.16)',
                                  color: '#10B981',
                                  border: '1px solid rgba(16, 185, 129, 0.35)',
                                }
                              : {
                                  backgroundColor: 'rgba(239, 68, 68, 0.14)',
                                  color: '#EF4444',
                                  border: '1px solid rgba(239, 68, 68, 0.3)',
                                }
                          }
                        >
                          {isAvailable ? 'In Stock' : 'Sold Out'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'overview' && (
          <div className="space-y-4">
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
                    Today&apos;s Revenue
                  </span>
                  <Banknote className="w-4 h-4 text-emerald-500" />
                </div>
                <p className="text-[22px] font-serif font-bold text-[var(--text-primary)] mt-1.5 tabular-nums">
                  {stats.revenue} EGP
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
                    Total Orders
                  </span>
                  <ClipboardList className="w-4 h-4 text-[var(--text-accent)]" />
                </div>
                <p className="text-[22px] font-serif font-bold text-[var(--text-primary)] mt-1.5 tabular-nums">
                  {stats.totalOrders}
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
                    Active Queue
                  </span>
                  <ChefHat className="w-4 h-4 text-amber-500" />
                </div>
                <p className="text-[22px] font-serif font-bold text-[var(--text-primary)] mt-1.5 tabular-nums">
                  {stats.activeOrders}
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
                    Menu In Stock
                  </span>
                  <UtensilsCrossed className="w-4 h-4 text-[var(--text-accent)]" />
                </div>
                <p className="text-[22px] font-serif font-bold text-[var(--text-primary)] mt-1.5 tabular-nums">
                  {stats.availableCount}/{menuItems.length}
                </p>
              </div>
            </div>

            {/* Category Stock Summary */}
            <div
              className="rounded-[18px] p-4 space-y-3"
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <h2 className="text-[14px] font-serif font-bold text-[var(--text-primary)]">
                Menu Availability by Category
              </h2>
              <div className="space-y-2.5">
                {CATEGORIES.filter((c) => c !== 'All').map((cat) => {
                  const total = menuItems.filter((i) => i.category === cat).length;
                  const avail = menuItems.filter(
                    (i) => i.category === cat && i.available !== false
                  ).length;
                  const pct = total > 0 ? Math.round((avail / total) * 100) : 0;
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex items-center justify-between text-[12px] font-sans">
                        <span className="font-semibold text-[var(--text-primary)]">{cat}</span>
                        <span className="text-[var(--text-secondary)] tabular-nums">
                          {avail}/{total} available
                        </span>
                      </div>
                      <div className="h-2 rounded-full overflow-hidden bg-black/10 dark:bg-white/10">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: 'var(--btn-primary-bg)',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav
        aria-label="Cafeteria portal navigation"
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-40 px-2.5 pt-2 pb-[calc(env(safe-area-inset-bottom)+10px)]"
        style={{
          backgroundColor: 'var(--nav-bg)',
          boxShadow: 'var(--nav-shadow)',
          borderTop: '1px solid var(--border-color)',
        }}
      >
        <div className="grid grid-cols-3 gap-1">
          {[
            {
              id: 'orders' as const,
              label: 'Orders',
              icon: ClipboardList,
              badge: stats.activeOrders > 0 ? stats.activeOrders : undefined,
            },
            { id: 'menu' as const, label: 'Menu', icon: UtensilsCrossed },
            { id: 'overview' as const, label: 'Overview', icon: LayoutDashboard },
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
                <div className="relative">
                  <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.1 : 1.75} />
                  {item.badge !== undefined && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#D97706] text-white text-[9.5px] font-bold flex items-center justify-center tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </div>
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
