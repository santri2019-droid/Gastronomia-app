/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { MenuItem, PaymentConfig, Order, Category, Role } from '../types';
import { Edit2, Plus, Power, Save, TrendingUp, DollarSign, ShoppingCart, Users, Truck, AlertCircle, Settings, Trash2, ListFilter, Star, Search, Type, Calendar, X } from 'lucide-react';
import { motion } from 'motion/react';
import GoogleSheetsSync from './GoogleSheetsSync';

interface AdminViewProps {
  menuItems: MenuItem[];
  paymentConfig: PaymentConfig;
  orders: Order[];
  currentUserRole: Role;
  onUpdateMenu: (updatedMenu: MenuItem[]) => void;
  onUpdatePaymentConfig: (newConfig: PaymentConfig) => void;
  fontSize?: string;
  onFontSizeChange?: (size: string) => void;
}

export default function AdminView({
  menuItems,
  paymentConfig,
  orders,
  currentUserRole,
  onUpdateMenu,
  onUpdatePaymentConfig,
  fontSize,
  onFontSizeChange,
}: AdminViewProps) {
  const isOwner = currentUserRole === 'owner';

  // State configurations
  const [activeTab, setActiveTab] = useState<'menu' | 'payments' | 'statistics'>('menu');
  const [catalogViewTab, setCatalogViewTab] = useState<'today' | 'weekly'>('weekly');
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [tempPriceValue, setTempPriceValue] = useState<number>(0);
  const [editingDateId, setEditingDateId] = useState<string | null>(null);
  const [tempDateValue, setTempDateValue] = useState<string>('2026-05-29');
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const getSpanishDayAndDateStr = (dateString?: string) => {
    // Reference anchored on 2026-05-29
    const d = dateString ? new Date(dateString + 'T12:00:00') : new Date('2026-05-29T12:00:00');
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const dName = days[d.getDay()];
    const dayStr = String(d.getDate()).padStart(2, '0');
    const monthStr = String(d.getMonth() + 1).padStart(2, '0');
    const yearStr = String(d.getFullYear()).slice(-2); // e.g. '26'
    return `${dName} ${dayStr}/${monthStr}/${yearStr}`;
  };

  const getMinDate = () => '2026-05-29';
  
  const getMaxDate = () => {
    const d = new Date('2026-05-29T12:00:00');
    d.setDate(d.getDate() + 30);
    const dayStr = String(d.getDate()).padStart(2, '0');
    const monthStr = String(d.getMonth() + 1).padStart(2, '0');
    const yearStr = d.getFullYear();
    return `${yearStr}-${monthStr}-${dayStr}`;
  };

  // Search items filter
  const filteredMenuItems = menuItems.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.replace('-', ' ').toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Grouped or active tab filtering
  const displayedMenuItems = catalogViewTab === 'today'
    ? filteredMenuItems.filter(item => (item.date || '2026-05-29') === '2026-05-29')
    : filteredMenuItems;
  
  // New Item states
  const [newItemName, setNewItemName] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemPrice, setNewItemPrice] = useState(1500);
  const [newItemCategory, setNewItemCategory] = useState<Category>('minutas');
  const [newItemImage, setNewItemImage] = useState('https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=600');
  const [newItemIsByWeight, setNewItemIsByWeight] = useState(false);
  const [newItemDate, setNewItemDate] = useState('2026-05-29');
  const [isAddingNew, setIsAddingNew] = useState(false);

  // Payments form
  const [alias, setAlias] = useState(paymentConfig.alias);
  const [cbu, setCbu] = useState(paymentConfig.cbu);
  const [bankName, setBankName] = useState(paymentConfig.bankName);
  const [mpAccount, setMpAccount] = useState(paymentConfig.mpAccount);
  const [deliveryFee, setDeliveryFee] = useState(paymentConfig.deliveryFee);

  // Financial Stats logic
  const deliveredOrders = orders.filter(o => o.status === 'delivered');
  const totalRevenue = deliveredOrders.reduce((acc, ord) => acc + ord.total, 0);
  const totalCommissions = deliveredOrders.filter(o => o.deliveryType === 'delivery').length * 450;
  // Estimated recipe net income (e.g. 52% of food subtotal minus delivery comissions)
  const estimatedNetIncome = deliveredOrders.reduce((acc, ord) => acc + (ord.subtotal * 0.52), 0) - totalCommissions;

  // Build client loyalty database (Base de Clientes)
  const uniqueClientsMap: { [phone: string]: { name: string; address: string; orders: number; totalSpent: number } } = {};
  orders.forEach(o => {
    if (!uniqueClientsMap[o.clientPhone]) {
      uniqueClientsMap[o.clientPhone] = {
        name: o.clientName,
        address: o.clientAddress,
        orders: 0,
        totalSpent: 0
      };
    }
    uniqueClientsMap[o.clientPhone].orders += 1;
    uniqueClientsMap[o.clientPhone].totalSpent += o.total;
  });

  const clientsList = Object.entries(uniqueClientsMap).map(([phone, info]) => ({
    phone,
    ...info
  })).sort((a, b) => b.orders - a.orders);

  // Handle menu changes
  const toggleAvailability = (itemId: string) => {
    const nextMenu = menuItems.map(item => 
      item.id === itemId ? { ...item, available: !item.available } : item
    );
    onUpdateMenu(nextMenu);
  };

  const handleCreateMenuItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName || !newItemDesc) return;

    const added: MenuItem = {
      id: `menu-custom-${Date.now()}`,
      name: newItemName,
      description: newItemDesc,
      price: newItemPrice,
      category: newItemCategory,
      image: newItemImage,
      available: true,
      isByWeight: newItemIsByWeight,
      estimatedWeightGrams: newItemIsByWeight ? 350 : undefined,
      date: newItemDate
    };

    onUpdateMenu([...menuItems, added]);
    setIsAddingNew(false);
    
    // Clear form
    setNewItemName('');
    setNewItemDesc('');
    setNewItemPrice(1500);
    setNewItemCategory('minutas');
    setNewItemDate('2026-05-29');
  };

  const handleSaveDate = (itemId: string, nextDate: string) => {
    if (!nextDate) return;
    const nextMenu = menuItems.map(item => 
      item.id === itemId ? { ...item, date: nextDate } : item
    );
    onUpdateMenu(nextMenu);
    setEditingDateId(null);
    setNotification({
      message: 'Fecha de menú del plato actualizada correctamente.',
      type: 'success'
    });
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  const handleSavePaymentConfig = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePaymentConfig({
      alias,
      cbu,
      bankName,
      mpAccount,
      deliveryFee,
      weightCategoryPricePer100g: paymentConfig.weightCategoryPricePer100g
    });
    setNotification({
      message: 'Configuraciones de la pasarela y envíos actualizadas correctamente.',
      type: 'success'
    });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const handleSavePrice = (itemId: string) => {
    if (tempPriceValue <= 0) return;
    const nextMenu = menuItems.map(item => 
      item.id === itemId ? { ...item, price: tempPriceValue } : item
    );
    onUpdateMenu(nextMenu);
    setEditingPriceId(null);
    setNotification({
      message: 'Precio del plato actualizado correctamente.',
      type: 'success'
    });
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  const deleteMenuItem = (itemId: string) => {
    if (confirm('¿Seguro que desea eliminar esta receta del menú semanal?')) {
      onUpdateMenu(menuItems.filter(item => item.id !== itemId));
    }
  };

  const renderRow = (item: MenuItem) => {
    return (
      <tr key={item.id} className="hover:bg-[#262320]/30 transition-colors">
        <td className="p-4 flex items-center gap-3">
          <img 
            src={item.image} 
            alt={item.name} 
            className="w-10 h-10 rounded-lg object-cover bg-neutral-900 border border-[#faf6f0]/5"
            referrerPolicy="no-referrer"
          />
          <div>
            <div className="font-bold text-[#faf6f0]">{item.name}</div>
            <div className="text-[10px] text-[#a39b94] font-mono italic max-w-sm truncate">{item.description}</div>
          </div>
        </td>
        <td className="p-4 capitalize font-mono text-cyan-400">
          {item.category.replace('-', ' ')}
        </td>
        
        {/* Column identifying the day/date of the plate */}
        <td id={`date-cell-${item.id}`} className="p-4">
          {editingDateId === item.id ? (
            <div className="flex items-center gap-1.5 bg-[#141312] p-1 rounded border border-[#faf6f0]/25 max-w-[210px] select-none">
              <input
                type="date"
                min={getMinDate()}
                max={getMaxDate()}
                value={tempDateValue}
                onChange={(e) => setTempDateValue(e.target.value)}
                className="bg-transparent text-white font-mono text-xs focus:outline-none p-0.5 w-[130px]"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSaveDate(item.id, tempDateValue);
                  } else if (e.key === 'Escape') {
                    setEditingDateId(null);
                  }
                }}
              />
              <button
                type="button"
                onClick={() => handleSaveDate(item.id, tempDateValue)}
                className="text-emerald-400 hover:text-emerald-300 p-0.5 transition-colors cursor-pointer"
                title="Confirmar Fecha"
              >
                <Save className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div
              onClick={() => {
                if (isOwner) {
                  setEditingDateId(item.id);
                  setTempDateValue(item.date || '2026-05-29');
                }
              }}
              className={`flex items-center justify-between gap-1.5 group/date ${isOwner ? 'cursor-pointer hover:bg-white/5 rounded px-2 -mx-2 py-1 transition-all' : ''}`}
              title={isOwner ? "Haz clic para reprogramar fecha" : undefined}
            >
              <span className="capitalize font-mono text-xs text-[#faf6f0]">
                {getSpanishDayAndDateStr(item.date || '2026-05-29')}
              </span>
              {isOwner && (
                <Calendar className="w-3.5 h-3.5 text-yellow-500/70 group-hover/date:text-yellow-500 transition-colors shrink-0" />
              )}
            </div>
          )}
        </td>

        <td id={`price-cell-${item.id}`} className="p-4 font-mono font-bold">
          {editingPriceId === item.id ? (
            <div className="flex items-center gap-1.5 bg-[#141312] p-1 rounded border border-[#faf6f0]/25 max-w-[150px]">
              <span className="text-[#a39b94] text-xs font-mono">$</span>
              <input
                type="number"
                value={tempPriceValue}
                onChange={(e) => setTempPriceValue(parseInt(e.target.value) || 0)}
                className="bg-transparent text-white font-mono font-bold text-xs w-16 focus:outline-none p-0.5"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSavePrice(item.id);
                  } else if (e.key === 'Escape') {
                    setEditingPriceId(null);
                  }
                }}
              />
              <button
                type="button"
                onClick={() => handleSavePrice(item.id)}
                className="text-emerald-400 hover:text-emerald-300 p-0.5 transition-colors cursor-pointer"
                title="Confirmar"
              >
                <Save className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div 
              onClick={() => {
                if (isOwner) {
                  setEditingPriceId(item.id);
                  setTempPriceValue(item.price);
                }
              }}
              className={`flex items-center justify-between gap-2 group/price ${isOwner ? 'cursor-pointer hover:bg-white/5 rounded px-2 -mx-2 py-1 transition-all' : ''}`}
              title={isOwner ? "Haz clic para editar precio" : undefined}
            >
              <span>
                ${item.price.toLocaleString('es-AR')} {item.isByWeight ? '/100g' : '/u'}
              </span>
              {isOwner && (
                <Edit2 className="w-3 h-3 text-[#a39b94] opacity-0 group-hover/price:opacity-100 transition-opacity shrink-0" />
              )}
            </div>
          )}
        </td>
        <td className="p-4 text-center">
          <button
            onClick={() => toggleAvailability(item.id)}
            className={`px-2.5 py-1 rounded font-mono text-[9px] font-bold tracking-widest transition-all ${
              item.available
                ? 'bg-[#2e7d32]/20 text-[#2e7d32] border border-[#2e7d32]/40 hover:bg-[#2e7d32]/40'
                : 'bg-red-950/20 text-red-500 border border-red-500/30'
            }`}
          >
            {item.available ? '● SI' : '○ NO'}
          </button>
        </td>
        <td className="p-4 text-center">
          {deletingId === item.id ? (
            <div className="flex items-center gap-1.5 justify-center">
              <button
                type="button"
                onClick={() => {
                  onUpdateMenu(menuItems.filter(m => m.id !== item.id));
                  setDeletingId(null);
                  setNotification({
                    message: `La especialidad "${item.name}" fue eliminada del catálogo.`,
                    type: 'success'
                  });
                  setTimeout(() => setNotification(null), 4000);
                }}
                className="bg-red-600 hover:bg-red-700 text-white font-bold px-2 py-1 rounded text-[9px] uppercase font-mono tracking-wider transition-all"
              >
                Confirmar
              </button>
              <button
                type="button"
                onClick={() => setDeletingId(null)}
                className="bg-neutral-800 hover:bg-neutral-700 text-[#a39b94] px-1.5 py-1 rounded text-[9px] font-mono"
              >
                X
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setDeletingId(item.id)}
              className="text-[#a39b94] hover:text-red-500 transition-colors bg-white/5 p-1.5 rounded"
              title="Eliminar Receta"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </td>
      </tr>
    );
  };

  const renderTableContent = () => {
    if (displayedMenuItems.length === 0) {
      return (
        <tr>
          <td colSpan={6} className="p-8 text-center text-[#a39b94] font-mono italic">
            No se encontraron especialidades para el filtro seleccionado.
          </td>
        </tr>
      );
    }

    if (catalogViewTab === 'today') {
      return displayedMenuItems.map(item => renderRow(item));
    }

    // Otherwise, 'weekly' grouping
    const groupedByDate: { [dateStr: string]: MenuItem[] } = {};
    displayedMenuItems.forEach(item => {
      const dStr = item.date || '2026-05-29';
      if (!groupedByDate[dStr]) {
        groupedByDate[dStr] = [];
      }
      groupedByDate[dStr].push(item);
    });

    const sortedDates = Object.keys(groupedByDate).sort();

    return sortedDates.map(dateStr => (
      <React.Fragment key={dateStr}>
        {/* Separator Header Row */}
        <tr className="bg-[#1c1a18]/90 border-y border-[#faf6f0]/10 select-none">
          <td colSpan={6} className="p-3 bg-[#d32f2f]/5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#d32f2f]"></span>
              <span className="font-mono text-xs font-bold text-yellow-500 uppercase tracking-widest">
                {getSpanishDayAndDateStr(dateStr)}
              </span>
              <span className="text-[10px] text-[#a39b94] font-sans">
                ({groupedByDate[dateStr].length} {groupedByDate[dateStr].length === 1 ? 'plato' : 'platos'})
              </span>
            </div>
          </td>
        </tr>
        {groupedByDate[dateStr].map(item => renderRow(item))}
      </React.Fragment>
    ));
  };

  return (
    <div className="space-y-6 text-[#faf6f0]">
      {/* Premium Notification Banner */}
      {notification && (
        <div className={`p-4 rounded-xl border text-xs font-semibold flex items-center justify-between gap-3 transition-opacity duration-300 ${
          notification.type === 'error'
            ? 'bg-red-950/20 border-red-500/30 text-red-500'
            : 'bg-emerald-950/20 border-emerald-500/30 text-emerald-400'
        }`}>
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full shrink-0 ${notification.type === 'error' ? 'bg-red-500 animate-pulse' : 'bg-emerald-400 animate-pulse'}`} />
            <span>{notification.message}</span>
          </div>
          <button 
            type="button"
            onClick={() => setNotification(null)} 
            className="text-[10px] font-mono hover:underline uppercase text-neutral-400"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* Upper Panel header & tab switchers */}
      <div className="bg-[#1e1c1a] border border-[#faf6f0]/10 p-5 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-sans text-xl font-semibold flex items-center gap-2">
            <Settings className="w-6 h-6 text-[#d32f2f]" />
            Back-Office Administrativo
          </h2>
          <p className="text-xs text-[#a39b94] mt-0.5">
            Rol Actual: <span className="font-mono text-[#faf6f0] capitalize font-bold">{currentUserRole === 'owner' ? 'Dueño / Admin Global (Nivel 1)' : 'Empleado Gestor (Nivel 2)'}</span>.
          </p>
        </div>

        {/* Tab switcher and Font Adjuster buttons container */}
        <div className="flex flex-col sm:flex-row items-end sm:items-center gap-4">
          {fontSize && onFontSizeChange && (
            <div className="flex items-center gap-1 bg-[#262320] border border-[#faf6f0]/10 p-1.5 rounded-lg select-none shrink-0">
              <Type className="w-3.5 h-3.5 text-yellow-500 ml-1 shrink-0" />
              <span className="text-[10px] text-[#a39b94] mr-1 uppercase font-mono font-bold">Tamaño de Letra:</span>
              {(['normal', 'medium', 'large', 'xl'] as const).map((sz) => (
                <button
                  key={sz}
                  onClick={() => onFontSizeChange(sz)}
                  className={`px-2 py-1 rounded text-[10px] uppercase font-mono font-bold transition-all ${
                    fontSize === sz 
                      ? 'bg-[#d32f2f] text-white shadow shadow-[#d32f2f]/30' 
                      : 'text-[#a39b94] hover:text-[#faf6f0] hover:bg-white/5'
                  }`}
                  title={`Cambiar tamaño de letra a ${sz === 'normal' ? 'Normal' : sz === 'medium' ? 'Mediana' : sz === 'large' ? 'Grande' : 'Muy Grande'}`}
                >
                  {sz === 'normal' ? 'chico' : sz === 'medium' ? 'medio' : sz === 'large' ? 'grande' : 'extra'}
                </button>
              ))}
            </div>
          )}

          {/* Tab switcher buttons */}
          <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('menu')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold border ${
              activeTab === 'menu'
                ? 'border-[#d32f2f] bg-[#d32f2f]/10 text-[#d32f2f]'
                : 'border-[#faf6f0]/5 bg-[#262320] text-[#a39b94] hover:text-[#faf6f0]'
            }`}
          >
            Menú Semanal
          </button>
          <button
            onClick={() => setActiveTab('payments')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold border ${
              activeTab === 'payments'
                ? 'border-[#d32f2f] bg-[#d32f2f]/10 text-[#d32f2f]'
                : 'border-[#faf6f0]/5 bg-[#262320] text-[#a39b94] hover:text-[#faf6f0]'
            }`}
          >
            Pasarelas de Pago & Tarifas
          </button>
          
          <button
            onClick={() => {
              if (!isOwner) {
                setNotification({
                  message: 'Acceso Denegado. Solo el Dueño (Nivel 1) puede ingresar a ver métricas de facturación y ganancias.',
                  type: 'error'
                });
                setTimeout(() => setNotification(null), 4000);
                return;
              }
              setActiveTab('statistics');
            }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-all ${
              !isOwner ? 'opacity-40 cursor-not-allowed' : ''
            } ${
              activeTab === 'statistics'
                ? 'border-[#d32f2f] bg-[#d32f2f]/10 text-[#d32f2f]'
                : 'border-[#faf6f0]/5 bg-[#262320] text-[#a39b94] hover:text-[#faf6f0]'
            }`}
            title={!isOwner ? 'Métricas restringidas al Rol Dueño' : 'Ver métricas de negocio'}
          >
            Métricas Financieras {!isOwner && '🔒'}
          </button>
        </div>
        </div>
      </div>

      {/* ROL EXCLUSIONS CHECK WARNING BANNER */}
      {!isOwner && activeTab === 'statistics' && (
        <div className="p-12 text-center bg-red-950/20 border border-red-500/30 rounded-xl space-y-3">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto animate-bounce" />
          <h3 className="font-sans text-lg font-bold text-red-500">ACCESO PRIVADO / ROL DENEGADO</h3>
          <p className="text-xs text-[#a39b94] max-w-md mx-auto">
            El sistema de control de accesos de Atelier Corigliano impide que Empleados de Nivel 2 auditen márgenes, comisiones globales de choferes e historial totalizable de facturación neta.
          </p>
          <p className="text-[10px] text-yellow-500">Cambia tu Rol a "Dueño (Nivel 1)" en el simulador ubicado en la barra de arriba.</p>
        </div>
      )}

      {/* SECTION 1: MENU WRITER MANAGER */}
      {activeTab === 'menu' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h3 className="font-sans text-base font-bold text-[#faf6f0] flex items-center gap-1.5">
              <ListFilter className="w-4 h-4 text-[#d32f2f]" />
              Catálogo de Especialidades ({menuItems.length})
            </h3>
            
            <div className="flex items-center gap-2 flex-1 max-w-md w-full sm:justify-end">
              {/* Buscador de Platos */}
              <div id="platos-search-container" className="relative flex-1 max-w-xs">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <Search className="w-3.5 h-3.5 text-[#a39b94]" />
                </span>
                <input
                  id="platos-search-input"
                  type="text"
                  placeholder="Buscar especialidad..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-[#1e1c1a]/85 border border-[#faf6f0]/10 hover:border-[#faf6f0]/20 focus:border-[#d32f2f]/50 rounded-lg py-1.5 pl-9 pr-8 text-xs text-[#faf6f0] font-sans transition-all placeholder-[#a39b94]/60 focus:outline-none focus:ring-1 focus:ring-[#d32f2f]/30"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute inset-y-0 right-0 flex items-center pr-2.5 text-[9px] uppercase font-mono font-bold text-[#a39b94] hover:text-[#faf6f0] transition-colors"
                    title="Limpiar búsqueda"
                  >
                    Clear
                  </button>
                )}
              </div>

              <button
                onClick={() => setIsAddingNew(p => !p)}
                className="bg-[#d32f2f] hover:bg-[#b71c1c] text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors shrink-0"
              >
                <Plus className="w-4 h-4" />
                Ingresar Nueva Receta
              </button>
            </div>
          </div>

          {/* Sub-Tabs: Platos de Hoy vs Menú Semanal with precise wording & live dates */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#1e1c1a] border border-[#faf6f0]/10 p-3 rounded-xl">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCatalogViewTab('today')}
                className={`px-4 py-2 rounded-lg text-xs font-bold font-sans flex items-center gap-2 border transition-all cursor-pointer ${
                  catalogViewTab === 'today'
                    ? 'border-[#d32f2f] bg-[#d32f2f]/20 text-[#faf6f0] shadow shadow-[#d32f2f]/20'
                    : 'border-[#faf6f0]/5 bg-[#262320] text-[#a39b94] hover:text-[#faf6f0]'
                }`}
                title="Mostrar solo los platos programados para hoy"
              >
                <Calendar className="w-3.5 h-3.5 text-yellow-500" />
                Platos de Hoy ({getSpanishDayAndDateStr('2026-05-29')})
              </button>
              
              <button
                type="button"
                onClick={() => setCatalogViewTab('weekly')}
                className={`px-4 py-2 rounded-lg text-xs font-bold font-sans flex items-center gap-2 border transition-all cursor-pointer ${
                  catalogViewTab === 'weekly'
                    ? 'border-[#d32f2f] bg-[#d32f2f]/20 text-[#faf6f0] shadow shadow-[#d32f2f]/20'
                    : 'border-[#faf6f0]/5 bg-[#262320] text-[#a39b94] hover:text-[#faf6f0]'
                }`}
                title="Mostrar el menú completo agrupado por día"
              >
                <ListFilter className="w-3.5 h-3.5 text-cyan-400" />
                Menú Semanal
              </button>
            </div>

            <div className="text-[10px] font-mono text-[#a39b94] px-2 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Filtrado:</span>
              <strong className="text-white">
                {displayedMenuItems.length} de {menuItems.length} recetas
              </strong>
            </div>
          </div>

          {/* New dish creator form */}
          {isAddingNew && (
            <form onSubmit={handleCreateMenuItem} className="relative p-5 bg-[#1e1c1a] border border-[#faf6f0]/15 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Close Button X */}
              <button
                type="button"
                onClick={() => setIsAddingNew(false)}
                className="absolute top-4 right-4 text-[#a39b94] hover:text-[#faf6f0] transition-colors p-1 bg-[#262320] rounded-full border border-[#faf6f0]/10 hover:border-[#faf6f0]/25 cursor-pointer"
                title="Cerrar ventana / Arrepentirme"
              >
                <X className="w-3.5 h-3.5" />
              </button>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-[#a39b94] uppercase">Nombre del Plato</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Ravioli de Ossobuco al Tuco"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  className="w-full bg-[#262320] border border-[#faf6f0]/10 rounded-lg py-2 px-3 text-xs text-[#faf6f0]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-[#a39b94] uppercase">Categoría</label>
                <select
                  value={newItemCategory}
                  onChange={(e) => setNewItemCategory(e.target.value as Category)}
                  className="w-full bg-[#262320] border border-[#faf6f0]/10 rounded-lg py-2 px-3 text-xs text-[#faf6f0]"
                >
                  <option value="minutas">Minutas Al Plato</option>
                  <option value="pastas">Pastas de la Casa</option>
                  <option value="comida-peso">Rotisería por Peso</option>
                  <option value="bebidas">Bebis & Elíxires</option>
                  <option value="postres">Postres Artesanales</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-[#a39b94] uppercase">
                  {newItemIsByWeight ? 'Precio cada 100g ($)' : 'Precio por Unidad ($)'}
                </label>
                <input
                  type="number"
                  required
                  value={newItemPrice}
                  onChange={(e) => setNewItemPrice(parseInt(e.target.value))}
                  className="w-full bg-[#262320] border border-[#faf6f0]/10 rounded-lg py-2 px-3 text-xs text-[#faf6f0]"
                />
              </div>

              <div className="space-y-1 md:col-span-2">
                <label className="text-[10px] font-mono text-[#a39b94] uppercase">Detalle del Chef (Descripción)</label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Pasta de sémola rellena cocida al dente con reducción de pomodoro y quesos..."
                  value={newItemDesc}
                  onChange={(e) => setNewItemDesc(e.target.value)}
                  className="w-full bg-[#262320] border border-[#faf6f0]/10 rounded-lg py-2 px-3 text-xs text-[#faf6f0]"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-mono text-[#a39b94] uppercase block">Modo de pesaje</label>
                <label className="inline-flex items-center gap-2 text-xs text-[#faf6f0] cursor-pointer bg-[#262320] py-2 px-4 rounded-lg border border-[#faf6f0]/5 w-full justify-between">
                  <span>¿Es Comida Por Peso?</span>
                  <input
                    type="checkbox"
                    checked={newItemIsByWeight}
                    onChange={(e) => setNewItemIsByWeight(e.target.checked)}
                    className="accent-[#d32f2f]"
                  />
                </label>
              </div>

              <div className="space-y-1 md:col-span-2">
                <label className="text-[10px] font-mono text-[#a39b94] uppercase">Foto URL del Item (Válida / Unsplash)</label>
                <input
                  type="url"
                  required
                  value={newItemImage}
                  onChange={(e) => setNewItemImage(e.target.value)}
                  className="w-full bg-[#262320] border border-[#faf6f0]/10 rounded-lg py-2 px-3 text-xs text-[#faf6f0] font-mono text-[10px]"
                />
              </div>

              <div className="space-y-1 md:col-span-1">
                <label className="text-[10px] font-mono text-[#a39b94] uppercase flex justify-between pr-8">
                  <span>Día / Fecha del Menú</span>
                  <span className="text-[9px] text-yellow-500 font-semibold capitalize font-sans">{getSpanishDayAndDateStr(newItemDate)}</span>
                </label>
                <input
                  type="date"
                  required
                  min={getMinDate()}
                  max={getMaxDate()}
                  value={newItemDate}
                  onChange={(e) => setNewItemDate(e.target.value)}
                  className="w-full bg-[#262320] border border-[#faf6f0]/10 rounded-lg py-2 px-3 text-xs text-[#faf6f0] font-mono focus:outline-none focus:ring-1 focus:ring-[#d32f2f] focus:border-[#d32f2f]"
                />
              </div>

              <div className="md:col-span-3 flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="bg-neutral-800 hover:bg-neutral-700 text-[#a39b94] hover:text-[#faf6f0] text-xs font-bold py-2.5 px-5 rounded-lg transition-colors cursor-pointer"
                >
                  Arrepentirme
                </button>
                <button
                  type="submit"
                  className="bg-[#2e7d32] hover:bg-[#1b5e20] text-white text-xs font-bold py-2.5 px-6 rounded-lg transition-colors cursor-pointer"
                >
                  Confirmar y Publicar Item
                </button>
              </div>
            </form>
          )}

          {/* Menu Table Density */}
          <div className="bg-[#1e1c1a] border border-[#faf6f0]/10 rounded-xl overflow-x-auto">
            <table className="w-full font-sans text-xs text-left">
              <thead className="bg-[#262320] text-[#a39b94] uppercase text-[10px] tracking-wider font-mono border-b border-[#faf6f0]/15">
                <tr>
                  <th className="p-4">Plato Spec</th>
                  <th className="p-4">Categoría</th>
                  <th className="p-4">Día / Fecha de Venta</th>
                  <th className="p-4">Venta baseline</th>
                  <th className="p-4 text-center">Disponible</th>
                  <th className="p-4 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#faf6f0]/5">
                {renderTableContent()}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SECTION 2: PAYMENTS SETTINGS & TARIFAS */}
      {activeTab === 'payments' && (
        <form onSubmit={handleSavePaymentConfig} className="bg-[#1e1c1a] border border-[#faf6f0]/10 rounded-xl p-6 space-y-6">
          <div className="border-b border-[#faf6f0]/10 pb-3">
            <h3 className="text-base font-bold">Configuración de Canales de Cobro & Logistic fee</h3>
            <p className="text-xs text-[#a39b94]">Edita las credenciales e instrucciones de transferencia inmediata y los costos asociados de entrega.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="text-xs font-mono tracking-wider text-[#d32f2f] uppercase font-bold">Credenciales Pago</h4>
              
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-[#a39b94] uppercase">Alias de Transferencia (Cuentas MP, etc.)</label>
                <input
                  type="text"
                  required
                  value={alias}
                  onChange={(e) => setAlias(e.target.value)}
                  className="w-full bg-[#262320] border border-[#faf6f0]/10 rounded-lg py-2.5 px-3 text-xs text-[#faf6f0] font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-[#a39b94] uppercase">Clave Bancaria Uniforme (CBU)</label>
                <input
                  type="text"
                  required
                  value={cbu}
                  onChange={(e) => setCbu(e.target.value)}
                  className="w-full bg-[#262320] border border-[#faf6f0]/10 rounded-lg py-2.5 px-3 text-xs text-[#faf6f0] font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-[#a39b94] uppercase">Banco Emisor</label>
                <input
                  type="text"
                  required
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full bg-[#262320] border border-[#faf6f0]/10 rounded-lg py-2.5 px-3 text-xs text-[#faf6f0]"
                />
              </div>
            </div>

            <div className="space-y-4 col-span-1">
              <h4 className="text-xs font-mono tracking-wider text-[#d32f2f] uppercase font-bold">Tarifas y Costos</h4>
              
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-[#a39b94] uppercase">Cargo Fijo Envíos Delivery ($ pesos ARS)</label>
                <input
                  type="number"
                  required
                  value={deliveryFee}
                  onChange={(e) => setDeliveryFee(parseInt(e.target.value))}
                  className="w-full bg-[#262320] border border-[#faf6f0]/10 rounded-lg py-2.5 px-3 text-xs text-[#faf6f0] font-mono"
                />
                <span className="text-[10px] text-[#a39b94] font-mono block">Monto que percibe el cliente final como cargo de envío en delivery.</span>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-[#a39b94] uppercase">Cuenta Administrativa / MercadoPago Mail</label>
                <input
                  type="email"
                  required
                  value={mpAccount}
                  onChange={(e) => setMpAccount(e.target.value)}
                  className="w-full bg-[#262320] border border-[#faf6f0]/10 rounded-lg py-2.5 px-3 text-xs text-[#faf6f0] font-mono"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#faf6f0]/10 flex justify-end">
            <button
              type="submit"
              className="bg-[#2e7d32] hover:bg-[#1b5e20] text-white text-xs font-bold px-6 py-3 rounded-xl flex items-center gap-2 transition-all"
            >
              <Save className="w-4 h-4" />
              Guardar Configuración
            </button>
          </div>
        </form>
      )}

      {/* SECTION 3: METRICAS FINANCIERAS & FIDELIDAD DUAL CLIENTES (ONLY OWNER NIVEL 1) */}
      {isOwner && activeTab === 'statistics' && (
        <div className="space-y-6">
          {/* Google Sheets Live Sync Center */}
          <GoogleSheetsSync orders={orders} menuItems={menuItems} />

          {/* Dashboard Stats Panel */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-[#1e1c1a] to-[#262320] p-6 rounded-xl border border-[#faf6f0]/10 relative overflow-hidden">
              <div className="absolute right-3 top-3 bg-[#d32f2f]/20 p-2.5 rounded-full text-[#d32f2f]">
                <TrendingUp className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-mono text-[#a39b94] uppercase block">Ingresos Brutos Reales</span>
              <h4 className="text-2xl font-mono font-bold text-[#faf6f0] mt-1">${totalRevenue.toLocaleString('es-AR')}</h4>
              <p className="text-[10px] text-[#a39b94] mt-2 flex items-center gap-1">
                De {deliveredOrders.length} transacciones despachadas con éxito.
              </p>
            </div>

            <div className="bg-gradient-to-br from-[#1e1c1a] to-[#262320] p-6 rounded-xl border border-[#faf6f0]/10 relative overflow-hidden">
              <div className="absolute right-3 top-3 bg-[#2e7d32]/20 p-2.5 rounded-full text-[#2e7d32]">
                <DollarSign className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-mono text-[#a39b94] uppercase block">Utilidad Neta Estimada (Garantizado)</span>
              <h4 className="text-2xl font-mono font-bold text-[#2e7d32] mt-1">${estimatedNetIncome.toLocaleString('es-AR')}</h4>
              <p className="text-[10px] text-[#a39b94] mt-2">
                Margen del 52% sobre comida, sustrayendo comisiones de reparto.
              </p>
            </div>

            <div className="bg-gradient-to-br from-[#1e1c1a] to-[#262320] p-6 rounded-xl border border-[#faf6f0]/10 relative overflow-hidden">
              <div className="absolute right-3 top-3 bg-blue-500/10 p-2.5 rounded-full text-blue-400">
                <Truck className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-mono text-[#a39b94] uppercase block">Retención de Envíos</span>
              <h4 className="text-2xl font-mono font-bold text-[#faf6f0] mt-1">${totalCommissions.toLocaleString('es-AR')}</h4>
              <p className="text-[10px] text-blue-400 mt-2">
                Costo abonado a choferes por comisiones fijas acumuladas.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Custom SVG Sales Chart Container */}
            <div className="bg-[#1e1c1a] border border-[#faf6f0]/10 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[#faf6f0]/5 pb-2">
                <h4 className="text-xs font-mono uppercase text-[#a39b94] font-bold">Curva Virtual de Despacho</h4>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-mono">En tiempo real</span>
              </div>
              
              {/* SVG Layout Chart Render */}
              <div className="h-44 w-full bg-[#141312] border border-[#faf6f0]/5 rounded-lg flex items-end justify-between p-4 relative">
                {/* SVG Line path background and bars */}
                <div className="absolute inset-0 p-4 pb-8 flex justify-around items-end">
                  {[45, 62, 80, 50, 95, 75, 90].map((h, i) => (
                    <div key={i} className="w-7 bg-red-900/30 rounded-t-sm flex flex-col items-center justify-end group cursor-pointer hover:bg-[#d32f2f]/40 transition-all relative" style={{ height: `${h}%` }}>
                      <span className="absolute -top-6 text-[9px] font-mono text-[#faf6f0] opacity-0 group-hover:opacity-100 bg-[#1e1c1a] py-0.5 px-1 rounded border border-[#faf6f0]/15 transition-opacity">
                        ${(h * 400).toLocaleString('es-AR')}
                      </span>
                      <div className="w-full bg-[#d32f2f] transition-all rounded-t-sm" style={{ height: `${h * 0.7}%` }} />
                    </div>
                  ))}
                </div>

                {/* Bottom line coordinates */}
                <div className="absolute bottom-2 left-4 right-4 flex justify-between font-mono text-[9px] text-[#a39b94] border-t border-[#faf6f0]/5 pt-1">
                  <span>Dom (Colb)</span>
                  <span>Lun</span>
                  <span>Mar</span>
                  <span>Mié</span>
                  <span>Jue</span>
                  <span>Vie</span>
                  <span>Sáb (Gour)</span>
                </div>
              </div>
              <p className="text-[10px] text-[#a39b94] font-mono leading-relaxed italic">
                La tabla refleja el volumen acumulado ponderativo por día de operación semanal. Se destaca mayor concurrencia durante los almuerzos del día Sabado y milhojas de berenjenas por peso.
              </p>
            </div>

            {/* Customer loyalty Base de Clientes */}
            <div className="bg-[#1e1c1a] border border-[#faf6f0]/10 rounded-xl p-5 space-y-4">
              <div className="border-b border-[#faf6f0]/5 pb-2">
                <h4 className="text-xs font-mono uppercase text-[#a39b94] font-bold">Base y Registro de Clientes Frecuentes</h4>
              </div>

              <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                {clientsList.map((client, idx) => (
                  <div key={idx} className="p-3 bg-[#262320] border border-[#faf6f0]/5 rounded-lg flex justify-between items-center text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-[#faf6f0]">
                        <span>{client.name}</span>
                        {client.orders >= 2 && (
                          <span className="bg-yellow-500/10 text-yellow-500 text-[8px] font-mono px-1.5 py-0.5 rounded border border-yellow-500/30 flex items-center gap-0.5 font-bold uppercase">
                            <Star className="w-2 h-2 fill-yellow-500" /> VIP
                          </span>
                        )}
                      </div>
                      <p className="text-[#a39b94] font-mono text-[10px]">Telf: {client.phone} | Dir: {client.address}</p>
                    </div>

                    <div className="text-right font-mono text-[11px]">
                      <span className="block text-[#faf6f0] font-bold">{client.orders} pedidos</span>
                      <span className="text-[#2e7d32] font-semibold text-[10px]">${client.totalSpent.toLocaleString('es-AR')} total</span>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="p-3 bg-yellow-500/5 rounded-lg border border-yellow-500/20 text-[10px] text-[#a39b94] leading-relaxed font-mono">
                Atelier Corigliano recompensa automáticamente a los comensales categoría **VIP** mediante el envío de vouchers de postre artesanal en sus próximos pedidos.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
