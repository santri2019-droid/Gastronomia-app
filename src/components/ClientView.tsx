/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { MenuItem, CartItem, Order, Category, PaymentConfig } from '../types';
import { ShoppingBag, ChevronRight, Check, Plus, Minus, Info, Trash2, CheckCircle2, Clock, MapPin, Phone, User, Receipt, CreditCard, DollarSign } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ClientViewProps {
  menuItems: MenuItem[];
  paymentConfig: PaymentConfig;
  onSubmitOrder: (orderData: Omit<Order, 'id' | 'createdAt' | 'status'>) => void;
  activeOrders: Order[];
}

export default function ClientView({ menuItems, paymentConfig, onSubmitOrder, activeOrders }: ClientViewProps) {
  const [activeCategory, setActiveCategory] = useState<Category | 'all'>('all');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedWeightItem, setSelectedWeightItem] = useState<MenuItem | null>(null);
  const [weightValue, setWeightValue] = useState<number>(300); // Default grams slider
  const [weightNotes, setWeightNotes] = useState<string>('');
  
  // Checkout states
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'transfer' | 'card_pos'>('cash');
  const [deliveryType, setDeliveryType] = useState<'delivery' | 'takeaway'>('delivery');
  const [orderConfirmed, setOrderConfirmed] = useState<string | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [paymentProof, setPaymentProof] = useState<string>('');
  const [paymentProofName, setPaymentProofName] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPaymentProofName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPaymentProof(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Filter items
  const filteredItems = activeCategory === 'all' 
    ? menuItems.filter(item => item.available)
    : menuItems.filter(item => item.available && item.category === activeCategory);

  // Add standard unit item
  const addToCart = (item: MenuItem, notes = '') => {
    if (item.isByWeight) {
      setSelectedWeightItem(item);
      setWeightValue(item.estimatedWeightGrams || 300);
      setWeightNotes('');
      return;
    }

    setCart(prev => {
      const existing = prev.find(i => i.menuItem.id === item.id);
      if (existing) {
        return prev.map(i => i.menuItem.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { id: `${item.id}-${Date.now()}`, menuItem: item, quantity: 1, notes }];
    });
  };

  // Add weight-based item
  const confirmWeightItemAddition = () => {
    if (!selectedWeightItem) return;
    const key = `${selectedWeightItem.id}-${weightValue}-${Date.now()}`;
    setCart(prev => [
      ...prev,
      {
        id: key,
        menuItem: selectedWeightItem,
        quantity: 1,
        selectedWeightGrams: weightValue,
        notes: weightNotes
      }
    ]);
    setSelectedWeightItem(null);
  };

  const updateQuantity = (id: string, change: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const result = item.quantity + change;
        return result > 0 ? { ...item, quantity: result } : null;
      }
      return item;
    }).filter(Boolean) as CartItem[]);
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  // Subtotal calculation
  const subtotal = cart.reduce((acc, item) => {
    if (item.selectedWeightGrams) {
      // Price for weights is: price-per-100g * (grams / 100)
      const itemCost = item.menuItem.price * (item.selectedWeightGrams / 100);
      return acc + (itemCost * item.quantity);
    }
    return acc + (item.menuItem.price * item.quantity);
  }, 0);

  const deliveryFee = deliveryType === 'delivery' ? paymentConfig.deliveryFee : 0;
  const total = subtotal + deliveryFee;

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError(null);
    if (!clientName.trim() || !clientPhone.trim() || (deliveryType === 'delivery' && !clientAddress.trim())) {
      setCheckoutError('Por favor complete todos los datos requeridos para la entrega.');
      return;
    }

    const compiledItems = cart.map(item => ({
      menuItemId: item.menuItem.id,
      name: item.selectedWeightGrams 
        ? `${item.menuItem.name} (${item.selectedWeightGrams}g)`
        : item.menuItem.name,
      price: item.selectedWeightGrams 
        ? Math.round(item.menuItem.price * (item.selectedWeightGrams / 100))
        : item.menuItem.price,
      quantity: item.quantity,
      isByWeight: !!item.selectedWeightGrams,
      weightGrams: item.selectedWeightGrams,
      notes: item.notes
    }));

    onSubmitOrder({
      clientName,
      clientPhone,
      clientAddress: deliveryType === 'delivery' ? clientAddress : 'Retiro en Atelier',
      paymentMethod,
      deliveryType,
      items: compiledItems,
      subtotal,
      deliveryFee,
      total,
      paymentProof: paymentMethod === 'transfer' && paymentProof ? paymentProof : undefined
    });

    setCart([]);
    setIsCheckingOut(false);
    setPaymentProof('');
    setPaymentProofName('');
    // Track the latest created order for status
    setOrderConfirmed(clientName);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-[#faf6f0]">
      {/* Menu / Selection Module */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-[#1e1c1a] border border-[#faf6f0]/10 rounded-xl p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#d32f2f]/5 rounded-full blur-3xl" />
          <h1 className="font-sans text-3xl font-semibold tracking-tight text-[#faf6f0] flex items-center gap-2">
            Atelier Corigliano
            <span className="text-xs font-mono uppercase tracking-widest px-2 py-0.5 rounded bg-[#d32f2f]/20 text-[#d32f2f] border border-[#d32f2f]/30">
              Rotisería d'Autore
            </span>
          </h1>
          <p className="text-sm text-[#a39b94] mt-1 max-w-xl">
            Fundada en el corazón culinario. Platillos de cantina clásica, pastas enrolladas a mano y preparaciones al peso elaboradas diariamente con ingredientes de estación.
          </p>

          {/* Quick Active Order Status Tracker */}
          {orderConfirmed && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-4 border border-[#2e7d32]/30 bg-[#2e7d32]/5 rounded-lg flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-[#2e7d32] animate-ping" />
                <div>
                  <h4 className="text-xs font-semibold text-[#faf6f0] font-sans">¡Tu pedido ha sido despachado a la cocina!</h4>
                  <p className="text-xs text-[#a39b94]">Puedes monitorear el progreso en el Panel de Cocina arriba.</p>
                </div>
              </div>
              <button 
                onClick={() => setOrderConfirmed(null)}
                className="text-xs font-mono text-[#d32f2f] hover:underline"
              >
                Entendido
              </button>
            </motion.div>
          )}
        </div>

        {/* Categories Bar */}
        <div className="flex flex-wrap gap-2 pb-1 border-b border-[#faf6f0]/5">
          {[
            { id: 'all', label: 'Todo el Menú' },
            { id: 'pastas', label: 'Pastas de la Casa' },
            { id: 'minutas', label: 'Minutas Al Plato' },
            { id: 'comida-peso', label: 'Rotisería por Peso' },
            { id: 'bebidas', label: 'Bebidas & Elíxires' },
            { id: 'postres', label: 'Postres Artesanales' }
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id as Category | 'all')}
              className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                activeCategory === cat.id
                  ? 'bg-[#d32f2f] text-white shadow-md shadow-[#d32f2f]/10'
                  : 'bg-[#1e1c1a] text-[#a39b94] border border-[#faf6f0]/5 hover:bg-[#262320]/80'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredItems.map(item => (
            <div 
              key={item.id} 
              className="bg-[#1e1c1a] border border-[#faf6f0]/5 rounded-xl overflow-hidden hover:border-[#faf6f0]/10 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 overflow-hidden bg-[#262320]">
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1e1c1a] via-transparent to-transparent" />
                  
                  {item.isByWeight ? (
                    <span className="absolute top-3 left-3 bg-[#2e7d32] text-white text-[10px] font-mono tracking-wider uppercase px-2 py-0.5 rounded font-bold">
                      Por Peso
                    </span>
                  ) : (
                    <span className="absolute top-3 left-3 bg-[#d32f2f] text-white text-[10px] font-mono tracking-wider uppercase px-2 py-0.5 rounded font-bold">
                      Unidad / Porción
                    </span>
                  )}
                </div>

                <div className="p-4 space-y-1.5">
                  <h3 className="font-sans text-base font-semibold text-[#faf6f0]">{item.name}</h3>
                  <p className="text-xs text-[#a39b94] leading-relaxed line-clamp-2">{item.description}</p>
                </div>
              </div>

              <div className="p-4 pt-0 flex items-center justify-between mt-auto">
                <div>
                  <span className="text-xs text-[#a39b94] font-mono block">
                    {item.isByWeight ? 'Precio cada 100g' : 'Valor porción'}
                  </span>
                  <span className="text-lg font-mono font-bold text-[#faf6f0]">
                    ${item.price.toLocaleString('es-AR')}
                  </span>
                </div>
                
                <button
                  onClick={() => addToCart(item)}
                  className="bg-[#d32f2f] hover:bg-[#b71c1c] text-white text-xs font-semibold px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Agregar
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cart & Checkout Module */}
      <div className="lg:col-span-1">
        <div className="bg-[#1e1c1a] border border-[#faf6f0]/10 rounded-xl p-6 sticky top-6 space-y-6">
          <div className="flex items-center justify-between border-b border-[#faf6f0]/15 pb-4">
            <h2 className="font-sans text-lg font-semibold flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#d32f2f]" />
              Tu Canasta
            </h2>
            <span className="text-xs font-mono px-2 py-1 bg-[#faf6f0]/5 text-[#faf6f0] rounded-full">
              {cart.reduce((ct, item) => ct + item.quantity, 0)} items
            </span>
          </div>

          {/* Cart Empty */}
          {cart.length === 0 && !isCheckingOut && (
            <div className="py-12 text-center space-y-3">
              <div className="w-12 h-12 bg-[#faf6f0]/5 rounded-full flex items-center justify-center mx-auto text-[#a39b94]">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <p className="text-sm text-[#a39b94]">Aún no seleccionó delicias culinarias.</p>
              <p className="text-xs text-[#text-muted] px-4">Utiliza los botones de agregar del menú semanal o configura una ración buffet por peso.</p>
            </div>
          )}

          {/* Cart Items List */}
          {cart.length > 0 && !isCheckingOut && (
            <div className="space-y-4">
              <div className="max-h-64 overflow-y-auto pr-1 space-y-3 scrollbar-thin">
                {cart.map(item => {
                  const isWeight = !!item.selectedWeightGrams;
                  const itemPrice = isWeight 
                    ? item.menuItem.price * (item.selectedWeightGrams! / 100)
                    : item.menuItem.price;

                  return (
                    <div 
                      key={item.id} 
                      className="p-3 bg-[#262320] border border-[#faf6f0]/5 rounded-lg flex gap-3 relative"
                    >
                      <div className="flex-1 space-y-1">
                        <div className="flex items-start justify-between">
                          <h4 className="text-xs font-bold text-[#faf6f0] max-w-[130px] line-clamp-1">{item.menuItem.name}</h4>
                          <button 
                            onClick={() => removeFromCart(item.id)}
                            className="text-[#a39b94] hover:text-[#d32f2f] transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        
                        {isWeight && (
                          <span className="text-[10px] font-mono px-1.5 py-0.5 bg-[#2e7d32]/20 text-[#2e7d32] border border-[#2e7d32]/30 rounded uppercase">
                            Fracción: {item.selectedWeightGrams}g
                          </span>
                        )}

                        {item.notes && (
                          <p className="text-[10px] italic text-[#a39b94]">Obs: {item.notes}</p>
                        )}

                        <div className="flex items-center justify-between pt-1">
                          <span className="text-xs font-mono text-[#faf6f0] font-semibold">
                            ${(itemPrice * item.quantity).toLocaleString('es-AR')}
                          </span>

                          <div className="flex items-center gap-2 bg-[#1e1c1a] border border-[#faf6f0]/5 rounded-md px-1.5 py-0.5">
                            <button 
                              onClick={() => updateQuantity(item.id, -1)}
                              className="text-[#a39b94] hover:text-[#faf6f0]"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs font-mono w-4 text-center">{item.quantity}</span>
                            <button 
                              onClick={() => updateQuantity(item.id, 1)}
                              className="text-[#a39b94] hover:text-[#faf6f0]"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Delivery method selection */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#faf6f0]/10">
                <button
                  type="button"
                  onClick={() => setDeliveryType('delivery')}
                  className={`py-2 px-3 rounded-lg text-xs font-medium border transition-all ${
                    deliveryType === 'delivery'
                      ? 'border-[#d32f2f] bg-[#d32f2f]/10 text-white'
                      : 'border-[#faf6f0]/5 bg-[#262320] text-[#a39b94] hover:text-[#faf6f0]'
                  }`}
                >
                  Envío a Domicilio
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryType('takeaway')}
                  className={`py-2 px-3 rounded-lg text-xs font-medium border transition-all ${
                    deliveryType === 'takeaway'
                      ? 'border-[#d32f2f] bg-[#d32f2f]/10 text-white'
                      : 'border-[#faf6f0]/5 bg-[#262320] text-[#a39b94] hover:text-[#faf6f0]'
                  }`}
                >
                  Take Away / Retiro
                </button>
              </div>

              {/* Totals Section */}
              <div className="space-y-2 border-t border-[#faf6f0]/10 pt-4 font-mono text-xs">
                <div className="flex justify-between text-[#a39b94]">
                  <span>Subtotal Comida:</span>
                  <span>${subtotal.toLocaleString('es-AR')}</span>
                </div>
                {deliveryType === 'delivery' && (
                  <div className="flex justify-between text-[#a39b94]">
                    <span>Costo Delivery:</span>
                    <span>${deliveryFee.toLocaleString('es-AR')}</span>
                  </div>
                )}
                <div className="flex justify-between text-base text-[#faf6f0] font-bold border-t border-[#faf6f0]/5 pt-2">
                  <span>Total Neto:</span>
                  <span>${total.toLocaleString('es-AR')}</span>
                </div>
              </div>

              <button
                onClick={() => setIsCheckingOut(true)}
                className="w-full bg-[#d32f2f] hover:bg-[#b71c1c] text-white py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all mt-4"
              >
                Completar Pedido
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Checkout Info Form */}
          {isCheckingOut && (
            <form onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#faf6f0]/10 pb-2">
                <h3 className="text-xs font-mono tracking-wider uppercase text-[#a39b94]">Datos de Entrega</h3>
                <button 
                  type="button"
                  onClick={() => setIsCheckingOut(false)}
                  className="text-xs text-[#d32f2f] hover:underline"
                >
                  Volver
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-[#a39b94] uppercase">Nombre Completo</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 w-4 h-4 text-[#a39b94]" />
                  <input
                    type="text"
                    required
                    placeholder="Ej. Bruno Corigliano"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full bg-[#262320] border border-[#faf6f0]/10 rounded-lg py-2 pl-9 pr-4 text-xs text-[#faf6f0] placeholder-[#a39b94]/50 focus:outline-none focus:border-[#d32f2f]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-[#a39b94] uppercase">WhatsApp de Contacto</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 w-4 h-4 text-[#a39b94]" />
                  <input
                    type="tel"
                    required
                    placeholder="Ej. +54 9 11 3847-9201"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    className="w-full bg-[#262320] border border-[#faf6f0]/10 rounded-lg py-2 pl-9 pr-4 text-xs text-[#faf6f0] placeholder-[#a39b94]/50 focus:outline-none focus:border-[#d32f2f]"
                  />
                </div>
              </div>

              {deliveryType === 'delivery' && (
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-[#a39b94] uppercase">Dirección de Envío</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-[#a39b94]" />
                    <input
                      type="text"
                      required
                      placeholder="Ej. Av. Alvear 1920, Recoleta"
                      value={clientAddress}
                      onChange={(e) => setClientAddress(e.target.value)}
                      className="w-full bg-[#262320] border border-[#faf6f0]/10 rounded-lg py-2 pl-9 pr-4 text-xs text-[#faf6f0] placeholder-[#a39b94]/50 focus:outline-none focus:border-[#d32f2f]"
                    />
                  </div>
                </div>
              )}

              {/* Payment Method Selector */}
              <div className="space-y-2 pt-2">
                <label className="text-[10px] font-mono text-[#a39b94] uppercase block">Medio de Pago</label>
                <div className="grid grid-cols-1 gap-2">
                  <label className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer transition-all ${
                    paymentMethod === 'cash'
                      ? 'border-[#d32f2f] bg-[#d32f2f]/5'
                      : 'border-[#faf6f0]/5 bg-[#262320]'
                  }`}>
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-[#2e7d32]" />
                      <span className="text-xs font-medium">Efectivo al recibir</span>
                    </div>
                    <input
                      type="radio"
                      name="payment_method"
                      checked={paymentMethod === 'cash'}
                      onChange={() => setPaymentMethod('cash')}
                      className="accent-[#d32f2f]"
                    />
                  </label>

                  <label className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer transition-all ${
                    paymentMethod === 'transfer'
                      ? 'border-[#d32f2f] bg-[#d32f2f]/5'
                      : 'border-[#faf6f0]/5 bg-[#262320]'
                  }`}>
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-[#d32f2f]" />
                      <div>
                        <span className="text-xs font-medium block">Transferencia Bancaria</span>
                        <span className="text-[10px] text-[#a39b94] block mt-0.5">Efectuar al Alias: {paymentConfig.alias}</span>
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="payment_method"
                      checked={paymentMethod === 'transfer'}
                      onChange={() => setPaymentMethod('transfer')}
                      className="accent-[#d32f2f]"
                    />
                  </label>

                  <label className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer transition-all ${
                    paymentMethod === 'card_pos'
                      ? 'border-[#d32f2f] bg-[#d32f2f]/5'
                      : 'border-[#faf6f0]/5 bg-[#262320]'
                  }`}>
                    <div className="flex items-center gap-2">
                      <Receipt className="w-4 h-4 text-orange-400" />
                      <span className="text-xs font-medium">POS Móvil Deb/Cred (Deliv)</span>
                    </div>
                    <input
                      type="radio"
                      name="payment_method"
                      checked={paymentMethod === 'card_pos'}
                      onChange={() => setPaymentMethod('card_pos')}
                      className="accent-[#d32f2f]"
                    />
                  </label>
                </div>
              </div>

              {/* Payment Info Display for Transfer */}
              {paymentMethod === 'transfer' && (
                <div className="space-y-3">
                  <div className="p-3 bg-red-950/20 border border-[#d32f2f]/30 rounded-lg text-[10px] space-y-1">
                    <div className="font-semibold text-yellow-500 flex items-center gap-1">
                      <Info className="w-3 h-3" /> Datos de pago para transferencia:
                    </div>
                    <div>Banco: {paymentConfig.bankName}</div>
                    <div>Alias MP: <span className="font-mono text-[#faf6f0] select-all">{paymentConfig.alias}</span></div>
                    <div>CBU: <span className="font-mono text-[#faf6f0] select-all">{paymentConfig.cbu}</span></div>
                  </div>

                  <div className="bg-[#262320] border border-[#faf6f0]/10 rounded-lg p-3 space-y-2">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-mono text-[#a39b94] uppercase">Adjuntar comprobante</span>
                      <span className="text-[11px] text-emerald-400 font-medium">
                        adjunta el comprobante para confirmar mas rapido tu pedido
                      </span>
                    </div>

                    <div className="relative border border-dashed border-[#faf6f0]/20 rounded-lg p-3 hover:border-[#faf6f0]/40 transition-colors flex flex-col items-center justify-center gap-2 bg-[#1e1c1a]/50 min-h-[70px]">
                      {paymentProof ? (
                        <div className="w-full flex items-center justify-between gap-2">
                          <div className="min-w-0 flex-1 flex items-center gap-2">
                            {paymentProof.startsWith('data:image/') ? (
                              <img src={paymentProof} alt="Preview" className="w-8 h-8 object-cover rounded bg-[#262320] shrink-0" />
                            ) : (
                              <Receipt className="w-5 h-5 text-emerald-400 shrink-0" />
                            )}
                            <span className="text-[10px] text-[#faf6f0] truncate font-mono">{paymentProofName}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setPaymentProof('');
                              setPaymentProofName('');
                            }}
                            className="text-red-500 hover:text-red-400 text-[10px] font-mono font-bold uppercase transition-colors shrink-0 px-2 py-1"
                          >
                            Eliminar
                          </button>
                        </div>
                      ) : (
                        <>
                          <input
                            type="file"
                            accept="image/*,application/pdf"
                            onChange={handleFileChange}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                          <div className="flex flex-col items-center gap-1 text-[#a39b94] py-1 text-center">
                            <svg className="w-4 h-4 text-[#a39b94]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                            </svg>
                            <span className="text-[10px] font-sans">Adjuntar comprobante</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Total Summary */}
              <div className="border-t border-[#faf6f0]/10 pt-3">
                <div className="flex justify-between items-center text-xs font-mono font-bold">
                  <span>Monto Total a Pagar:</span>
                  <span className="text-base text-[#faf6f0]">${total.toLocaleString('es-AR')}</span>
                </div>
              </div>

              {checkoutError && (
                <div className="p-3 bg-[#d32f2f]/10 border border-[#d32f2f]/30 text-[#faf6f0] text-xs rounded-lg flex items-center gap-2 font-medium">
                  <span className="w-2 h-2 rounded-full bg-[#d32f2f] animate-pulse shrink-0" />
                  <span>{checkoutError}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-[#2e7d32] hover:bg-[#1b5e20] text-white py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
              >
                <Check className="w-4 h-4" />
                Confirmar Orden
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Comida Por Peso Custom Configuration Overlay */}
      <AnimatePresence>
        {selectedWeightItem && (
          <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#1e1c1a] border border-[#faf6f0]/15 rounded-2xl max-w-md w-full p-6 space-y-6 text-[#faf6f0]"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono tracking-wider uppercase bg-[#2e7d32]/20 text-[#2e7d32] px-2 py-0.5 rounded border border-[#2e7d32]/30">
                    Estimatizador por Peso
                  </span>
                  <h3 className="font-sans text-xl font-bold mt-1 text-[#faf6f0]">{selectedWeightItem.name}</h3>
                </div>
                <button 
                  onClick={() => setSelectedWeightItem(null)}
                  className="text-[#a39b94] hover:text-[#faf6f0] text-xs font-mono bg-white/5 px-2 py-1 rounded"
                >
                  Cerrar
                </button>
              </div>

              <div className="relative h-40 rounded-xl overflow-hidden bg-[#262320]">
                <img 
                  src={selectedWeightItem.image} 
                  alt={selectedWeightItem.name} 
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Slider Controller */}
              <div className="space-y-4">
                <div className="flex justify-between text-xs font-mono text-[#a39b94]">
                  <span>Gramaje</span>
                  <span className="text-base font-bold text-[#faf6f0]">{weightValue}g</span>
                </div>
                
                <input
                  type="range"
                  min="100"
                  max="1200"
                  step="50"
                  value={weightValue}
                  onChange={(e) => setWeightValue(parseInt(e.target.value))}
                  className="w-full h-2 bg-[#262320] rounded-lg appearance-none cursor-pointer accent-[#d32f2f]"
                />
                
                <div className="flex justify-between text-[10px] text-[#a39b94] font-mono">
                  <span>Mín. 100g</span>
                  <span>Porción ideal: {selectedWeightItem.estimatedWeightGrams || 300}g</span>
                  <span>Máx. 1.2kg</span>
                </div>
              </div>

              {/* Instructions text */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-[#a39b94] uppercase">Instrucciones / Notas</label>
                <input
                  type="text"
                  placeholder="Ej: bien condimentado, en rodajas finas..."
                  value={weightNotes}
                  onChange={(e) => setWeightNotes(e.target.value)}
                  className="w-full bg-[#262320] border border-[#faf6f0]/10 rounded-lg py-2 px-3 text-xs text-[#faf6f0] placeholder-[#a39b94]/40 focus:outline-none focus:border-[#d32f2f]"
                />
              </div>

              {/* Price Calculation Widget */}
              <div className="p-4 bg-[#262320] border border-[#faf6f0]/5 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-[#a39b94] block">Valor del gramaje</span>
                  <span className="text-xl font-mono font-bold text-[#2e7d32]">
                    ${Math.round(selectedWeightItem.price * (weightValue / 100)).toLocaleString('es-AR')}
                  </span>
                </div>
                
                <button
                  onClick={confirmWeightItemAddition}
                  className="bg-[#2e7d32] hover:bg-[#1b5e20] text-white text-xs font-bold px-4 py-3 rounded-lg font-sans transition-colors"
                >
                  Confirmar Grams
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
