export type Category = {
  id: string;
  name: string;
  slug: string;
  kannadaName?: string;
  image?: string;
  imagePresentation?: 'food' | 'package' | 'package-scene';
};
export type Variant = {
  label?: string;
  sku: string;
  weightGrams: number;
  pricePaise: number;
  currency: string;
  inStock: boolean;
};
export type Product = {
  id: string;
  name: string;
  slug: string;
  category: string;
  images: string[];
  variants: Variant[];
  kannadaName?: string;
  description?: string;
  ingredients?: string[];
  allergens?: string[];
  imagePresentation?: 'food' | 'package' | 'package-scene';
  imageNote?: string;
};

const shirtCategories = new Set(['tshirts', 'regular-tshirt', 'full-sleeve']);
export function isShirtCategory(category: string) {
  return shirtCategories.has(category);
}

export function hasShirtPhoto(product: Product) {
  return isShirtCategory(product.category) && Boolean(product.images[0]);
}

export type Customer = {
  id: string;
  name: string;
  email: string;
  role?: 'customer' | 'admin';
  guest?: boolean;
  phone?: string;
};
export type CartInput = { sku: string; quantity: number };
export type CartItem = CartInput & {
  name?: string;
  productSlug?: string;
  weightGrams?: number;
  variantLabel?: string;
  unitPricePaise: number | null;
  lineTotalPaise: number | null;
  available: boolean;
  issue: string | null;
};
export type Cart = {
  revision: number;
  currency: string;
  items: CartItem[];
  subtotalPaise: number | null;
  canCheckout: boolean;
};
export type Address = {
  id: string;
  name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  stateCode: string;
  postalCode: string;
  country: string;
};
export type Totals = {
  currency: string;
  subtotalPaise: number;
  discountPaise?: number;
  couponCode?: string;
  shippingPaise: number;
  totalPaise: number;
  pricingMode: string;
};
export type Quote = {
  cartRevision: number;
  address: Omit<Address, 'id'>;
  items: CartItem[];
  totals: Totals;
  quoteFingerprint: string;
  paymentAvailable: boolean;
};
export type Order = {
  orderId: string;
  checkoutId: string;
  status: string;
  paymentStatus: string;
  fulfillmentStatus: string;
  carrier?: string;
  trackingNumber?: string;
  contactEmail?: string;
  address: Omit<Address, 'id'>;
  items: CartItem[];
  totals: Totals;
  createdAt: string;
};
export type Checkout = {
  checkoutId: string;
  orderId: string;
  status: string;
  expiresAt: string;
  paymentAvailable: boolean;
  order: Order;
};
export const money = (paise: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: paise % 100 ? 2 : 0,
  }).format(paise / 100);
export const weight = (code: number) =>
  ({ 1: 'One size', 2: 'S', 3: 'M', 4: 'L', 5: 'XL', 6: 'XXL', 750: '750 ml' })[code] ??
  `${code} g`;
export const variantLabel = (v: { label?: string; variantLabel?: string; weightGrams?: number }) =>
  v.label || v.variantLabel || weight(v.weightGrams ?? 1);
export const categorySlugs = [
  'tshirts',
  'full-sleeve',
  'regular-tshirt',
  'fridge-magnets',
  'key-chains',
  'caps',
  'water-bottles',
];
export const categoryNames = [
  'T-shirts',
  'Full sleeve',
  'Regular T-shirts',
  'Fridge magnets',
  'Key chains',
  'Caps',
  'Water bottles',
];
