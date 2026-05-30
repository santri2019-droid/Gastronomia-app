/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { MenuItem, Order } from '../types';
import { FileSpreadsheet, RefreshCw, CheckCircle2, AlertTriangle, Link2, LogOut, Info, Settings, Sparkles, TrendingUp, HelpCircle } from 'lucide-react';

interface GoogleSheetsSyncProps {
  orders: Order[];
  menuItems: MenuItem[];
}

export default function GoogleSheetsSync({ orders, menuItems }: GoogleSheetsSyncProps) {
  // Connection states
  const [accessToken, setAccessToken] = useState<string | null>(() => localStorage.getItem('atelier_sheets_token'));
  const [spreadsheetId, setSpreadsheetId] = useState<string>(() => localStorage.getItem('atelier_spreadsheet_id') || '');
  const [clientId, setClientId] = useState<string>(() => localStorage.getItem('atelier_sheets_client_id') || '1033282299839-4d6j7u5m3q66k06ff4909unrff1dge1m.apps.googleusercontent.com');
  
  // UI states
  const [isLoading, setIsLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{ message: string; type: 'idle' | 'success' | 'error' }>({ message: 'Preparado para sincronizar.', type: 'idle' });
  const [showConfig, setShowConfig] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  // Sync details from recent local storage
  const [lastSyncDate, setLastSyncDate] = useState<string | null>(() => localStorage.getItem('atelier_sheets_last_sync'));

  // Listen for message from popup redirect
  useEffect(() => {
    const handleAuthMessage = (event: MessageEvent) => {
      // Validate origin to avoid XSS
      const origin = event.origin;
      if (!origin.endsWith('.run.app') && !origin.includes('localhost')) {
        return;
      }
      
      if (event.data?.type === 'GOOGLE_SHEETS_AUTH_SUCCESS' && event.data?.token) {
        const token = event.data.token;
        setAccessToken(token);
        localStorage.setItem('atelier_sheets_token', token);
        setSyncStatus({
          message: '¡Conexión de Google exitosa! Ahora puedes vincular o crear una planilla.',
          type: 'success'
        });
      }
    };

    window.addEventListener('message', handleAuthMessage);
    return () => window.removeEventListener('message', handleAuthMessage);
  }, []);

  const handleConnectOAuth = () => {
    if (!clientId.trim()) {
      setSyncStatus({ message: 'Por favor, introduce un ID de Cliente OAuth válido.', type: 'error' });
      return;
    }

    localStorage.setItem('atelier_sheets_client_id', clientId);
    const redirectUri = window.location.origin;
    
    // Google OAuth 2.0 Implicit Flow URL
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` + 
      `client_id=${encodeURIComponent(clientId)}` + 
      `&redirect_uri=${encodeURIComponent(redirectUri)}` + 
      `&response_type=token` + 
      `&scope=${encodeURIComponent('https://www.googleapis.com/auth/spreadsheets')}` + 
      `&state=sheets_auth`;

    // Open connection popup
    const width = 600;
    const height = 700;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;
    
    const popup = window.open(
      authUrl,
      'AtelierSheetsAuth',
      `width=${width},height=${height},left=${left},top=${top},status=no,resizable=yes,scrollbars=yes`
    );

    if (!popup) {
      setSyncStatus({
        message: 'El navegador bloqueó la ventana emergente. Por favor, aprueba los popups en este sitio.',
        type: 'error'
      });
    }
  };

  const handleDisconnect = () => {
    setAccessToken(null);
    localStorage.removeItem('atelier_sheets_token');
    setSyncStatus({ message: 'Cuenta de Google desvinculada correctamente.', type: 'idle' });
  };

  const saveSpreadsheetId = (id: string) => {
    const cleaned = id.trim();
    setSpreadsheetId(cleaned);
    if (cleaned) {
      localStorage.setItem('atelier_spreadsheet_id', cleaned);
    } else {
      localStorage.removeItem('atelier_spreadsheet_id');
    }
  };

  // Helper to extract sheet ID from a full Google Sheets URL
  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const match = val.match(/\/d\/([a-zA-Z0-9-_]+)/);
    if (match && match[1]) {
      saveSpreadsheetId(match[1]);
      setSyncStatus({ message: 'ID de planilla extraído de la URL con éxito.', type: 'success' });
    } else {
      saveSpreadsheetId(val);
    }
  };

  // One-click creation of a brand new beautiful Spreadsheet with preconfigured sheets
  const handleCreateNewSpreadsheet = async () => {
    if (!accessToken) {
      setSyncStatus({ message: 'Primero conecta tu cuenta de Google mediante Google Login.', type: 'error' });
      return;
    }

    setIsLoading(true);
    setSyncStatus({ message: 'Creando planilla en Google Drive...', type: 'idle' });

    try {
      const response = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          properties: {
            title: "Atelier Corigliano - Gestión y Analíticas Gastronómicas"
          },
          sheets: [
            { properties: { title: "Base de Clientes" } },
            { properties: { title: "Ranking de Ventas" } },
            { properties: { title: "Facturación y Ganancias" } }
          ]
        })
      });

      if (!response.ok) {
        throw new Error(await response.text() || 'Error al crear planilla');
      }

      const data = await response.json();
      if (data.spreadsheetId) {
        saveSpreadsheetId(data.spreadsheetId);
        setSyncStatus({
          message: '¡Planilla creada con éxito! Lista para volcar datos.',
          type: 'success'
        });
      }
    } catch (err: any) {
      console.error(err);
      setSyncStatus({
        message: 'No se pudo crear la planilla. Tu token puede haber expirado, por favor vuelve a conectar.',
        type: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Main processing engine
  const handleSyncData = async () => {
    if (!accessToken) {
      setSyncStatus({ message: 'Primero conecta tu cuenta de Google.', type: 'error' });
      return;
    }
    if (!spreadsheetId) {
      setSyncStatus({ message: 'Proporciona un ID de Google Sheet o crea una planilla nueva.', type: 'error' });
      return;
    }

    setIsLoading(true);
    setSyncStatus({ message: 'Calculando analíticas y métricas...', type: 'idle' });

    try {
      // 1. Process "Base de Clientes" data
      const uniqueClientsMap: {
        [phone: string]: {
          name: string;
          address: string;
          ordersCount: number;
          totalSpent: number;
          purchasesThisMonth: number;
        }
      } = {};

      orders.forEach(o => {
        if (!uniqueClientsMap[o.clientPhone]) {
          uniqueClientsMap[o.clientPhone] = {
            name: o.clientName,
            address: o.clientAddress,
            ordersCount: 0,
            totalSpent: 0,
            purchasesThisMonth: 0
          };
        }
        const clientObj = uniqueClientsMap[o.clientPhone];
        clientObj.ordersCount += 1;
        clientObj.totalSpent += o.total;

        // Check if purchase is in current month
        const orderDate = new Date(o.createdAt);
        const currentDate = new Date();
        if (orderDate.getFullYear() === currentDate.getFullYear() && orderDate.getMonth() === currentDate.getMonth()) {
          clientObj.purchasesThisMonth += 1;
        }
      });

      const clientHeaders = ["Nombre del Cliente", "Teléfono Móvil", "Dirección de Entrega", "Histórico de Compras (Pedidos)", "Gasto Acumulado Total ($)", "Monto Promedio de Compra ($)", "Compras Mensuales (Mes Actual)"];
      const clientRows = Object.entries(uniqueClientsMap).map(([phone, info]) => {
        const avg = info.ordersCount > 0 ? (info.totalSpent / info.ordersCount) : 0;
        return [
          info.name,
          phone,
          info.address,
          info.ordersCount,
          info.totalSpent,
          Math.round(avg),
          info.purchasesThisMonth
        ];
      });

      const clientSheetsData = [clientHeaders, ...clientRows];

      // 2. Process "Ranking de Ventas"
      const menuSalesMap: {
        [id: string]: {
          name: string;
          category: string;
          unitsSold: number;
          weightSold: number;
          revenue: number;
          isByWeight: boolean;
        }
      } = {};

      orders.forEach(o => {
        if (o.status === 'cancelled') return;
        o.items.forEach(it => {
          if (!menuSalesMap[it.menuItemId]) {
            const originalItem = menuItems.find(mi => mi.id === it.menuItemId);
            menuSalesMap[it.menuItemId] = {
              name: it.name,
              category: originalItem ? originalItem.category : 'Otros',
              unitsSold: 0,
              weightSold: 0,
              revenue: 0,
              isByWeight: it.isByWeight
            };
          }
          const salesObj = menuSalesMap[it.menuItemId];
          if (it.isByWeight) {
            salesObj.weightSold += it.weightGrams || 0;
            salesObj.revenue += ((it.weightGrams || 0) / 100) * it.price;
          } else {
            salesObj.unitsSold += it.quantity;
            salesObj.revenue += it.quantity * it.price;
          }
        });
      });

      const sortedSales = Object.values(menuSalesMap).sort((a, b) => {
        const qtyA = a.isByWeight ? a.weightSold / 100 : a.unitsSold;
        const qtyB = b.isByWeight ? b.weightSold / 100 : b.unitsSold;
        return qtyB - qtyA;
      });

      const rankingHeaders = ["Puesto Ranking", "Especialidad en Menú", "Categoría", "Volumen Vendido (Unidades o Peso)", "Ingresos Totales Generados ($)"];
      const rankingRows = sortedSales.map((item, idx) => {
        const quantityStr = item.isByWeight 
          ? `${(item.weightSold / 1000).toFixed(2)} kg` 
          : `${item.unitsSold} u`;
        return [
          idx + 1,
          item.name,
          item.category.replace('-', ' '),
          quantityStr,
          Math.round(item.revenue)
        ];
      });

      const rankingSheetsData = [rankingHeaders, ...rankingRows];

      // 3. Process "Facturación y Ganancias"
      const daysOfWeek = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

      const billByDay: { [day: string]: { count: number; total: number; cash: number; transfer: number; card: number } } = {};
      daysOfWeek.forEach(d => {
        billByDay[d] = { count: 0, total: 0, cash: 0, transfer: 0, card: 0 };
      });

      const billByWeek: { [week: string]: { count: number; total: number; cash: number; transfer: number; card: number } } = {};
      const billByMonth: { [month: string]: { count: number; total: number; cash: number; transfer: number; card: number } } = {};

      const getWeekNumber = (d: Date) => {
        const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
        date.setUTCDate(date.getUTCDate() + 4 - (date.getUTCDay() || 7));
        const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
        const weekNo = Math.ceil((((date.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
        return `${date.getUTCFullYear()}-W${weekNo.toString().padStart(2, '0')}`;
      };

      const getMonthString = (d: Date) => {
        const months = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
        return `${months[d.getMonth()]} ${d.getFullYear()}`;
      };

      orders.forEach(o => {
        if (o.status === 'cancelled') return;
        const d = new Date(o.createdAt);
        
        // Day of week
        const dayName = daysOfWeek[d.getDay()];
        billByDay[dayName].count += 1;
        billByDay[dayName].total += o.total;
        if (o.paymentMethod === 'cash') billByDay[dayName].cash += o.total;
        else if (o.paymentMethod === 'transfer') billByDay[dayName].transfer += o.total;
        else if (o.paymentMethod === 'card_pos') billByDay[dayName].card += o.total;

        // Week
        const weekLabel = `Semana ${getWeekNumber(d)}`;
        if (!billByWeek[weekLabel]) {
          billByWeek[weekLabel] = { count: 0, total: 0, cash: 0, transfer: 0, card: 0 };
        }
        billByWeek[weekLabel].count += 1;
        billByWeek[weekLabel].total += o.total;
        if (o.paymentMethod === 'cash') billByWeek[weekLabel].cash += o.total;
        else if (o.paymentMethod === 'transfer') billByWeek[weekLabel].transfer += o.total;
        else if (o.paymentMethod === 'card_pos') billByWeek[weekLabel].card += o.total;

        // Month
        const monthLabel = getMonthString(d);
        if (!billByMonth[monthLabel]) {
          billByMonth[monthLabel] = { count: 0, total: 0, cash: 0, transfer: 0, card: 0 };
        }
        billByMonth[monthLabel].count += 1;
        billByMonth[monthLabel].total += o.total;
        if (o.paymentMethod === 'cash') billByMonth[monthLabel].cash += o.total;
        else if (o.paymentMethod === 'transfer') billByMonth[monthLabel].transfer += o.total;
        else if (o.paymentMethod === 'card_pos') billByMonth[monthLabel].card += o.total;
      });

      const billingHeaders = ["Agrupación Temporal", "Período / Día", "Total Pedidos (u)", "Facturación Bruta ($)", "Monto en Transferencia ($)", "Monto en Efectivo ($)", "Monto en Tarjeta / POS ($)", "Ganancia Neta Estimada ($)"];
      const billingRows: any[] = [];

      daysOfWeek.forEach(day => {
        const data = billByDay[day];
        const estProfit = Math.round(data.total * 0.45);
        billingRows.push(["Día de la semana", day, data.count, data.total, data.transfer, data.cash, data.card, estProfit]);
      });

      Object.entries(billByWeek).forEach(([week, data]) => {
        const estProfit = Math.round(data.total * 0.45);
        billingRows.push(["Semanal", week, data.count, data.total, data.transfer, data.cash, data.card, estProfit]);
      });

      Object.entries(billByMonth).forEach(([month, data]) => {
        const estProfit = Math.round(data.total * 0.45);
        billingRows.push(["Mensual", month, data.count, data.total, data.transfer, data.cash, data.card, estProfit]);
      });

      const billingSheetsData = [billingHeaders, ...billingRows];

      // 4. Try making a verification batch update/write to the sheet tabs
      // Tab names: "Base de Clientes", "Ranking de Ventas", "Facturación y Ganancias"
      // Before updating values, let's make sure the sheets exist. 
      // We send a batchUpdate requests to add sheet tabs if they aren't there, or catch if they exist.
      setSyncStatus({ message: 'Verificando y formateando pestañas de Google Sheets...', type: 'idle' });
      try {
        await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}:batchUpdate`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            requests: [
              { addSheet: { properties: { title: "Base de Clientes" } } },
              { addSheet: { properties: { title: "Ranking de Ventas" } } },
              { addSheet: { properties: { title: "Facturación y Ganancias" } } }
            ]
          })
        });
      } catch (e) {
        // If sheet already exists, this might fail, which is fine!
        console.log("No se agregaron pestañas porque probablemente ya existen.");
      }

      // Write values page by page
      setSyncStatus({ message: 'Volcando Base de Clientes (Pestaña 1)...', type: 'idle' });
      const r1 = await writeSheetsRange(spreadsheetId, "'Base de Clientes'!A1:G1000", clientSheetsData, accessToken);
      if (!r1.ok) throw new Error("Error en pestaña Base de Clientes: " + await r1.text());

      setSyncStatus({ message: 'Volcando Ranking de Ventas Menú (Pestaña 2)...', type: 'idle' });
      const r2 = await writeSheetsRange(spreadsheetId, "'Ranking de Ventas'!A1:E1000", rankingSheetsData, accessToken);
      if (!r2.ok) throw new Error("Error en pestaña Ranking de Ventas: " + await r2.text());

      setSyncStatus({ message: 'Volcando Facturación por Períodos (Pestaña 3)...', type: 'idle' });
      const r3 = await writeSheetsRange(spreadsheetId, "'Facturación y Ganancias'!A1:H1000", billingSheetsData, accessToken);
      if (!r3.ok) throw new Error("Error en pestaña Facturación y Ganancias: " + await r3.text());

      const now = new Date().toLocaleString('es-AR', { hour12: false });
      setLastSyncDate(now);
      localStorage.setItem('atelier_sheets_last_sync', now);
      setSyncStatus({
        message: `¡Sincronización total exitosa! Base de Clientes, Ranking de Ventas y Facturación exportados.`,
        type: 'success'
      });
    } catch (err: any) {
      console.error(err);
      setSyncStatus({
        message: 'Fallo al volcar datos en planilla. Asegúrate de verificar permisos, o re-autenticar.',
        type: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const writeSheetsRange = async (sheetId: string, range: string, values: any[][], token: string) => {
    // Clear the range first to avoid leftover dirty cells
    await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${encodeURIComponent(range)}:clear`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    // Write fresh data
    return fetch(`https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        range,
        majorDimension: "ROWS",
        values
      })
    });
  };

  return (
    <div className="bg-[#1e1c1a] border border-[#faf6f0]/10 rounded-xl p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#faf6f0]/5 pb-3">
        <div className="flex items-center gap-2">
          <div className="bg-emerald-500/10 text-emerald-400 p-2 rounded-lg">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#faf6f0] flex items-center gap-1.5">
              Integración Google Sheets <span className="bg-red-500/10 text-red-500 text-[8px] font-bold px-1.5 py-0.5 rounded border border-red-500/20">LIVE</span>
            </h4>
            <p className="text-[10px] text-[#a39b94] font-sans">
              Base de clientes ampliada, rankings de ventas y ganancias sincronizados al instante.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowHelp(p => !p)}
            className="p-1.5 bg-neutral-800 hover:bg-neutral-700 rounded text-[#a39b94] hover:text-[#faf6f0] transition-all text-xs flex items-center gap-1 font-mono"
            title="Instrucciones setup"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            Guía
          </button>
          
          <button
            onClick={() => setShowConfig(p => !p)}
            className="p-1.5 bg-neutral-800 hover:bg-neutral-700 rounded text-[#a39b94] hover:text-[#faf6f0] transition-all text-xs flex items-center gap-1 font-mono"
            title="Configuración de Credenciales"
          >
            <Settings className="w-3.5 h-3.5" />
            Ajustar
          </button>
        </div>
      </div>

      {/* HELP / GUIDE PANEL */}
      {showHelp && (
        <div className="bg-[#141312] border border-[#faf6f0]/5 rounded-lg p-4 text-[11px] font-mono leading-relaxed text-[#a39b94] space-y-2">
          <div className="flex items-center gap-1.5 text-yellow-500 font-bold mb-1">
            <Sparkles className="w-4 h-4" /> REQUISITOS PARA SINCRONIZACIÓN EXITOSA:
          </div>
          <p>
            1. <strong>OAuth Consent</strong>: Puedes conectar directamente con el botón de Google Login. Si usas tu propio OAuth, ingresa tu Client ID en <strong>"Ajustar"</strong>.
          </p>
          <p>
            2. <strong>Crear Planilla</strong>: Haz clic en <strong>"Crear Nueva Planilla"</strong> para generar un archivo vacío pre-formateado con las 3 pestañas solicitadas.
          </p>
          <p>
            3. <strong>Sincronización Manual</strong>: Haz clic en el botón verde de <strong>"Sincronizar"</strong> para calcular y subir Base de Clientes, Ranking y Facturación en tiempo real.
          </p>
        </div>
      )}

      {/* DETAILED SETTINGS AND OAUTH CONFIGURATION FROM USER INPUTS */}
      {showConfig && (
        <div className="bg-[#141312] border border-[#faf6f0]/5 rounded-lg p-4 space-y-3 font-mono text-[11px]">
          <h5 className="text-yellow-500 font-bold uppercase tracking-wider text-[10px] flex items-center gap-1 pb-1 border-b border-[#faf6f0]/5">
            Configurar Google Cloud Credentials
          </h5>
          
          <div className="space-y-1">
            <label className="text-[10px] text-[#a39b94]">CLIENT ID DE ARRANQUE (OAUTH 2.0)</label>
            <input
              type="text"
              placeholder="Introduce tu Client ID de Google Cloud API"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className="w-full bg-[#262320] border border-[#faf6f0]/10 rounded p-1.5 text-[10px] text-white font-mono"
            />
            <span className="text-[9px] text-[#a39b94]/80 block">Default precargado para el entorno del simulador de Atelier.</span>
          </div>

          <div className="p-2 border border-[#faf6f0]/5 bg-[#141312]/50 rounded text-[10px] text-[#a39b94] leading-normal">
            <strong>¿Cómo obtengo mi Client ID?</strong><br />
            Ve a <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noreferrer" className="text-red-400 underline">Google Cloud Console</a>, crea un proyecto, habilita la API de Google Sheets, y crea credenciales tipo "ID de cliente de OAuth" (Aplicación web). Agrega la URL de este proyecto <code className="text-[#faf6f0]">{window.location.origin}</code> a los "Orígenes autorizados de JavaScript".
          </div>
        </div>
      )}

      {/* CONNECTION AND LINK MANAGER STATUS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Access Token Connect Section */}
        <div className="bg-[#262320] border border-[#faf6f0]/5 rounded-lg p-3 flex flex-col justify-between gap-3">
          <div className="space-y-1">
            <span className="text-[9px] font-mono text-[#a39b94] uppercase block">Estado Conexión Google</span>
            {accessToken ? (
              <div className="flex items-center gap-1.5 text-emerald-400 text-[11px] font-bold">
                <CheckCircle2 className="w-4 h-4 shrink-0" /> CONECTADO CON GOOGLE
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-yellow-500 text-[11px] font-bold animate-pulse">
                <AlertTriangle className="w-4 h-4 shrink-0" /> SIN AUTENTICAR
              </div>
            )}
          </div>

          {accessToken ? (
            <button
              onClick={handleDisconnect}
              className="bg-red-950/20 text-red-500 hover:bg-red-500 hover:text-white px-2.5 py-1.5 rounded text-[10px] font-bold font-mono transition-all flex items-center justify-center gap-1 tracking-wider uppercase"
            >
              <LogOut className="w-3 h-3" />
              Desvincular Cuenta
            </button>
          ) : (
            <button
              onClick={handleConnectOAuth}
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1.5 rounded text-[10px] font-bold font-mono shadow shadow-emerald-500/20 transition-all flex items-center justify-center gap-1 tracking-wider uppercase cursor-pointer"
            >
              <Link2 className="w-3.5 h-3.5" />
              Vincular Cuenta Google (Login)
            </button>
          )}
        </div>

        {/* Spreadsheet Link Input and Setup */}
        <div className="bg-[#262320] border border-[#faf6f0]/5 rounded-lg p-3 flex flex-col justify-between gap-3">
          <div className="space-y-1">
            <span className="text-[9px] font-mono text-[#a39b94] uppercase block">Planilla Vinculada (URL o ID)</span>
            <input
              type="text"
              placeholder="Pega URL o ID de la Google Sheet"
              value={spreadsheetId}
              onChange={handleUrlChange}
              className="w-full bg-[#1e1c1a] border border-[#faf6f0]/10 rounded p-1.5 text-[10px] text-white font-mono"
            />
          </div>

          {accessToken && !spreadsheetId && (
            <button
              onClick={handleCreateNewSpreadsheet}
              disabled={isLoading}
              className="bg-yellow-500/10 border border-yellow-500/30 text-yellow-500 hover:bg-yellow-500 hover:text-black px-2.5 py-1.5 rounded text-[10px] font-bold font-mono transition-all flex items-center justify-center gap-1 text-center"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Crear Nueva Planilla en un Click
            </button>
          )}

          {spreadsheetId && (
            <a
              href={`https://docs.google.com/spreadsheets/d/${spreadsheetId}`}
              target="_blank"
              rel="noreferrer"
              className="text-[#a39b94] hover:text-[#faf6f0] text-[9px] font-mono underline block truncate text-center"
            >
              Ver Planilla en Google Sheets ↗
            </a>
          )}
        </div>
      </div>

      {/* SYNCHRONIZER SUBMIT AREA */}
      <div className="pt-3 border-t border-[#faf6f0]/5 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="text-[10px] font-mono text-[#a39b94] flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${syncStatus.type === 'success' ? 'bg-emerald-400' : syncStatus.type === 'error' ? 'bg-red-500' : 'bg-neutral-500 animate-pulse'}`} />
            <span>{syncStatus.message}</span>
          </div>
          {lastSyncDate && (
            <div className="text-[9px] font-mono text-[#a39b94]/60">
              Última sincronización: <span>{lastSyncDate}</span>
            </div>
          )}
        </div>

        <button
          onClick={handleSyncData}
          disabled={isLoading || !accessToken || !spreadsheetId}
          className={`px-5 py-2.5 rounded-lg text-xs font-bold font-mono tracking-wider uppercase transition-all flex items-center gap-1.5 shadow ${
            isLoading || !accessToken || !spreadsheetId
              ? 'bg-neutral-800 text-neutral-500 border border-neutral-700/50 cursor-not-allowed'
              : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-500/20 active:scale-95'
          }`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          {isLoading ? 'Sincronizando...' : 'Sincronizar Planilla'}
        </button>
      </div>

      {/* STRUCTURE PREVIEW EXPLAINER FOR GOOGLE SHEETS TABS */}
      <div className="pt-2">
        <span className="text-[8px] font-mono tracking-widest text-[#a39b94] uppercase block mb-1.5">Estructura del Libro Sincronizado</span>
        <div className="grid grid-cols-3 gap-1 px-1">
          <div className="p-1 px-2 border border-[#faf6f0]/5 bg-[#141312]/40 rounded text-center">
            <span className="text-[9px] font-bold text-cyan-400 block font-mono">1. Base de Clientes</span>
            <span className="text-[7px] text-[#a39b94] font-mono">Loyalty metrics & monthly purchases</span>
          </div>
          <div className="p-1 px-2 border border-[#faf6f0]/5 bg-[#141312]/40 rounded text-center">
            <span className="text-[9px] font-bold text-yellow-500 block font-mono">2. Ranking de Ventas</span>
            <span className="text-[7px] text-[#a39b94] font-mono">Best sellers menus & drinks</span>
          </div>
          <div className="p-1 px-2 border border-[#faf6f0]/5 bg-[#141312]/40 rounded text-center">
            <span className="text-[9px] font-bold text-purple-400 block font-mono">3. Facturación</span>
            <span className="text-[7px] text-[#a39b94] font-mono">Revenue group by day, week, month</span>
          </div>
        </div>
      </div>
    </div>
  );
}
