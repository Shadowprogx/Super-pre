import { CAFETERIA_MENU, MenuItem } from './campusData';

export type CafeteriaOrderStatus =
  | 'Pending'
  | 'Preparing'
  | 'Ready'
  | 'Completed'
  | 'Cancelled';

export interface CafeteriaOrderLine {
  id: string;
  name: string;
  price: number;
  qty: number;
}

export interface CafeteriaOrder {
  id: string;
  orderNumber: string;
  studentId: string;
  studentName: string;
  phoneNumber: string;
  items: CafeteriaOrderLine[];
  total: number;
  note: string;
  status: CafeteriaOrderStatus;
  createdAt: string;
  idCardVerified: boolean;
}

const ORDERS_STORAGE_KEY = 'uec-life-cafeteria-orders-v1';
const MENU_STORAGE_KEY = 'uec-life-cafeteria-menu-v1';

export const INITIAL_CAFETERIA_ORDERS: CafeteriaOrder[] = [
  {
    id: 'ord-101',
    orderNumber: 'UEC-482',
    studentId: '26100477',
    studentName: 'Shady Walid Taha',
    phoneNumber: '+20 100 458 2910',
    items: [
      { id: 'caf-3', name: 'Savory Chicken Crepe', price: 85, qty: 1 },
      { id: 'caf-7', name: 'Iced Latte', price: 55, qty: 1 },
    ],
    total: 140,
    note: 'Extra garlic sauce please',
    status: 'Pending',
    createdAt: '2 mins ago',
    idCardVerified: true,
  },
  {
    id: 'ord-102',
    orderNumber: 'UEC-479',
    studentId: '26100312',
    studentName: 'Omar Hassan El-Masry',
    phoneNumber: '+20 109 842 1134',
    items: [
      { id: 'caf-4', name: 'Grilled Cheese Sandwich', price: 45, qty: 2 },
      { id: 'caf-5', name: 'Crispy French Fries', price: 35, qty: 1 },
      { id: 'caf-10', name: 'Twist Sparkling Soda', price: 20, qty: 1 },
    ],
    total: 145,
    note: 'No pickles',
    status: 'Preparing',
    createdAt: '8 mins ago',
    idCardVerified: true,
  },
  {
    id: 'ord-103',
    orderNumber: 'UEC-474',
    studentId: '26100519',
    studentName: 'Mariam Khaled Nabil',
    phoneNumber: '+20 112 309 4481',
    items: [
      { id: 'caf-9', name: 'Iced Matcha Latte', price: 65, qty: 1 },
      { id: 'caf-1', name: 'Chocolate Biscuits', price: 20, qty: 1 },
    ],
    total: 85,
    note: 'Light ice',
    status: 'Ready',
    createdAt: '14 mins ago',
    idCardVerified: true,
  },
  {
    id: 'ord-104',
    orderNumber: 'UEC-468',
    studentId: '26100194',
    studentName: 'Youssef Tarek Samir',
    phoneNumber: '+20 106 712 9083',
    items: [
      { id: 'caf-8', name: 'Iced Mocha', price: 60, qty: 1 },
      { id: 'caf-13', name: 'Mineral Water', price: 10, qty: 1 },
    ],
    total: 70,
    note: '',
    status: 'Completed',
    createdAt: '32 mins ago',
    idCardVerified: true,
  },
];

export function loadCafeteriaOrders(): CafeteriaOrder[] {
  if (typeof window === 'undefined') return INITIAL_CAFETERIA_ORDERS;
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return INITIAL_CAFETERIA_ORDERS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_CAFETERIA_ORDERS;
    return parsed as CafeteriaOrder[];
  } catch {
    return INITIAL_CAFETERIA_ORDERS;
  }
}

export function persistCafeteriaOrders(orders: CafeteriaOrder[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage errors cleanly
  }
}

export function loadCafeteriaMenu(): MenuItem[] {
  if (typeof window === 'undefined') {
    return CAFETERIA_MENU.map((item) => ({ ...item, available: item.available ?? true }));
  }
  try {
    const raw = window.localStorage.getItem(MENU_STORAGE_KEY);
    if (!raw) {
      return CAFETERIA_MENU.map((item) => ({ ...item, available: item.available ?? true }));
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return CAFETERIA_MENU.map((item) => ({ ...item, available: item.available ?? true }));
    }
    return parsed as MenuItem[];
  } catch {
    return CAFETERIA_MENU.map((item) => ({ ...item, available: item.available ?? true }));
  }
}

export function persistCafeteriaMenu(items: MenuItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors cleanly
  }
}
