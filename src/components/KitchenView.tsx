/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Order, Role } from '../types';
import { MOCK_DRIVERS } from '../data';
import { ChefHat, Bike, Check, CheckCircle2, AlertCircle, ShoppingBag, XCircle, Printer, DollarSign, Clock, Users, User, Phone, MapPin, ReceiptText, Type } from 'lucide-react';
import { motion } from 'motion/react';

interface KitchenViewProps {
  orders: Order[];
  currentUserRole: Role;
  onUpdateOrderStatus: (id: string, nextStatus: Order['status']) => void;
  onAssignDriver: (orderId: string, driverId: string) => void;
  onConfirmPayment: (orderId: string) => void;
  onCancelOrder: (orderId: string) => void;
  fontSize?: string;
  onFontSizeChange?: (size: string) => void;
}

export default function KitchenView({ 
  orders, 
  currentUserRole,
  onUpdateOrderStatus, 
  onAssignDriver, 
  onConfirmPayment,
  onCancelOrder,
  fontSize,
  onFontSizeChange
}: KitchenViewProps) {
  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState<Order | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'cooking' | 'pending' | 'delivery' | 'delivered'>('all');
  const [copied, setCopied] = useState(false);
  const [viewingProof, setViewingProof] = useState<string | null>(null);

  // Filter orders based on tabs
  const filteredOrders = orders.filter(ord => {
    if (activeTab === 'all') return ord.status !== 'cancelled';
    if (activeTab === 'pending') return ord.status === 'pending';
    if (activeTab === 'cooking') return ord.status === 'cooking';
    if (activeTab === 'delivery') return ord.status === 'on-the-way';
    if (activeTab === 'delivered') return ord.status === 'delivered';
    return true;
  });

  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return (
          <span className="px-2.5 py-1 text-xs font-mono font-semibold rounded-full bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 animate-pulse">
            Pendiente Cola
          </span>
        );
      case 'cooking':
        return (
          <span className="px-2.5 py-1 text-xs font-mono font-semibold rounded-full bg-[#d32f2f]/10 text-[#d32f2f] border border-[#d32f2f]/20">
            En Cocción
          </span>
        );
      case 'on-the-way':
        return (
          <span className="px-2.5 py-1 text-xs font-mono font-semibold rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
            Reparto en Ruta
          </span>
        );
      case 'delivered':
        return (
          <span className="px-2.5 py-1 text-xs font-mono font-semibold rounded-full bg-[#2e7d32]/10 text-[#2e7d32] border border-[#2e7d32]/20">
            Completado
          </span>
        );
      case 'cancelled':
        return (
          <span className="px-2.5 py-1 text-xs font-mono font-semibold rounded-full bg-red-950/20 text-red-500 border border-red-500/20">
            Cancelado
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 text-[#faf6f0]">
      {/* Upper Indicators */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#1e1c1a] border border-[#faf6f0]/10 p-5 rounded-xl">
        <div className="space-y-1">
          <h2 className="font-sans text-xl font-semibold flex items-center gap-2">
            <ChefHat className="w-6 h-6 text-[#d32f2f]" />
            Panel Operativo de Cocina
          </h2>
          <p className="text-xs text-[#a39b94]">
            Cola activa de pedidos, asignaciones rápidas y despacho seguro. Rol Actual: <span className="font-mono text-[#faf6f0] capitalize font-bold">{currentUserRole === 'owner' ? 'Dueño (Nivel 1)' : 'Empleado Gestor (Nivel 2)'}</span>.
          </p>
        </div>

        {/* Controls and Counts indicators */}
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

          <div className="flex gap-3 text-xs font-mono">
            <div className="bg-[#262320] border border-[#faf6f0]/5 py-2 px-3 rounded-lg text-center">
              <span className="block text-[#a39b94] text-[10px]">PENDIENTES</span>
              <span className="text-base font-bold text-yellow-500">{orders.filter(o => o.status === 'pending').length}</span>
            </div>
            <div className="bg-[#262320] border border-[#faf6f0]/5 py-2 px-3 rounded-lg text-center">
              <span className="block text-[#a39b94] text-[10px]">EN COCCIÓN</span>
              <span className="text-base font-bold text-[#d32f2f]">{orders.filter(o => o.status === 'cooking').length}</span>
            </div>
            <div className="bg-[#262320] border border-[#faf6f0]/5 py-2 px-3 rounded-lg text-center">
              <span className="block text-[#a39b94] text-[10px]">EN REPARTO</span>
              <span className="text-base font-bold text-blue-400">{orders.filter(o => o.status === 'on-the-way').length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex flex-wrap gap-2 pb-1 border-b border-[#faf6f0]/5">
        {[
          { id: 'all', label: 'Todos los Pedidos' },
          { id: 'pending', label: 'Pendientes' },
          { id: 'cooking', label: 'En Horno/Cocina' },
          { id: 'delivery', label: 'En Camino / Despachados' },
          { id: 'delivered', label: 'Entregados' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-[#d32f2f]/10 text-[#d32f2f] border border-[#d32f2f]/30 font-bold'
                : 'bg-transparent text-[#a39b94] hover:text-[#faf6f0]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Blank cases */}
      {filteredOrders.length === 0 && (
        <div className="p-12 text-center bg-[#1e1c1a] border border-[#faf6f0]/5 rounded-xl text-[#a39b94] space-y-2">
          <ShoppingBag className="w-8 h-8 mx-auto opacity-30 text-[#d32f2f]" />
          <p className="text-sm">No existen comandas activas en esta sección.</p>
        </div>
      )}

      {/* Grid of Command Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredOrders.map(order => (
          <div 
            key={order.id} 
            className="bg-[#1e1c1a] border border-[#faf6f0]/10 rounded-xl overflow-hidden shadow-xl flex flex-col justify-between"
          >
            {/* Card Header info */}
            <div className="p-4 border-b border-[#faf6f0]/5 bg-[#262320]/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-bold text-[#faf6f0]">{order.id}</span>
                {getStatusBadge(order.status)}
              </div>
              
              <div className="space-y-1 text-xs">
                <span className="font-medium text-[#faf6f0] block flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#d32f2f]" />
                  {order.clientName}
                </span>
                <span className="text-[#a39b94] block flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#a39b94]" />
                  {order.clientPhone}
                </span>
                <span className="text-[#a39b94] block font-mono truncate flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#a39b94]" />
                  {order.clientAddress}
                </span>
              </div>
            </div>

            {/* Comanda Dish Items */}
            <div className="p-4 flex-1 space-y-3">
              <span className="text-[10px] font-mono tracking-wider text-[#a39b94] uppercase block">Ítems de Cocina</span>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-start text-xs border-b border-[#faf6f0]/5 pb-1.5">
                    <div className="space-y-0.5">
                      <span className="font-semibold text-[#faf6f0]">
                        {item.quantity}x {item.name}
                      </span>
                      {item.notes && (
                        <p className="text-[10px] text-yellow-500 italic block">Obs: {item.notes}</p>
                      )}
                    </div>
                    <span className="text-[#a39b94] font-mono">${item.price.toLocaleString('es-AR')}</span>
                  </div>
                ))}
              </div>

              {/* Extras metrics and payment method info */}
              <div className="pt-2 bg-[#262320]/60 rounded-lg p-2.5 border border-[#faf6f0]/5 space-y-2 text-xs">
                <div className="flex justify-between font-mono">
                  <span className="text-[#a39b94]">Canal:</span>
                  <span className="capitalize">{order.deliveryType === 'delivery' ? 'A Domicilio' : 'Take Away'}</span>
                </div>
                <div className="flex justify-between font-mono">
                  <span className="text-[#a39b94]">Modalidad Pago:</span>
                  <span className="uppercase text-yellow-500 font-bold">
                    {order.paymentMethod === 'cash' ? 'Efectivo' : order.paymentMethod === 'transfer' ? 'Transferencia' : 'POS Tarjeta'}
                  </span>
                </div>

                {/* Transfer Check Action */}
                {order.paymentMethod === 'transfer' && (
                  <div className="space-y-2 pt-1 border-t border-[#faf6f0]/5 font-mono">
                    <div className="flex items-center justify-between">
                      <span className="text-[#a39b94] text-[10px]">Pago Verificado:</span>
                      {order.paymentDetailsConfirmed ? (
                        <span className="text-[#2e7d32] font-semibold text-[10px] flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> CONFIRMADO
                        </span>
                      ) : (
                        <button
                          onClick={() => onConfirmPayment(order.id)}
                          className="text-[10px] bg-[#2e7d32]/20 hover:bg-[#2e7d32] border border-[#2e7d32]/40 text-[#2e7d32] hover:text-white px-2 py-0.5 rounded transition-all"
                        >
                          Marcar Verificado
                        </button>
                      )}
                    </div>
                    {order.paymentProof && (
                      <div className="flex justify-end">
                        <button
                          onClick={() => setViewingProof(order.paymentProof || null)}
                          className="text-[9px] bg-[#faf6f0]/5 hover:bg-[#faf6f0]/15 text-[#faf6f0] border border-[#faf6f0]/10 px-2 py-1 rounded transition-all font-sans font-semibold flex items-center gap-1"
                        >
                          Ver Comprobante Adjunto
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Actions and Next State Advancer */}
            <div className="p-4 border-t border-[#faf6f0]/5 bg-[#141312]/30 space-y-3">
              {/* Delivery Assignment Widget */}
              {order.deliveryType === 'delivery' && order.status !== 'delivered' && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono tracking-wider text-[#a39b94] uppercase block">Asignar Repartidor</span>
                  <select
                    value={order.driverId || ''}
                    onChange={(e) => onAssignDriver(order.id, e.target.value)}
                    className="w-full bg-[#262320] border border-[#faf6f0]/10 rounded-lg text-xs text-[#faf6f0] p-2 focus:outline-none focus:border-[#d32f2f]"
                  >
                    <option value="">-- Sin Asignar / Pendiente --</option>
                    {MOCK_DRIVERS.map(drv => (
                      <option key={drv.email} value={drv.email}>{drv.name}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex gap-2 text-xs">
                {/* Print comanda simulation */}
                <button
                  onClick={() => setSelectedReceiptOrder(order)}
                  className="flex-1 bg-[#262320] hover:bg-[#312d29] text-[#faf6f0] border border-[#faf6f0]/10 p-2.5 rounded-lg flex items-center justify-center gap-1.5 transition-all text-xs"
                  title="Ver Ticket de Control"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Boleta
                </button>

                {/* Main status advancer */}
                {order.status === 'pending' && (
                  <button
                    onClick={() => onUpdateOrderStatus(order.id, 'cooking')}
                    className="flex-[2] bg-[#d32f2f] hover:bg-[#b71c1c] text-white p-2.5 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <ChefHat className="w-3.5 h-3.5" />
                    Pasar a Cocina
                  </button>
                )}

                {order.status === 'cooking' && (
                  <button
                    onClick={() => onUpdateOrderStatus(order.id, 'on-the-way')}
                    className="flex-[2] bg-blue-600 hover:bg-blue-700 text-white p-2.5 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Bike className="w-3.5 h-3.5" />
                    Listo p/ Enviar
                  </button>
                )}

                {order.status === 'on-the-way' && (
                  <button
                    onClick={() => onUpdateOrderStatus(order.id, 'delivered')}
                    className="flex-[2] bg-[#2e7d32] hover:bg-[#1b5e20] text-white p-2.5 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Entregar Orden
                  </button>
                )}

                {order.status === 'delivered' && (
                  <div className="flex-[2] text-center text-[#2e7d32] bg-[#2e7d32]/10 border border-[#2e7d32]/25 rounded-lg flex items-center justify-center font-bold">
                    Completado ✓
                  </div>
                )}
              </div>

              {/* Delete / Cancel option for admin */}
              {order.status !== 'delivered' && (
                <button
                  onClick={() => {
                    if (confirm('¿Está seguro de que desea cancelar esta comanda?')) {
                      onCancelOrder(order.id);
                    }
                  }}
                  className="w-full text-center text-[10px] text-[#a39b94] hover:text-red-500 transition-colors font-mono hover:underline"
                >
                  Cancelar comanda gastronómica
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Printing Ticket Dialog simulated overlay */}
      {selectedReceiptOrder && (
        <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4">
          <div className="bg-[#faf6f0] text-[#141312] p-6 rounded-lg max-w-sm w-full font-mono text-xs shadow-2xl relative space-y-4 border-2 border-dashed border-[#141312]/30">
            {/* Header copy */}
            <div className="text-center space-y-1 border-b border-dashed border-[#141312]/40 pb-4">
              <h3 className="font-bold text-sm tracking-widest uppercase">Atelier Corigliano</h3>
              <p className="text-[10px]">ROTISERIA & COMIDAS POR PESO</p>
              <p className="text-[9px]">Buenos Aires, Argentina | Fundada en 1954</p>
              <p className="text-[9px] mt-1">{new Date(selectedReceiptOrder.createdAt).toLocaleString('es-AR')}</p>
            </div>

            {/* Ticket Metadata */}
            <div className="space-y-1">
              <div><strong>Ticket ID:</strong> {selectedReceiptOrder.id}</div>
              <div><strong>Cliente:</strong> {selectedReceiptOrder.clientName}</div>
              <div><strong>Tel:</strong> {selectedReceiptOrder.clientPhone}</div>
              <div className="truncate"><strong>Dirección:</strong> {selectedReceiptOrder.clientAddress}</div>
              <div><strong>Estado Pago:</strong> {selectedReceiptOrder.paymentMethod === 'transfer' ? 'Transferencia ' + (selectedReceiptOrder.paymentDetailsConfirmed ? '(Verificado)' : '(Pendiente Verific)') : selectedReceiptOrder.paymentMethod === 'cash' ? 'Efectivo contra entrega' : 'POS Tarjeta Móvil'}</div>
              {selectedReceiptOrder.paymentProof && (
                <div className="pt-1.5 border-t border-dashed border-[#141312]/20 mt-1.5">
                  <span className="text-[10px] text-[#141312] font-mono block mb-1">Evidencia de pago:</span>
                  <button
                    type="button"
                    onClick={() => setViewingProof(selectedReceiptOrder.paymentProof || null)}
                    className="w-full text-center py-1 bg-[#141312] hover:bg-[#262320] rounded font-bold text-white transition-all uppercase tracking-wider text-[9px] font-sans"
                  >
                    Ver Comprobante
                  </button>
                </div>
              )}
            </div>

            {/* Items list */}
            <div className="border-t border-b border-dashed border-[#141312]/40 py-2 space-y-1">
              <div className="flex justify-between font-bold text-[10px]">
                <span>ÍTEM DESCRIPCION</span>
                <span>MONTO</span>
              </div>
              {selectedReceiptOrder.items.map((it, i) => (
                <div key={i} className="flex justify-between">
                  <span>{it.quantity}x {it.name}</span>
                  <span>${it.price.toLocaleString('es-AR')}</span>
                </div>
              ))}
            </div>

            {/* Totals table */}
            <div className="space-y-1 text-right">
              <div className="flex justify-between">
                <span>COMIDA SUBTOTAL:</span>
                <span>${selectedReceiptOrder.subtotal.toLocaleString('es-AR')}</span>
              </div>
              {selectedReceiptOrder.deliveryFee > 0 && (
                <div className="flex justify-between">
                  <span>DELIVERY FEE:</span>
                  <span>${selectedReceiptOrder.deliveryFee.toLocaleString('es-AR')}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-sm pt-1 border-t border-[#141312]/20">
                <span>TOTAL A PAGAR:</span>
                <span>${selectedReceiptOrder.total.toLocaleString('es-AR')}</span>
              </div>
            </div>

            {/* Footer advice */}
            <div className="text-center text-[9px] text-[#141312]/75 border-t border-dashed border-[#141312]/30 pt-4 space-y-1">
              <p>¡Gracias por elegir la elegancia de nuestro Atelier!</p>
              <p>Rotisería de Autor de Alta Cantina</p>
            </div>

            {/* Print/Exit buttons */}
            <div className="pt-2 flex gap-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(JSON.stringify(selectedReceiptOrder, null, 2));
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className={`flex-1 p-2 text-center rounded font-semibold text-[10px] transition-all ${
                  copied ? 'bg-emerald-600 text-white' : 'bg-[#141312] hover:bg-[#262320] text-[#faf6f0]'
                }`}
              >
                {copied ? '¡Copiado!' : 'Copiar Datos'}
              </button>
              <button
                onClick={() => setSelectedReceiptOrder(null)}
                className="flex-1 bg-neutral-300 hover:bg-neutral-400 text-neutral-800 p-2 text-center rounded font-semibold text-[10px]"
              >
                Cerrar Ticket
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Overlay for Payment Proof */}
      {viewingProof && (
        <div className="fixed inset-0 bg-black/95 z-[90] flex flex-col items-center justify-center p-4">
          <div className="max-w-md w-full flex justify-end mb-2">
            <button
              onClick={() => setViewingProof(null)}
              className="bg-neutral-800 hover:bg-neutral-700 text-white rounded-full p-2.5 transition-all cursor-pointer"
              title="Cerrar"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="max-w-md w-full max-h-[80vh] overflow-auto bg-[#1e1c1a] border border-[#faf6f0]/10 rounded-2xl p-4 flex flex-col items-center justify-center gap-4 text-[#faf6f0]">
            <h4 className="text-sm font-sans font-medium text-[#faf6f0] text-center w-full pb-2 border-b border-[#faf6f0]/5">
              Comprobante de Transferencia Adjunto
            </h4>
            {viewingProof.startsWith('data:image/') ? (
              <img 
                src={viewingProof} 
                alt="Comprobante adjunto" 
                className="max-w-full max-h-[60vh] object-contain rounded-lg shadow-lg" 
              />
            ) : (
              <div className="py-8 text-center text-xs text-[#a39b94] space-y-3">
                <p>El archivo adjunto no es una imagen directamente visualizable.</p>
                <a
                  href={viewingProof}
                  download="comprobante_pago.pdf"
                  className="inline-flex bg-[#d32f2f] hover:bg-[#b71c1c] text-white px-4 py-2 rounded-lg text-xs font-semibold tracking-wider uppercase transition-colors"
                >
                  Descargar Documento / PDF
                </a>
              </div>
            )}
            <button
              onClick={() => setViewingProof(null)}
              className="mt-2 text-xs text-[#a39b94] hover:text-[#faf6f0] hover:underline"
            >
              Cerrar Vista
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
