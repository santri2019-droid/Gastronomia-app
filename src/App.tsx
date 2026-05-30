/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { MenuItem, PaymentConfig, Order, Role } from './types';
import { INITIAL_MENU_ITEMS, DEFAULT_PAYMENT_CONFIG, SEED_ORDERS } from './data';
import ClientView from './components/ClientView';
import KitchenView from './components/KitchenView';
import DeliveryView from './components/DeliveryView';
import AdminView from './components/AdminView';
import { ChefHat, Bike, Shield, ShoppingBag, Eye, LogOut, Info, AlertTriangle, Users, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Persistence Loading
  const [role, setRole] = useState<Role>('client');
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig>(DEFAULT_PAYMENT_CONFIG);
  const [orders, setOrders] = useState<Order[]>([]);

  // Simulation controls
  const [showSimInfo, setShowSimInfo] = useState(true);
  const [fontSize, setFontSize] = useState<string>(() => localStorage.getItem('atelier_font_size') || 'normal');

  // System font-size synchronization for high visibility (re-rendering using root-relative rem sizes scale)
  useEffect(() => {
    const root = document.documentElement;
    if (fontSize === 'medium') {
      root.style.fontSize = '17.5px';
    } else if (fontSize === 'large') {
      root.style.fontSize = '19.5px';
    } else if (fontSize === 'xl') {
      root.style.fontSize = '21.5px';
    } else {
      root.style.fontSize = '15.2px';
    }
    localStorage.setItem('atelier_font_size', fontSize);
  }, [fontSize]);

  // Load from localStorage or seeding
  useEffect(() => {
    const storedMenu = localStorage.getItem('atelier_menu_items');
    if (storedMenu) {
      setMenuItems(JSON.parse(storedMenu));
    } else {
      setMenuItems(INITIAL_MENU_ITEMS);
      localStorage.setItem('atelier_menu_items', JSON.stringify(INITIAL_MENU_ITEMS));
    }

    const storedConfig = localStorage.getItem('atelier_payment_config');
    if (storedConfig) {
      setPaymentConfig(JSON.parse(storedConfig));
    } else {
      setPaymentConfig(DEFAULT_PAYMENT_CONFIG);
      localStorage.setItem('atelier_payment_config', JSON.stringify(DEFAULT_PAYMENT_CONFIG));
    }

    const storedOrders = localStorage.getItem('atelier_orders');
    if (storedOrders) {
      setOrders(JSON.parse(storedOrders));
    } else {
      setOrders(SEED_ORDERS);
      localStorage.setItem('atelier_orders', JSON.stringify(SEED_ORDERS));
    }
  }, []);

  // Save changes helper
  const handleUpdateMenu = (newMenu: MenuItem[]) => {
    setMenuItems(newMenu);
    localStorage.setItem('atelier_menu_items', JSON.stringify(newMenu));
  };

  const handleUpdatePaymentConfig = (newConfig: PaymentConfig) => {
    setPaymentConfig(newConfig);
    localStorage.setItem('atelier_payment_config', JSON.stringify(newConfig));
  };

  // Kitchen/Delivery order managers
  const handleCreateOrder = (orderData: Omit<Order, 'id' | 'createdAt' | 'status'>) => {
    const newOrder: Order = {
      ...orderData,
      id: `COR-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      status: 'pending'
    };
    
    const nextOrders = [newOrder, ...orders];
    setOrders(nextOrders);
    localStorage.setItem('atelier_orders', JSON.stringify(nextOrders));
  };

  const handleUpdateOrderStatus = (orderId: string, nextStatus: Order['status']) => {
    const nextOrders = orders.map(ord => {
      if (ord.id === orderId) {
        return { 
          ...ord, 
          status: nextStatus,
          // Calculate driver commission rate flat-pay on complete delivery
          driverCommission: nextStatus === 'delivered' ? 450 : ord.driverCommission
        };
      }
      return ord;
    });
    setOrders(nextOrders);
    localStorage.setItem('atelier_orders', JSON.stringify(nextOrders));
  };

  const handleAssignDriver = (orderId: string, driverEmail: string) => {
    const nextOrders = orders.map(ord => {
      if (ord.id === orderId) {
        return { 
          ...ord, 
          driverId: driverEmail || undefined,
          driverCommission: driverEmail ? 450 : undefined 
        };
      }
      return ord;
    });
    setOrders(nextOrders);
    localStorage.setItem('atelier_orders', JSON.stringify(nextOrders));
  };

  const handleConfirmPayment = (orderId: string) => {
    const nextOrders = orders.map(ord => {
      if (ord.id === orderId) {
        return { ...ord, paymentDetailsConfirmed: true };
      }
      return ord;
    });
    setOrders(nextOrders);
    localStorage.setItem('atelier_orders', JSON.stringify(nextOrders));
  };

  const handleCancelOrder = (orderId: string) => {
    const nextOrders = orders.map(ord => {
      if (ord.id === orderId) {
        return { ...ord, status: 'cancelled' as const };
      }
      return ord;
    });
    setOrders(nextOrders);
    localStorage.setItem('atelier_orders', JSON.stringify(nextOrders));
  };

  const handleCompleteDelivery = (orderId: string) => {
    handleUpdateOrderStatus(orderId, 'delivered');
  };

  return (
    <div className="min-h-screen bg-[#141312] text-[#faf6f0] flex flex-col font-sans selection:bg-[#d32f2f]/30">
      
      {/* 🛠️ DEVELOPER SIMULATOR HUD PANEL (Top Static Bar) */}
      <div className="bg-[#0c0b0a] border-b border-[#faf6f0]/10 p-3 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
            <h5 className="text-[11px] font-mono font-bold tracking-widest text-[#a39b94] uppercase">
              Consola del Simulador: Atelier Corigliano
            </h5>
          </div>

          {/* Quick Switching Buttons with Level Badges */}
          <div className="flex flex-wrap gap-1.5 bg-[#141312] p-1 rounded-lg border border-[#faf6f0]/5">
            <button
              onClick={() => setRole('client')}
              className={`px-3 py-1.5 rounded-md text-[11px] font-bold font-mono transition-all flex items-center gap-1.5 ${
                role === 'client'
                  ? 'bg-[#d32f2f] text-white shadow shadow-[#d32f2f]/30'
                  : 'text-[#a39b94] hover:text-[#faf6f0]'
              }`}
            >
              <ShoppingBag className="w-3 h-3" />
              🛒 Cliente (Público)
            </button>

            <button
              onClick={() => setRole('employee')}
              className={`px-3 py-1.5 rounded-md text-[11px] font-bold font-mono transition-all flex items-center gap-1.2 ${
                role === 'employee'
                  ? 'bg-blue-600 text-white shadow shadow-blue-500/20'
                  : 'text-[#a39b94] hover:text-[#faf6f0]'
              }`}
            >
              <ChefHat className="w-3 h-3" />
              👨‍🍳 Cocina-Menú (Nivel 2)
            </button>

            <button
              onClick={() => setRole('driver')}
              className={`px-3 py-1.5 rounded-md text-[11px] font-bold font-mono transition-all flex items-center gap-1.2 ${
                role === 'driver'
                  ? 'bg-orange-500 text-white shadow shadow-orange-500/20'
                  : 'text-[#a39b94] hover:text-[#faf6f0]'
              }`}
            >
              <Bike className="w-3 h-3" />
              🛵 Repartidor (Nivel 3)
            </button>

            <button
              onClick={() => setRole('owner')}
              className={`px-3 py-1.5 rounded-md text-[11px] font-bold font-mono transition-all flex items-center gap-1.2 ${
                role === 'owner'
                  ? 'bg-purple-600 text-white shadow shadow-purple-500/20'
                  : 'text-[#a39b94] hover:text-[#faf6f0]'
              }`}
            >
              <Shield className="w-3 h-3" />
              👑 Dueño / Admin (Nivel 1)
            </button>
          </div>
        </div>
      </div>

      {/* Guide explanatory message container */}
      {showSimInfo && (
        <div className="bg-[#1e1c1a] border-b border-[#faf6f0]/5 py-2.5 px-4 text-xs font-mono text-[#a39b94] relative overflow-hidden">
          <div className="max-w-7xl mx-auto flex items-start sm:items-center justify-between gap-3 text-[10px] leading-relaxed">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-yellow-500 shrink-0" />
              <span>
                <strong>Guía del Evaluador:</strong> Interactúa en <strong>Cliente</strong> para realizar un pedido. Luego canjea tu rol en la barra de arriba a <strong>Empleado</strong> u <strong>Dueño</strong> para despacharlo a cocina, asignar delivery, verificar CBU, o auditar el Back-Office Financiero. Todo se sincroniza mediante localStorage.
              </span>
            </div>
            <button 
              onClick={() => setShowSimInfo(false)}
              className="text-[#d32f2f] hover:underline uppercase font-bold shrink-0 text-[10px]"
            >
              Cerrar Guía
            </button>
          </div>
        </div>
      )}

      {/* Primary Container Body */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 space-y-8">
        
        {/* Navigation Indicator / Breadcrumbs depending on role */}
        <div className="flex items-center justify-between border-b border-[#faf6f0]/5 pb-4">
          <div className="space-y-0.5">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#d32f2f]">
              Cantina Gastronómica • Atelier Corigliano
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[#faf6f0] text-xl font-bold font-sans">
                {role === 'client' && 'Atelier Virtual • Salón de Pedidos'}
                {role === 'employee' && 'Centro de Despacho & Cocina'}
                {role === 'driver' && 'Bitácora y Rutas de Reparto'}
                {role === 'owner' && 'Consola de Dirección General'}
              </span>
              
              {/* Badge for role levels */}
              <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-bold border uppercase ${
                role === 'client' ? 'bg-neutral-800 text-neutral-400 border-neutral-700/50' :
                role === 'employee' ? 'bg-blue-600/15 text-blue-400 border-blue-500/20' :
                role === 'driver' ? 'bg-orange-500/15 text-orange-400 border-orange-500/20' :
                'bg-purple-600/15 text-purple-400 border-purple-500/20'
              }`}>
                {role === 'client' ? 'Nivel 0: Público' :
                 role === 'employee' ? 'Nivel 2: Cocina/Catálogo' :
                 role === 'driver' ? 'Nivel 3: Reparto/Delivery' :
                 'Nivel 1: Dueño Total'}
              </span>
            </div>
          </div>

          <div className="text-right font-mono text-[10px] text-[#a39b94] hidden sm:block">
            <div>Buenos Aires, AR</div>
            <div className="text-yellow-500">Servicio de Comidas Activo</div>
          </div>
        </div>

        {/* Dynamic viewport renderer conditional on roles */}
        <AnimatePresence mode="wait">
          <motion.div
            key={role}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
          >
            {role === 'client' && (
              <ClientView 
                menuItems={menuItems} 
                paymentConfig={paymentConfig} 
                onSubmitOrder={handleCreateOrder}
                activeOrders={orders}
              />
            )}

            {role === 'employee' && (
              <div className="space-y-12">
                <KitchenView 
                  orders={orders}
                  currentUserRole={role}
                  onUpdateOrderStatus={handleUpdateOrderStatus}
                  onAssignDriver={handleAssignDriver}
                  onConfirmPayment={handleConfirmPayment}
                  onCancelOrder={handleCancelOrder}
                  fontSize={fontSize}
                  onFontSizeChange={setFontSize}
                />
                
                {/* Kitchen roles also have edit capabilities to catalog/payment alias as requested */}
                <div className="pt-8 border-t border-[#faf6f0]/10">
                  <div className="p-4 bg-[#1e1c1a] border border-[#faf6f0]/15 rounded-xl mb-4">
                    <h4 className="text-sm font-semibold font-mono text-yellow-500 flex items-center gap-1">
                      <BookOpen className="w-4 h-4" /> Acceso Nivel 2: Edición de Receta & Pasarelas
                    </h4>
                    <p className="text-xs text-[#a39b94] mt-0.5">
                      Como Empleado de Nivel 2, estás autorizado para modificar los precios del menú semanal y configurar alias de pago CBU, pero tu acceso a estadísticas netas del dueño se encuentra bloqueado.
                    </p>
                  </div>
                  <AdminView 
                    menuItems={menuItems} 
                    paymentConfig={paymentConfig} 
                    orders={orders} 
                    currentUserRole={role}
                    onUpdateMenu={handleUpdateMenu}
                    onUpdatePaymentConfig={handleUpdatePaymentConfig}
                    fontSize={fontSize}
                    onFontSizeChange={setFontSize}
                  />
                </div>
              </div>
            )}

            {role === 'driver' && (
              <DeliveryView 
                orders={orders} 
                onCompleteDelivery={handleCompleteDelivery}
              />
            )}

             {role === 'owner' && (
              <div className="space-y-12">
                {/* Dueño has access to ALL sections in the system: kitchen active orders, delivery panel, and financial statistics */}
                <div className="p-4 bg-purple-950/20 border border-purple-500/30 rounded-xl mb-4">
                  <h4 className="text-sm font-semibold font-mono text-purple-400 flex items-center gap-1.5">
                    <Shield className="w-4 h-4" /> Acceso Global Nivel 1: Dueño Irrestricto
                  </h4>
                  <p className="text-xs text-[#a39b94] mt-0.5">
                    Como propietario de Atelier Corigliano, tienes acceso total e integrativo a todos los módulos: cocina en vivo, control de repartidores, catálogo, pasarelas de cobro e informes comitentes.
                  </p>
                </div>
 
                {/* Display metric stats & catalog configuration */}
                <AdminView 
                  menuItems={menuItems} 
                  paymentConfig={paymentConfig} 
                  orders={orders} 
                  currentUserRole={role}
                  onUpdateMenu={handleUpdateMenu}
                  onUpdatePaymentConfig={handleUpdatePaymentConfig}
                  fontSize={fontSize}
                  onFontSizeChange={setFontSize}
                />
 
                {/* Kitchen monitor nested */}
                <div className="pt-8 border-t border-[#faf6f0]/10">
                  <h3 className="text-base font-bold mb-4 font-sans text-purple-400 uppercase tracking-wider font-mono">Consola de Comoperaciones en Cocina</h3>
                  <KitchenView 
                    orders={orders}
                    currentUserRole={role}
                    onUpdateOrderStatus={handleUpdateOrderStatus}
                    onAssignDriver={handleAssignDriver}
                    onConfirmPayment={handleConfirmPayment}
                    onCancelOrder={handleCancelOrder}
                    fontSize={fontSize}
                    onFontSizeChange={setFontSize}
                  />
                </div>

                {/* Delivery matching nested */}
                <div className="pt-8 border-t border-[#faf6f0]/10">
                  <h3 className="text-base font-bold mb-4 font-sans text-purple-400 uppercase tracking-wider font-mono">Monitoreo de Repartos y Comisiones</h3>
                  <DeliveryView 
                    orders={orders} 
                    onCompleteDelivery={handleCompleteDelivery}
                  />
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Main footer layout with classic aesthetic Italian stamp */}
      <footer className="bg-[#0c0b0a] border-t border-[#faf6f0]/10 py-8 text-center text-xs text-[#a39b94] font-mono space-y-2 mt-auto">
        <p className="text-[#faf6f0] tracking-widest font-sans font-bold uppercase text-[10px]">Atelier Corigliano</p>
        <p className="max-w-md mx-auto text-[10px] leading-relaxed">
          Garantía gastronómica tradicional desde una de las cantinas más elegantes de Buenos Aires. Tecnología premium para un servicio artesanal soberbio.
        </p>
        <p className="text-[9px] text-[#a39b94]/60">
          © 2026 Atelier Corigliano. Todos los derechos reservados.
        </p>
      </footer>
    </div>
  );
}
