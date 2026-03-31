export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  dineInPrice: number;
  image: string;
  categoryId: string;
  available: boolean;
  popular: boolean;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  order: number;
  visible: boolean;
}

export interface DeliveryZone {
  id: string;
  name: string;
  price: number;
}

export interface WorkingHours {
  day: string;
  open: string;
  close: string;
  isOpen: boolean;
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
  notes: string;
}

export type OrderType = 'delivery' | 'pickup' | 'dine-in';

export interface StoreSettings {
  cafeName: string;
  cafeNameEn: string;
  logo: string;
  coverImage: string;
  description: string;
  whatsappNumber: string;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  isOpen: boolean;
  password: string;
  currency: string;
  deliveryZones: DeliveryZone[];
  workingHours: WorkingHours[];
  socialMedia: {
    instagram: string;
    facebook: string;
    twitter: string;
    tiktok: string;
  };
  githubRepo: string;
  githubToken: string;
  enableDineIn: boolean;
  enableDelivery: boolean;
  enablePickup: boolean;
}

export interface StoreData {
  settings: StoreSettings;
  categories: Category[];
  items: MenuItem[];
  lastSync: string;
}
