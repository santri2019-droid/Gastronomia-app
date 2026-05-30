/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Order } from '../types';
import { MOCK_DRIVERS } from '../data';
import { Bike, Navigation, MapPin, DollarSign, CheckCircle2, Phone, Compass, Receipt, Shield, Users } from 'lucide-react';

interface DeliveryViewProps {
  orders: Order[];
  onCompleteDelivery: (orderId: string) => void;
}

export default function DeliveryView({ orders, onCompleteDelivery }: DeliveryViewProps) {
  const [selectedDriverEmail, setSelectedDriverEmail] = useState<string>(MOCK_DRIVERS[0].email);

  // Get active driver's details
  const activeDriver = MOCK_DRIVERS.find(d => d.email === selectedDriverEmail) || MOCK_DRIVERS[0];

  // Map orders assigned to this driver
  const assignedOrders = orders.filter(o => o.driverId === selectedDriverEmail);
  const activeDeliveries = assignedOrders.filter(o => o.status === 'on-the-way');
  const completedDeliveries = assignedOrders.filter(o => o.status === 'delivered');

  // Compute commissions: flat rate of $450 per finished delivery or 15% of delivery fee
  const commissionsEarned = completedDeliveries.length * 450; 

  return (
    <div className="space-y-6 text-[#faf6f0]">
      {/* Driver Switcher upper header */}
      <div className="bg-[#1e1c1a] border border-[#faf6f0]/10 p-5 rounded-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-sans text-xl font-semibold flex items-center gap-2">
              <Bike className="w-6 h-6 text-[#d32f2f]" />
              Rutas y Despacho del Repartidor (Nivel 3)
            </h2>
            <p className="text-xs text-[#a39b94]">
              Acceso restringido a entregas en ruta, direcciones geolocalizadas virtuales y cálculo de comisiones activas.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-[#a39b94]">Seleccionar Chofer:</span>
            <select
              value={selectedDriverEmail}
              onChange={(e) => setSelectedDriverEmail(e.target.value)}
              className="bg-[#262320] border border-[#faf6f0]/10 rounded-lg text-xs text-[#faf6f0] p-2 focus:outline-none focus:border-[#d32f2f] font-mono"
            >
              {MOCK_DRIVERS.map(drv => (
                <option key={drv.email} value={drv.email}>{drv.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Rider Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs pt-2 border-t border-[#faf6f0]/5">
          <div className="bg-[#262320] p-3 rounded-lg border border-[#faf6f0]/5">
            <span className="text-[#a39b94] text-[10px] uppercase block">Entregas Activas</span>
            <span className="text-lg font-bold text-yellow-500">{activeDeliveries.length} pedidos</span>
          </div>
          <div className="bg-[#262320] p-3 rounded-lg border border-[#faf6f0]/5">
            <span className="text-[#a39b94] text-[10px] uppercase block">Completados Hoy</span>
            <span className="text-lg font-bold text-[#2e7d32]">{completedDeliveries.length} viajes</span>
          </div>
          <div className="bg-[#262320] p-3 rounded-lg border border-[#faf6f0]/5">
            <span className="text-[#a39b94] text-[10px] uppercase block">Comisiones Acumuladas</span>
            <span className="text-lg font-bold text-blue-400">${commissionsEarned.toLocaleString('es-AR')} ARS</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Deliveries Queue (Left) */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-sans text-base font-semibold flex items-center gap-2 text-yellow-500">
            <Compass className="w-4 h-4" />
            Entregas en Tránsito ({activeDeliveries.length})
          </h3>

          {activeDeliveries.length === 0 ? (
            <div className="p-12 text-center bg-[#1e1c1a] border border-[#faf6f0]/5 rounded-xl text-[#a39b94] space-y-2">
              <CheckCircle2 className="w-8 h-8 text-[#2e7d32] mx-auto" />
              <p className="text-sm">¡Sin repartos pendientes en tránsito!</p>
              <p className="text-xs text-[#a39b94]">Asigna pedidos a este chofer desde el panel de Cocina superior para verlos aquí.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeDeliveries.map(order => {
                // Determine cash collect amount
                const mustCollectCash = order.paymentMethod === 'cash';
                const mustPayByCard = order.paymentMethod === 'card_pos';

                return (
                  <div 
                    key={order.id} 
                    className="bg-[#1e1c1a] border border-l-4 border-yellow-500/60 border-t-[#faf6f0]/5 border-r-[#faf6f0]/5 border-b-[#faf6f0]/5 rounded-xl p-5 space-y-4 flex flex-col justify-between"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-mono font-extrabold text-[#faf6f0]">{order.id}</span>
                          <span className="text-[10px] font-mono tracking-widest uppercase bg-yellow-500/10 text-yellow-500 px-2 py-0.5 rounded border border-yellow-500/20">
                            En viaje
                          </span>
                        </div>
                        
                        <div className="space-y-1.5 pt-1 text-xs">
                          <h4 className="font-bold text-[#faf6f0] text-sm flex items-center gap-1.5">
                            <Navigation className="w-4 h-4 text-[#d32f2f]" />
                            {order.clientAddress}
                          </h4>
                          <p className="text-[#a39b94] font-mono">Cliente: {order.clientName} | Telf: <span className="text-[#faf6f0] underline">{order.clientPhone}</span></p>
                        </div>
                      </div>

                      {/* Cash collection alert container */}
                      <div className="p-3 bg-yellow-500/5 rounded-lg border border-yellow-500/20 text-xs font-mono text-right shrink-0">
                        {mustCollectCash ? (
                          <>
                            <span className="text-yellow-500 font-bold block">COBRAR EFECTIVO</span>
                            <span className="text-base font-extrabold text-[#faf6f0]">${order.total.toLocaleString('es-AR')}</span>
                          </>
                        ) : mustPayByCard ? (
                          <>
                            <span className="text-orange-400 font-bold block">COBRAR CON POS</span>
                            <span className="text-base font-extrabold text-[#faf6f0]">${order.total.toLocaleString('es-AR')}</span>
                          </>
                        ) : (
                          <>
                            <span className="text-[#2e7d32] font-bold block">TRANSFERENCIA OK</span>
                            <span className="text-xs text-[#a39b94]">No colectar efectivo</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Order summary products listed */}
                    <div className="text-xs bg-[#262320]/40 p-3 rounded-lg">
                      <span className="text-[10px] text-[#a39b94] uppercase font-mono block mb-1">Items de la entrega:</span>
                      <ul className="space-y-1 bullet-list text-[#a39b94]">
                        {order.items.map((it, idx) => (
                          <li key={idx} className="flex justify-between">
                            <span>• {it.quantity}x {it.name}</span>
                            {it.notes && <span className="text-yellow-500 italic text-[10px]">({it.notes})</span>}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 pt-2 border-t border-[#faf6f0]/5 justify-end">
                      <a 
                        href={`https://wa.me/${order.clientPhone.replace(/\D/g, '')}`} 
                        target="_blank" 
                        rel="noreferrer"
                        className="bg-[#2e7d32]/10 hover:bg-[#2e7d32]/20 border border-[#2e7d32]/30 text-[#2e7d32] text-xs font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 transition-colors"
                      >
                        <Phone className="w-4 h-4" />
                        Chatear WhatsApp / Llamar
                      </a>

                      <button
                        onClick={() => onCompleteDelivery(order.id)}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-5 py-2.5 rounded-lg flex items-center gap-2 transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Marcar como Entregado
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Historic logs of delivery (Right) */}
        <div className="space-y-4">
          <h3 className="font-sans text-base font-semibold flex items-center gap-2 text-[#2e7d32]">
            <CheckCircle2 className="w-4 h-4" />
            Entregados Recientemente
          </h3>

          {completedDeliveries.length === 0 ? (
            <div className="p-8 text-center bg-[#1e1c1a] border border-[#faf6f0]/5 rounded-xl text-[#a39b94] text-xs">
              <p>Ningún pedido completado por este chofer hoy.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1">
              {completedDeliveries.map(order => (
                <div key={order.id} className="p-3 bg-[#262320]/60 border border-[#faf6f0]/5 rounded-lg text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-[#faf6f0]">{order.id}</span>
                    <span className="text-[#2e7d32] font-semibold flex items-center gap-1 text-[10px]">
                      Entregado ✓
                    </span>
                  </div>
                  <div className="text-[11px] text-[#a39b94]">
                    <p className="line-clamp-1">{order.clientAddress}</p>
                    <p className="mt-0.5 font-mono text-[9px] text-[#d32f2f]">+${450} ARS Comisión</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
