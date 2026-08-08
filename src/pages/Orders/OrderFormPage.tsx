import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ordersApi } from '@/services/api/orders.api';
import { productsApi } from '@/services/api/products.api';
import { servicesApi } from '@/services/api/services.api';
import { personsApi } from '@/services/api/persons.api';
import { authApi } from '@/services/api/auth.api';
import { PageHeader, LoadingSpinner } from '@/components/shared';
import { Button, SearchableSelect } from '@/components/ui';
import { useDebounce } from '@/hooks/useDebounce';
import type { ServiceOrderDetail, OrderStatus } from '@/types/order';
import type { Product } from '@/types/product';
import type { Service } from '@/types/service';
import type { Person } from '@/types/person';
import type { User } from '@/types/auth';

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'open',        label: 'Aberta' },
  { value: 'in_progress', label: 'Em andamento' },
  { value: 'completed',   label: 'Concluída' },
  { value: 'cancelled',   label: 'Cancelada' },
];

// ─── PDF print ────────────────────────────────────────────────────────────────

function printOrderSummary(order: {
  id: string;
  client_name?: string;
  employee_username?: string;
  status: string;
  notes?: string;
  entry_date?: string;
  exit_date?: string;
  is_paid?: boolean;
  pay_date?: string;
  products: { name: string; quantity: number; unit_price: number }[];
  services: { name: string; price_applied: number; notes?: string }[];
}) {
  const fmt = (n: number) => currency.format(n);
  const fmtDate = (iso?: string) =>
    iso ? new Date(iso).toLocaleDateString('pt-BR') : '—';

  const productsTotal = order.products.reduce((s, p) => s + p.quantity * p.unit_price, 0);
  const servicesTotal = order.services.reduce((s, sv) => s + sv.price_applied, 0);
  const grandTotal    = productsTotal + servicesTotal;

  const productRows = order.products.map((p) => `
    <tr>
      <td>${p.name}</td>
      <td style="text-align:center">${p.quantity}</td>
      <td style="text-align:right">${fmt(p.unit_price)}</td>
      <td style="text-align:right">${fmt(p.quantity * p.unit_price)}</td>
    </tr>`).join('');

  const serviceRows = order.services.map((s) => `
    <tr>
      <td>${s.name}${s.notes ? `<br><small style="color:#666">${s.notes}</small>` : ''}</td>
      <td style="text-align:center">—</td>
      <td style="text-align:right">—</td>
      <td style="text-align:right">${fmt(s.price_applied)}</td>
    </tr>`).join('');

  const html = `<!DOCTYPE html><html lang="pt-BR"><head>
<meta charset="UTF-8">
<title>OS ${order.id.slice(0, 8).toUpperCase()}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Arial, sans-serif; font-size: 12px; color: #111; padding: 32px; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; border-bottom: 3px solid #ea580c; padding-bottom: 16px; }
  .brand { font-size: 28px; font-weight: 900; letter-spacing: 0.25em; color: #111; }
  .brand-sub { font-size: 10px; letter-spacing: 0.3em; color: #666; text-transform: uppercase; margin-top: 4px; }
  .os-id { font-size: 18px; font-weight: 700; color: #ea580c; }
  .os-date { font-size: 11px; color: #666; margin-top: 4px; }
  .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; background: #f9f9f9; padding: 16px; border-radius: 8px; }
  .info-item label { font-size: 9px; text-transform: uppercase; letter-spacing: 0.15em; color: #888; display: block; margin-bottom: 2px; }
  .info-item span { font-weight: 600; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
  thead tr { background: #111; color: #fff; }
  thead th { padding: 8px 10px; text-align: left; font-size: 10px; letter-spacing: 0.1em; text-transform: uppercase; }
  tbody tr:nth-child(even) { background: #f5f5f5; }
  tbody td { padding: 7px 10px; border-bottom: 1px solid #eee; }
  .section-title { font-size: 10px; text-transform: uppercase; letter-spacing: 0.15em; color: #888; font-weight: 700; margin-bottom: 6px; margin-top: 20px; }
  .total-box { background: #111; color: #fff; border-radius: 8px; padding: 16px 20px; display: flex; justify-content: space-between; align-items: center; margin-top: 24px; }
  .total-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.2em; color: #aaa; }
  .total-value { font-size: 24px; font-weight: 900; color: #ea580c; }
  .notes { background: #fffbf5; border-left: 3px solid #ea580c; padding: 10px 14px; font-size: 11px; color: #555; margin-top: 16px; border-radius: 0 6px 6px 0; }
  .footer { margin-top: 40px; text-align: center; font-size: 10px; color: #bbb; }
</style>
</head><body>
  <div class="header">
    <div>
      <div class="brand">NATTHAN</div>
      <div class="brand-sub">Gestão Automotiva</div>
    </div>
    <div style="text-align:right">
      <div class="os-id">OS ${order.id.slice(0, 8).toUpperCase()}</div>
      <div class="os-date">Entrada: ${fmtDate(order.entry_date)}${order.exit_date ? ` &nbsp;·&nbsp; Saída: ${fmtDate(order.exit_date)}` : ''}</div>
    </div>
  </div>

  <div class="info-grid">
    <div class="info-item"><label>Cliente</label><span>${order.client_name || '—'}</span></div>
    <div class="info-item"><label>Responsável</label><span>${order.employee_username || '—'}</span></div>
    <div class="info-item"><label>Status</label><span>${order.status}</span></div>
    <div class="info-item"><label>Pagamento</label><span style="color:${order.is_paid ? '#16a34a' : '#dc2626'}">${order.is_paid ? `Recebido${order.pay_date ? ` em ${fmtDate(order.pay_date)}` : ''}` : 'Pendente'}</span></div>
  </div>

  ${(order.products.length > 0 || order.services.length > 0) ? `
  <p class="section-title">Itens</p>
  <table>
    <thead>
      <tr>
        <th>Descrição</th>
        <th style="text-align:center">Qtd</th>
        <th style="text-align:right">Preço unit.</th>
        <th style="text-align:right">Total</th>
      </tr>
    </thead>
    <tbody>
      ${productRows}
      ${serviceRows}
    </tbody>
  </table>` : ''}

  ${order.notes ? `<div class="notes"><strong>Observações:</strong> ${order.notes}</div>` : ''}

  <div class="total-box">
    <span class="total-label">Total</span>
    <span class="total-value">${fmt(grandTotal)}</span>
  </div>

  <div class="footer">Documento gerado em ${new Date().toLocaleString('pt-BR')} · NATTHAN Gestão Automotiva</div>
</body></html>`;

  const win = window.open('', '_blank', 'width=800,height=600');
  if (!win) return;
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => { win.print(); }, 400);
}

// ─── Search helpers for SearchableSelect ─────────────────────────────────────

const searchPersons = (query: string) =>
  personsApi.list({ name: query, page: 1, limit: 10 }).then((r) => r.data);

const searchEmployees = (query: string) =>
  authApi.listUsers({ name: query, role: 'employee', active: 'true', page: 1, limit: 10 }).then((r) => r.data);

// ─── Product picker ───────────────────────────────────────────────────────────

interface DraftProduct { product: Product; quantity: number; unit_price: number }

function ProductPicker({ onAdd }: { onAdd: (d: DraftProduct) => void }) {
  const [query,    setQuery]    = useState('');
  const [results,  setResults]  = useState<Product[]>([]);
  const [selected, setSelected] = useState<Product | null>(null);
  const [qty,      setQty]      = useState(1);
  const [price,    setPrice]    = useState(0);
  const [open,     setOpen]     = useState(false);
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    productsApi.list({ name: debouncedQuery, page: 1, limit: 10 }, controller.signal)
      .then((r) => setResults(r.data))
      .catch(() => {});
    return () => controller.abort();
  }, [debouncedQuery, open]);

  const handleAdd = () => {
    if (!selected || qty < 1 || price <= 0) return;
    onAdd({ product: selected, quantity: qty, unit_price: price });
    setSelected(null); setQuery(''); setQty(1); setPrice(0); setResults([]);
  };

  return (
    <div className="flex flex-col gap-3 p-4 bg-trail-50 rounded-lg border border-trail-200">
      <p className="text-xs font-bold font-display text-trail-500 uppercase tracking-wider">Adicionar produto</p>
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          {selected ? (
            <div className="flex items-center gap-2 px-3 py-2 border-2 border-copper-300 rounded-md bg-copper-50">
              <span className="flex-1 text-sm font-semibold text-trail-900 truncate">{selected.name}</span>
              <button type="button" onClick={() => { setSelected(null); setQuery(''); }}
                className="text-trail-400 hover:text-trail-700 flex-shrink-0">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ) : (
            <>
              <input type="text" value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setOpen(true)}
                onBlur={() => setTimeout(() => setOpen(false), 150)}
                placeholder="Clique para ver produtos..."
                className="w-full px-3 py-2 text-sm border-2 border-trail-300 rounded-md focus:outline-none focus:border-copper-500 bg-white"
              />
              {open && results.length > 0 && (
                <div className="absolute top-full left-0 right-0 z-20 mt-1 bg-white border border-trail-200 rounded-md shadow-lg overflow-hidden max-h-48 overflow-y-auto">
                  {results.map((p) => (
                    <button key={p.id} type="button"
                      onMouseDown={() => { setSelected(p); setPrice(p.sale_price); setQuery(''); setOpen(false); }}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-copper-50 transition-colors">
                      <span className="font-medium">{p.name}</span>
                      <span className="ml-2 text-xs text-trail-400">{currency.format(p.sale_price)}</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
        <input type="number" min="1" value={qty} onChange={(e) => setQty(Number(e.target.value))}
          placeholder="Qtd"
          className="w-20 px-3 py-2 text-sm border-2 border-trail-300 rounded-md focus:outline-none focus:border-copper-500 bg-white" />
        <input type="number" min="0" step="0.01" value={price || ''}
          onChange={(e) => setPrice(Number(e.target.value))} placeholder="Preço unit."
          className="w-32 px-3 py-2 text-sm border-2 border-trail-300 rounded-md focus:outline-none focus:border-copper-500 bg-white" />
        <Button type="button" size="sm" onClick={handleAdd} disabled={!selected || qty < 1 || price <= 0}>
          Adicionar
        </Button>
      </div>
    </div>
  );
}

// ─── Service picker ───────────────────────────────────────────────────────────

interface DraftService { service: Service; price_applied: number; notes: string }

function ServicePicker({ onAdd }: { onAdd: (d: DraftService) => void }) {
  const [query,    setQuery]    = useState('');
  const [results,  setResults]  = useState<Service[]>([]);
  const [selected, setSelected] = useState<Service | null>(null);
  const [price,    setPrice]    = useState(0);
  const [notes,    setNotes]    = useState('');
  const [open,     setOpen]     = useState(false);
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    servicesApi.list({ name: debouncedQuery, page: 1, limit: 10 }, controller.signal)
      .then((r) => setResults(r.data))
      .catch(() => {});
    return () => controller.abort();
  }, [debouncedQuery, open]);

  const handleAdd = () => {
    if (!selected || price <= 0) return;
    onAdd({ service: selected, price_applied: price, notes });
    setSelected(null); setQuery(''); setPrice(0); setNotes(''); setResults([]);
  };

  return (
    <div className="flex flex-col gap-3 p-4 bg-trail-50 rounded-lg border border-trail-200">
      <p className="text-xs font-bold font-display text-trail-500 uppercase tracking-wider">Adicionar serviço</p>
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          {selected ? (
            <div className="flex items-center gap-2 px-3 py-2 border-2 border-copper-300 rounded-md bg-copper-50">
              <span className="flex-1 text-sm font-semibold text-trail-900 truncate">{selected.name}</span>
              <button type="button" onClick={() => { setSelected(null); setQuery(''); }}
                className="text-trail-400 hover:text-trail-700 flex-shrink-0">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ) : (
            <>
              <input type="text" value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setOpen(true)}
                onBlur={() => setTimeout(() => setOpen(false), 150)}
                placeholder="Clique para ver serviços..."
                className="w-full px-3 py-2 text-sm border-2 border-trail-300 rounded-md focus:outline-none focus:border-copper-500 bg-white"
              />
              {open && results.length > 0 && (
                <div className="absolute top-full left-0 right-0 z-20 mt-1 bg-white border border-trail-200 rounded-md shadow-lg overflow-hidden max-h-48 overflow-y-auto">
                  {results.map((s) => (
                    <button key={s.id} type="button"
                      onMouseDown={() => { setSelected(s); setPrice(s.price); setQuery(''); setOpen(false); }}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-copper-50 transition-colors">
                      <span className="font-medium">{s.name}</span>
                      <span className="ml-2 text-xs text-trail-400">{currency.format(s.price)}</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
        <input type="number" min="0" step="0.01" value={price || ''}
          onChange={(e) => setPrice(Number(e.target.value))} placeholder="Valor aplicado"
          className="w-36 px-3 py-2 text-sm border-2 border-trail-300 rounded-md focus:outline-none focus:border-copper-500 bg-white" />
        <Button type="button" size="sm" onClick={handleAdd} disabled={!selected || price <= 0}>
          Adicionar
        </Button>
      </div>
      {selected && (
        <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)}
          placeholder="Observação sobre este serviço (opcional)"
          className="w-full px-3 py-2 text-sm border-2 border-trail-300 rounded-md focus:outline-none focus:border-copper-500 bg-white" />
      )}
    </div>
  );
}

// ─── Total bar ────────────────────────────────────────────────────────────────

function TotalBar({
  productsTotal, servicesTotal, onPrint,
}: { productsTotal: number; servicesTotal: number; onPrint?: () => void }) {
  const grandTotal = productsTotal + servicesTotal;
  return (
    <div className="bg-carbon-950 text-white rounded-xl px-6 py-4 flex items-center justify-between mb-5">
      <div className="flex flex-col gap-0.5">
        <p className="font-display text-xs font-bold uppercase tracking-widest text-carbon-400">
          Resumo
        </p>
        <p className="text-xs text-carbon-400">
          Produtos: <span className="text-white font-semibold">{currency.format(productsTotal)}</span>
          &nbsp;·&nbsp;
          Serviços: <span className="text-white font-semibold">{currency.format(servicesTotal)}</span>
        </p>
      </div>
      <div className="flex items-center gap-4">
        <p className="font-display text-2xl font-bold text-copper-400">{currency.format(grandTotal)}</p>
        {onPrint && (
          <button
            type="button"
            onClick={onPrint}
            title="Gerar PDF"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-carbon-800 hover:bg-carbon-700 text-carbon-300 hover:text-white transition-colors text-xs font-semibold"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Imprimir / PDF
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function OrderFormPage() {
  const navigate  = useNavigate();
  const { id }    = useParams<{ id: string }>();
  const isEditing = !!id;

  const [loading,       setLoading]       = useState(isEditing);
  const [serverError,   setServerError]   = useState<string | null>(null);
  const [saving,        setSaving]        = useState(false);
  const [existingOrder, setExistingOrder] = useState<ServiceOrderDetail | null>(null);

  const [client,     setClient]     = useState<Person | null>(null);
  const [employee,   setEmployee]   = useState<User | null>(null);
  const [status,     setStatus]     = useState<OrderStatus>('open');
  const [notes,      setNotes]      = useState('');
  const [entryDate,  setEntryDate]  = useState('');
  const [exitDate,   setExitDate]   = useState('');
  const [isPaid,     setIsPaid]     = useState(false);
  const [payDate,    setPayDate]    = useState('');

  const [products, setProducts] = useState<DraftProduct[]>([]);
  const [services, setServices] = useState<DraftService[]>([]);

  useEffect(() => {
    if (!isEditing) return;
    ordersApi.getById(id)
      .then((order) => {
        setExistingOrder(order);
        setStatus(order.status);
        setNotes(order.notes ?? '');
        setEntryDate(order.entry_date ? order.entry_date.slice(0, 10) : '');
        setExitDate(order.exit_date ? order.exit_date.slice(0, 10) : '');
        setIsPaid(order.is_paid ?? false);
        setPayDate(order.pay_date ? order.pay_date.slice(0, 10) : '');
      })
      .catch(() => setServerError('Não foi possível carregar a ordem.'))
      .finally(() => setLoading(false));
  }, [id, isEditing]);

  const productsTotal = products.reduce((s, d) => s + d.quantity * d.unit_price, 0);
  const servicesTotal = services.reduce((s, d) => s + d.price_applied, 0);

  const existingProductsTotal = existingOrder?.products.reduce((s, p) => s + p.quantity * p.unit_price, 0) ?? 0;
  const existingServicesTotal = existingOrder?.services.reduce((s, sv) => s + sv.price_applied, 0) ?? 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEditing && !client) { setServerError('Selecione um cliente.'); return; }
    setSaving(true);
    setServerError(null);
    try {
      if (isEditing) {
        await ordersApi.update(id, {
          status,
          notes:     notes || undefined,
          exit_date: exitDate || undefined,
          is_paid:   isPaid,
          pay_date:  payDate || undefined,
        });
      } else {
        await ordersApi.create({
          client_id:   client!.id,
          employee_id: employee?.id,
          status,
          entry_date:  entryDate || undefined,
          notes:       notes || undefined,
          is_paid:     isPaid,
          pay_date:    payDate || undefined,
          products: products.map((d) => ({ product_id: d.product.id, quantity: d.quantity, unit_price: d.unit_price })),
          services: services.map((d) => ({ service_id: d.service.id, price_applied: d.price_applied, notes: d.notes || undefined })),
        });
      }
      navigate('/orders');
    } catch (err: any) {
      setServerError(err?.response?.data?.message ?? 'Erro ao salvar ordem de serviço.');
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = () => {
    if (!existingOrder) return;
    printOrderSummary({
      ...existingOrder,
      products: existingOrder.products,
      services: existingOrder.services,
    });
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <PageHeader
        title={isEditing ? 'Editar Ordem de Serviço' : 'Nova Ordem de Serviço'}
        subtitle={isEditing
          ? `OS ${existingOrder?.id.slice(0, 8).toUpperCase() ?? '...'}`
          : 'Preencha os dados e adicione produtos/serviços'}
      />

      <form onSubmit={handleSubmit} noValidate>
        {serverError && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3 mb-6 font-medium">
            {serverError}
          </div>
        )}

        {/* Main info */}
        <div className="bg-white rounded-xl shadow-sm border border-trail-200 overflow-hidden mb-5" style={{ borderLeft: '3px solid #ea580c' }}>
          <div className="p-6 space-y-5">
            <p className="text-xs font-bold font-display text-trail-500 uppercase tracking-widest">
              Informações da OS
            </p>

            {!isEditing && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <SearchableSelect<Person>
                  label="Cliente" required
                  value={client}
                  onSelect={setClient}
                  onSearch={searchPersons}
                  getLabel={(p) => p.full_name}
                  getSublabel={(p) => p.documents?.[0] ? `${p.documents[0].type.toUpperCase()} ${p.documents[0].value}` : undefined}
                  placeholder="Buscar cliente pelo nome..."
                />
                <SearchableSelect<User>
                  label="Funcionário responsável"
                  value={employee}
                  onSelect={setEmployee}
                  onSearch={searchEmployees}
                  getLabel={(u) => u.username}
                  getSublabel={(u) => u.email}
                  placeholder="Buscar funcionário pelo nome..."
                />
              </div>
            )}

            {isEditing && existingOrder && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="col-span-2 sm:col-span-2">
                  <label className="text-[11px] font-bold font-display text-trail-500 uppercase tracking-[0.1em]">Cliente</label>
                  <p className="mt-1 text-sm font-semibold text-trail-900">{existingOrder.client_name || '—'}</p>
                </div>
                <div>
                  <label className="text-[11px] font-bold font-display text-trail-500 uppercase tracking-[0.1em]">Funcionário</label>
                  <p className="mt-1 text-sm text-trail-600">{existingOrder.employee_username || '—'}</p>
                </div>
                <div>
                  <label className="text-[11px] font-bold font-display text-trail-500 uppercase tracking-[0.1em]">Entrada</label>
                  <p className="mt-1 text-sm text-trail-600">
                    {existingOrder.entry_date ? new Date(existingOrder.entry_date).toLocaleDateString('pt-BR') : '—'}
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold font-display text-trail-500 uppercase tracking-[0.1em]">Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)}
                  className="px-3 py-2 text-sm border-2 border-trail-300 rounded-md focus:outline-none focus:border-copper-500 bg-white transition-colors">
                  {STATUS_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold font-display text-trail-500 uppercase tracking-[0.1em]">
                  Data de entrada
                </label>
                <input type="date" value={entryDate} onChange={(e) => setEntryDate(e.target.value)}
                  className="px-3 py-2 text-sm border-2 border-trail-300 rounded-md focus:outline-none focus:border-copper-500 bg-white transition-colors" />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold font-display text-trail-500 uppercase tracking-[0.1em]">
                  Data de saída
                </label>
                <input type="date" value={exitDate} onChange={(e) => setExitDate(e.target.value)}
                  className="px-3 py-2 text-sm border-2 border-trail-300 rounded-md focus:outline-none focus:border-copper-500 bg-white transition-colors" />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-bold font-display text-trail-500 uppercase tracking-[0.1em]">
                  Vencimento
                </label>
                <input type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)}
                  className="px-3 py-2 text-sm border-2 border-trail-300 rounded-md focus:outline-none focus:border-copper-500 bg-white transition-colors" />
              </div>
            </div>

            {/* Payment received toggle */}
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                role="switch"
                aria-checked={isPaid}
                onClick={() => setIsPaid((v) => !v)}
                className={[
                  'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200',
                  isPaid ? 'bg-green-500' : 'bg-trail-300',
                ].join(' ')}
              >
                <span className={[
                  'pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow ring-0 transition-transform duration-200',
                  isPaid ? 'translate-x-5' : 'translate-x-0',
                ].join(' ')} />
              </button>
              <div>
                <p className="text-sm font-semibold text-trail-900">
                  {isPaid ? 'Pagamento recebido' : 'Pagamento pendente'}
                </p>
                <p className="text-xs text-trail-400">Marque quando o pagamento for confirmado</p>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-bold font-display text-trail-500 uppercase tracking-[0.1em]">Observações</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}
                placeholder="Descrição do problema, detalhes do veículo, etc."
                className="w-full px-3 py-2 text-sm border-2 border-trail-300 rounded-md focus:outline-none focus:border-copper-500 bg-white resize-none transition-colors" />
            </div>
          </div>
        </div>

        {/* New order: product/service pickers */}
        {!isEditing && (
          <>
            <div className="bg-white rounded-xl shadow-sm border border-trail-200 overflow-hidden mb-5">
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold font-display text-trail-500 uppercase tracking-widest">Produtos</p>
                  <span className="text-sm font-bold text-copper-600">{currency.format(productsTotal)}</span>
                </div>
                <ProductPicker onAdd={(d) => setProducts((prev) => [...prev, d])} />
                {products.length > 0 && (
                  <div className="divide-y divide-trail-100">
                    {products.map((d, i) => (
                      <div key={i} className="flex items-center gap-3 py-2.5">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-trail-900 truncate">{d.product.name}</p>
                          <p className="text-xs text-trail-400">{d.quantity}x {currency.format(d.unit_price)}</p>
                        </div>
                        <p className="text-sm font-bold text-trail-700">{currency.format(d.quantity * d.unit_price)}</p>
                        <button type="button" onClick={() => setProducts((prev) => prev.filter((_, j) => j !== i))}
                          className="text-red-400 hover:text-red-600 transition-colors" aria-label="Remover">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-trail-200 overflow-hidden mb-5">
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold font-display text-trail-500 uppercase tracking-widest">Serviços</p>
                  <span className="text-sm font-bold text-copper-600">{currency.format(servicesTotal)}</span>
                </div>
                <ServicePicker onAdd={(d) => setServices((prev) => [...prev, d])} />
                {services.length > 0 && (
                  <div className="divide-y divide-trail-100">
                    {services.map((d, i) => (
                      <div key={i} className="flex items-center gap-3 py-2.5">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-trail-900 truncate">{d.service.name}</p>
                          {d.notes && <p className="text-xs text-trail-400">{d.notes}</p>}
                        </div>
                        <p className="text-sm font-bold text-trail-700">{currency.format(d.price_applied)}</p>
                        <button type="button" onClick={() => setServices((prev) => prev.filter((_, j) => j !== i))}
                          className="text-red-400 hover:text-red-600 transition-colors" aria-label="Remover">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {(products.length > 0 || services.length > 0) && (
              <TotalBar productsTotal={productsTotal} servicesTotal={servicesTotal} />
            )}
          </>
        )}

        {/* Edit mode: existing items (read-only) + total + print */}
        {isEditing && existingOrder && (
          <>
            {existingOrder.products.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-trail-200 overflow-hidden mb-5">
                <div className="p-6">
                  <p className="text-xs font-bold font-display text-trail-500 uppercase tracking-widest mb-4">Produtos</p>
                  <div className="divide-y divide-trail-100">
                    {existingOrder.products.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 py-2.5">
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-trail-900">{item.name}</p>
                          <p className="text-xs text-trail-400">{item.quantity}x {currency.format(item.unit_price)}</p>
                        </div>
                        <p className="text-sm font-bold text-trail-700">{currency.format(item.quantity * item.unit_price)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            {existingOrder.services.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-trail-200 overflow-hidden mb-5">
                <div className="p-6">
                  <p className="text-xs font-bold font-display text-trail-500 uppercase tracking-widest mb-4">Serviços</p>
                  <div className="divide-y divide-trail-100">
                    {existingOrder.services.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 py-2.5">
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-trail-900">{item.name}</p>
                          {item.notes && <p className="text-xs text-trail-400">{item.notes}</p>}
                        </div>
                        <p className="text-sm font-bold text-trail-700">{currency.format(item.price_applied)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {(existingOrder.products.length > 0 || existingOrder.services.length > 0) && (
              <TotalBar
                productsTotal={existingProductsTotal}
                servicesTotal={existingServicesTotal}
                onPrint={handlePrint}
              />
            )}
          </>
        )}

        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={() => navigate('/orders')}>Cancelar</Button>
          <Button type="submit" loading={saving}>
            {isEditing ? 'Salvar alterações' : 'Criar ordem'}
          </Button>
        </div>
      </form>
    </div>
  );
}
