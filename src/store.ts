import { StoreData, StoreSettings, Category, MenuItem, DeliveryZone, WorkingHours } from './types';

const DEFAULT_WORKING_HOURS: WorkingHours[] = [
  { day: 'السبت', open: '08:00', close: '23:00', isOpen: true },
  { day: 'الأحد', open: '08:00', close: '23:00', isOpen: true },
  { day: 'الإثنين', open: '08:00', close: '23:00', isOpen: true },
  { day: 'الثلاثاء', open: '08:00', close: '23:00', isOpen: true },
  { day: 'الأربعاء', open: '08:00', close: '23:00', isOpen: true },
  { day: 'الخميس', open: '08:00', close: '00:00', isOpen: true },
  { day: 'الجمعة', open: '14:00', close: '00:00', isOpen: true },
];

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'القهوة الساخنة', icon: '☕', order: 1, visible: true },
  { id: 'cat-2', name: 'القهوة الباردة', icon: '🧊', order: 2, visible: true },
  { id: 'cat-3', name: 'العصائر الطازجة', icon: '🍹', order: 3, visible: true },
  { id: 'cat-4', name: 'الموهيتو', icon: '🍃', order: 4, visible: true },
  { id: 'cat-5', name: 'الميلك شيك', icon: '🥤', order: 5, visible: true },
  { id: 'cat-6', name: 'الحلويات', icon: '🍰', order: 6, visible: true },
  { id: 'cat-7', name: 'المعجنات', icon: '🥐', order: 7, visible: true },
];

const DEFAULT_ITEMS: MenuItem[] = [
  { id: 'item-1', name: 'إسبريسو', description: 'قهوة إسبريسو إيطالية أصلية', price: 8, dineInPrice: 10, image: './images/espresso.jpg', categoryId: 'cat-1', available: true, popular: true },
  { id: 'item-2', name: 'كابتشينو', description: 'كابتشينو كريمي مع رغوة الحليب', price: 12, dineInPrice: 15, image: './images/cappuccino.jpg', categoryId: 'cat-1', available: true, popular: true },
  { id: 'item-3', name: 'لاتيه', description: 'لاتيه ناعم مع الحليب المبخر', price: 12, dineInPrice: 15, image: '', categoryId: 'cat-1', available: true, popular: false },
  { id: 'item-4', name: 'موكا', description: 'قهوة بالشوكولاتة الفاخرة', price: 15, dineInPrice: 18, image: '', categoryId: 'cat-1', available: true, popular: true },
  { id: 'item-5', name: 'آيس لاتيه', description: 'لاتيه مثلج منعش', price: 15, dineInPrice: 18, image: './images/iced-latte.jpg', categoryId: 'cat-2', available: true, popular: true },
  { id: 'item-6', name: 'آيس موكا', description: 'موكا مثلج بالشوكولاتة', price: 18, dineInPrice: 20, image: '', categoryId: 'cat-2', available: true, popular: false },
  { id: 'item-7', name: 'كولد برو', description: 'قهوة باردة مخمرة لـ 12 ساعة', price: 15, dineInPrice: 18, image: '', categoryId: 'cat-2', available: true, popular: false },
  { id: 'item-8', name: 'عصير برتقال', description: 'عصير برتقال طازج 100%', price: 10, dineInPrice: 12, image: '', categoryId: 'cat-3', available: true, popular: false },
  { id: 'item-9', name: 'عصير مانجو', description: 'عصير مانجو طبيعي', price: 12, dineInPrice: 15, image: '', categoryId: 'cat-3', available: true, popular: true },
  { id: 'item-10', name: 'موهيتو كلاسيك', description: 'موهيتو بالليمون والنعناع', price: 15, dineInPrice: 18, image: './images/mojito.jpg', categoryId: 'cat-4', available: true, popular: true },
  { id: 'item-11', name: 'موهيتو فراولة', description: 'موهيتو بالفراولة الطازجة', price: 18, dineInPrice: 20, image: '', categoryId: 'cat-4', available: true, popular: false },
  { id: 'item-12', name: 'ميلك شيك أوريو', description: 'ميلك شيك بسكويت أوريو', price: 20, dineInPrice: 23, image: './images/milkshake.jpg', categoryId: 'cat-5', available: true, popular: true },
  { id: 'item-13', name: 'تشيز كيك', description: 'تشيز كيك كلاسيكي', price: 15, dineInPrice: 18, image: './images/cheesecake.jpg', categoryId: 'cat-6', available: true, popular: true },
  { id: 'item-14', name: 'كرواسون', description: 'كرواسون طازج بالزبدة', price: 8, dineInPrice: 10, image: '', categoryId: 'cat-7', available: true, popular: false },
];

const DEFAULT_DELIVERY_ZONES: DeliveryZone[] = [
  { id: 'zone-1', name: 'المنطقة القريبة (0-3 كم)', price: 5 },
  { id: 'zone-2', name: 'المنطقة المتوسطة (3-7 كم)', price: 10 },
  { id: 'zone-3', name: 'المنطقة البعيدة (7+ كم)', price: 15 },
];

const DEFAULT_SETTINGS: StoreSettings = {
  cafeName: 'كافي صول',
  cafeNameEn: 'Café Soul',
  logo: './images/logo.jpg',
  coverImage: './images/cover.jpg',
  description: 'نقدم لكم أجود أنواع القهوة والمشروبات في أجواء مميزة',
  whatsappNumber: '218',
  primaryColor: '#8B5E3C',
  secondaryColor: '#D4A574',
  backgroundColor: '#f5f0eb',
  textColor: '#2d1810',
  isOpen: true,
  password: 'admin123',
  currency: 'د.ل',
  deliveryZones: DEFAULT_DELIVERY_ZONES,
  workingHours: DEFAULT_WORKING_HOURS,
  socialMedia: {
    instagram: '',
    facebook: '',
    twitter: '',
    tiktok: '',
  },
  githubRepo: '',
  githubToken: '',
  enableDineIn: true,
  enableDelivery: true,
  enablePickup: true,
};

const STORAGE_KEY = 'cafe-soul-data';

export function getDefaultData(): StoreData {
  return {
    settings: { ...DEFAULT_SETTINGS },
    categories: [...DEFAULT_CATEGORIES],
    items: [...DEFAULT_ITEMS],
    lastSync: new Date().toISOString(),
  };
}

export function loadStore(): StoreData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as StoreData;
      // Merge with defaults for any missing fields
      return {
        settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
        categories: parsed.categories || DEFAULT_CATEGORIES,
        items: parsed.items || DEFAULT_ITEMS,
        lastSync: parsed.lastSync || new Date().toISOString(),
      };
    }
  } catch (e) {
    console.error('Failed to load store:', e);
  }
  return getDefaultData();
}

export function saveStore(data: StoreData): void {
  try {
    data.lastSync = new Date().toISOString();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Failed to save store:', e);
  }
}

export function generateId(): string {
  return 'id-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
}

export function exportData(data: StoreData): string {
  return JSON.stringify(data, null, 2);
}

export function importData(jsonString: string): StoreData | null {
  try {
    const parsed = JSON.parse(jsonString);
    if (parsed.settings && parsed.categories && parsed.items) {
      return parsed as StoreData;
    }
  } catch (e) {
    console.error('Failed to import data:', e);
  }
  return null;
}
