/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Role = 'owner' | 'employee' | 'driver' | 'client';

export type Category = 'minutas' | 'pastas' | 'comida-peso' | 'bebidas' | 'postres';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number; // For 'comida-peso', this is price per 100g. Others are price per unit.
  category: Category;
  image: string;
  available: boolean;
  isByWeight: boolean;
  estimatedWeightGrams?: number; // suggested weight for portion
  date?: string; // Target date for this dish (YYYY-MM-DD format), optional or default to today's date
}

export interface CartItem {
  id: string;
  menuItem: MenuItem;
  quantity: number;
  selectedWeightGrams?: number; // only for isByWeight (comida-peso)
  notes?: string;
}

export interface Order {
  id: string;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  paymentMethod: 'cash' | 'transfer' | 'card_pos';
  deliveryType: 'delivery' | 'takeaway';
  items: {
    menuItemId: string;
    name: string;
    price: number;
    quantity: number;
    isByWeight: boolean;
    weightGrams?: number;
    notes?: string;
  }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: 'pending' | 'cooking' | 'on-the-way' | 'delivered' | 'cancelled';
  createdAt: string;
  driverId?: string; // assigned repartidor
  driverCommission?: number; // commission for this delivery if any
  paymentDetailsConfirmed?: boolean; // verified transfer
  paymentProof?: string; // attached receipt transfer/voucher image (base64 encoded)
}

export interface UserSession {
  email: string;
  name: string;
  role: Role;
  commissionRate?: number; // delivery fee commission percentage for drivers (e.g. 10%)
}

export interface PaymentConfig {
  alias: string;
  cbu: string;
  bankName: string;
  mpAccount: string;
  deliveryFee: number;
  weightCategoryPricePer100g: number; // universal price per 100g for buffet Comida por peso
}

export interface ClientProfile {
  name: string;
  phone: string;
  address: string;
  frequentOrdersCount: number;
}
