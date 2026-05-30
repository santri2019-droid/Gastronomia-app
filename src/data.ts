/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MenuItem, Order, PaymentConfig } from './types';

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  // Pastas Premium
  {
    id: 'pasta-1',
    name: 'Lasagna della Casa',
    description: 'Capas de pasta casera, boloñesa de tres carnes cocida por 6 horas, bechamel artesanal y abundante queso Parmigiano Gratinado.',
    price: 9800,
    category: 'pastas',
    image: 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?auto=format&fit=crop&q=80&w=600',
    available: true,
    isByWeight: false,
    estimatedWeightGrams: 550
  },
  {
    id: 'pasta-2',
    name: 'Sorrentinos di Zucca',
    description: 'Sorrentinos rellenos de calabaza asada caramelizada con amaretto y mozzarella fina, servidos con salsa de manteca de salvia y nueces.',
    price: 8900,
    category: 'pastas',
    image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&q=80&w=600',
    available: true,
    isByWeight: false,
    estimatedWeightGrams: 400
  },
  // Minutas
  {
    id: 'minuta-1',
    name: 'Cotoletta Napoletana',
    description: 'Milanesa premium de bife de chorizo tiernizado con doble rebozado, cubierta con salsa pomodoro de la casa, jamón cocido natural y queso mozzarella gratinado al soplete.',
    price: 11500,
    category: 'minutas',
    image: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&q=80&w=600',
    available: true,
    isByWeight: false,
    estimatedWeightGrams: 600
  },
  {
    id: 'minuta-2',
    name: 'Tortilla Española con Chorizo Colorado',
    description: 'Tortilla de papas clásica, jugosa por dentro (babe), cocida con cebollas caramelizadas, chorizo colorado de campo y aceite de oliva virgen extra.',
    price: 7600,
    category: 'minutas',
    image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&q=80&w=600',
    available: true,
    isByWeight: false,
    estimatedWeightGrams: 700
  },
  // Comida por Peso (Raciones Buffet Gourmet)
  {
    id: 'peso-1',
    name: 'Berenjenas a la Parmigiana (Por peso)',
    description: 'Milhojas de berenjenas tiernas asadas, pomodoro, queso albahaca y mozzarella hilada. Ideal para armar tu ración por peso.',
    price: 1400, // Cada 100g
    category: 'comida-peso',
    image: 'https://images.unsplash.com/photo-1625938146369-adc83368bda7?auto=format&fit=crop&q=80&w=600',
    available: true,
    isByWeight: true,
    estimatedWeightGrams: 250
  },
  {
    id: 'peso-2',
    name: 'Pollo de Campo al Limone y Hierbas (Por peso)',
    description: 'Supremas e inglesas de pollo orgánico marinadas en ralladura de limón, ajo, romero y tomillo fresco de nuestra huerta.',
    price: 1200, // Cada 100g
    category: 'comida-peso',
    image: 'https://images.unsplash.com/photo-1598103442097-8b743e2b90c5?auto=format&fit=crop&q=80&w=600',
    available: true,
    isByWeight: true,
    estimatedWeightGrams: 300
  },
  {
    id: 'peso-3',
    name: 'Matambre Arrollado Artesanal (Por peso)',
    description: 'Matambre relleno de provolone, panceta ahumada, zanahoria, huevo cocido y pimientos asados. Envuelto con maestría romana.',
    price: 1700, // Cada 100g
    category: 'comida-peso',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=600',
    available: true,
    isByWeight: true,
    estimatedWeightGrams: 200
  },
  // Postres
  {
    id: 'postre-1',
    name: 'Tiramisú al Mascarpone',
    description: 'Clásico postre italiano con vainillas caseras embebidas en café espresso fuerte, licor Amaretto di Saronno y crema de mascarpone genuino italiano veteada con cacao belga.',
    price: 5200,
    category: 'postres',
    image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&q=80&w=600',
    available: true,
    isByWeight: false,
    estimatedWeightGrams: 180
  },
  {
    id: 'postre-2',
    name: 'Cannoli Siciliani (Par)',
    description: 'Dos tubos crujientes de masa frita aromatizada con vino Marsala, rellenos al instante de ricota fresca de oveja hilada, pistachos picados y chispas de chocolate.',
    price: 4900,
    category: 'postres',
    image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&q=80&w=600',
    available: true,
    isByWeight: false,
    estimatedWeightGrams: 150
  },
  // Bebidas
  {
    id: 'bebida-1',
    name: 'Chianti Classico DOCG (Media botella)',
    description: 'Vino tinto toscano elegante, notas a frutos rojos y maderas nobles. Perfecto maridaje para nuestras pastas y carnes.',
    price: 9500,
    category: 'bebidas',
    image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&q=80&w=600',
    available: true,
    isByWeight: false
  },
  {
    id: 'bebida-2',
    name: 'Limonada de Albahaca y Limón',
    description: 'Preparada al momento con jugo de limones orgánicos, almíbar simple, agua mineralizada y hojas tiernas de albahaca fresca machacadas.',
    price: 3200,
    category: 'bebidas',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&q=80&w=600',
    available: true,
    isByWeight: false
  }
];

export const DEFAULT_PAYMENT_CONFIG: PaymentConfig = {
  alias: 'atelier.corigliano.mp',
  cbu: '0000003100098374829304',
  bankName: 'Banco Galicia',
  mpAccount: 'pagos@ateliercorigliano.com',
  deliveryFee: 1500,
  weightCategoryPricePer100g: 1350 // Default weight-food standard price if not custom configured
};

export const SEED_ORDERS: Order[] = [
  {
    id: 'COR-8291',
    clientName: 'Alejandro Rossi',
    clientPhone: '+54 11 5903-8283',
    clientAddress: 'Av. Libertador 3200, Piso 8, Palermo',
    paymentMethod: 'transfer',
    deliveryType: 'delivery',
    items: [
      { menuItemId: 'pasta-1', name: 'Lasagna della Casa', price: 9800, quantity: 1, isByWeight: false },
      { menuItemId: 'postre-1', name: 'Tiramisú al Mascarpone', price: 5200, quantity: 1, isByWeight: false },
      { menuItemId: 'bebida-2', name: 'Limonada de Albahaca y Limón', price: 3200, quantity: 1, isByWeight: false }
    ],
    subtotal: 18200,
    deliveryFee: 1500,
    total: 19700,
    status: 'delivered',
    createdAt: '2026-05-28T21:15:00Z',
    driverId: 'mariano.delivery',
    driverCommission: 450,
    paymentDetailsConfirmed: true
  },
  {
    id: 'COR-4938',
    clientName: 'Sofía Santoro',
    clientPhone: '+54 11 6283-9912',
    clientAddress: 'Humboldt 1530, Palermo Soho',
    paymentMethod: 'cash',
    deliveryType: 'delivery',
    items: [
      { menuItemId: 'minuta-1', name: 'Cotoletta Napoletana', price: 11500, quantity: 1, isByWeight: false },
      { menuItemId: 'peso-1', name: 'Berenjenas a la Parmigiana (Por peso)', price: 1400, quantity: 1, isByWeight: true, weightGrams: 350 },
      { menuItemId: 'postre-2', name: 'Cannoli Siciliani (Par)', price: 4900, quantity: 1, isByWeight: false }
    ],
    subtotal: 21300, // 11500 + (1.4 * 350 = 4900) + 4900 = 21300
    deliveryFee: 1500,
    total: 22800,
    status: 'delivered',
    createdAt: '2026-05-29T12:30:00Z',
    driverId: 'mariano.delivery',
    driverCommission: 450,
    paymentDetailsConfirmed: true
  },
  {
    id: 'COR-1102',
    clientName: 'Bautista Marrone',
    clientPhone: '+54 11 4982-1022',
    clientAddress: 'Gorriti 4800',
    paymentMethod: 'card_pos',
    deliveryType: 'takeaway',
    items: [
      { menuItemId: 'minuta-2', name: 'Tortilla Española con Chorizo Colorado', price: 7600, quantity: 1, isByWeight: false },
      { menuItemId: 'bebida-1', name: 'Chianti Classico DOCG (Media botella)', price: 9500, quantity: 1, isByWeight: false }
    ],
    subtotal: 17100,
    deliveryFee: 0,
    total: 17100,
    status: 'delivered',
    createdAt: '2026-05-29T13:05:00Z',
    paymentDetailsConfirmed: true
  },
  {
    id: 'COR-0912',
    clientName: 'Milagros Cucinotta',
    clientPhone: '+54 11 3844-0192',
    clientAddress: 'Av. Coronel Díaz 2410, Recoleta',
    paymentMethod: 'transfer',
    deliveryType: 'delivery',
    items: [
      { menuItemId: 'peso-3', name: 'Matambre Arrollado Artesanal (Por peso)', price: 1700, quantity: 1, isByWeight: true, weightGrams: 450 },
      { menuItemId: 'pasta-2', name: 'Sorrentinos di Zucca', price: 8900, quantity: 1, isByWeight: false }
    ],
    subtotal: 16550, // (17 * 450 / 100 = 7650) + 8900
    deliveryFee: 1500,
    total: 18050,
    status: 'cooking',
    createdAt: '2026-05-29T18:20:00Z',
    driverId: 'valentino.reparto',
    driverCommission: 450,
    paymentDetailsConfirmed: false
  },
  {
    id: 'COR-0913',
    clientName: 'Federico Spinelli',
    clientPhone: '+54 11 5022-8374',
    clientAddress: 'Malabia 2100',
    paymentMethod: 'cash',
    deliveryType: 'delivery',
    items: [
      { menuItemId: 'pasta-1', name: 'Lasagna della Casa', price: 9800, quantity: 2, isByWeight: false },
      { menuItemId: 'postre-1', name: 'Tiramisú al Mascarpone', price: 5200, quantity: 1, isByWeight: false }
    ],
    subtotal: 24800,
    deliveryFee: 1500,
    total: 26300,
    status: 'pending',
    createdAt: '2026-05-29T18:35:00Z'
  },
  {
    id: 'COR-0914',
    clientName: 'Gabriela Forte',
    clientPhone: '+54 11 6112-9022',
    clientAddress: 'Scalabrini Ortiz 1944, Palermo',
    paymentMethod: 'card_pos',
    deliveryType: 'delivery',
    items: [
      { menuItemId: 'minuta-1', name: 'Cotoletta Napoletana', price: 11500, quantity: 1, isByWeight: false },
      { menuItemId: 'postre-2', name: 'Cannoli Siciliani (Par)', price: 4900, quantity: 1, isByWeight: false }
    ],
    subtotal: 16400,
    deliveryFee: 1500,
    total: 17900,
    status: 'on-the-way',
    createdAt: '2026-05-29T18:05:00Z',
    driverId: 'valentino.reparto',
    driverCommission: 450,
    paymentDetailsConfirmed: true
  }
];

export const MOCK_DRIVERS = [
  { name: 'Valentino Reparto', email: 'valentino.reparto', commissionRate: 15 },
  { name: 'Mariano Delivery', email: 'mariano.delivery', commissionRate: 15 },
  { name: 'Facundo Envíos', email: 'facundo.envios', commissionRate: 15 }
];
