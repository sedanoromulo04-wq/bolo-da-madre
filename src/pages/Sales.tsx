import { useState } from 'react'
import { Plus, ShoppingCart, Trash2, Filter, X, DollarSign, Receipt, TrendingUp } from 'lucide-react'
import { useSales, useCreateSale, useUpdateSaleStatus, useDeleteSale } from '@/hooks/useSales'
import { useCustomers } from '@/hooks/useCustomers'
import { useProducts } from '@/hooks/useProducts'
import { formatCurrency, formatDate } from '@/lib/formatters'
import { CANAIS_VENDA, STATUS_VENDA, FORMAS_PAGAMENTO } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

const selectCls = 'h-10 w-full rounded-xl border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary'

export default function Sales() {
    const [filterCanal, setFilterCanal] = useState<string>('')
    const [filterStatus, setFilterStatus] = useState<string>('')
    const { data: sales = [], isLoading } = useSales({
        canal: filterCanal ? filterCanal as any : undefined,
        status: filterStatus ? filterStatus as any : undefined,
    })
    const updateStatus = useUpdateSaleStatus()
    const deleteSale = useDeleteSale()
    const createSale = useCreateSale()
    const { data: customers = [] } = useCustomers()
    const { data: products = [] } = useProducts()

    const [isOpen, setIsOpen] = useState(false)
    const [canal, setCanal] = useState('loja_fisica')
    const [clienteId, setClienteId] = useState('')
    const [formaPagamento, setFormaPagamento] = useState('pix')
    const [items, setItems] = useState<{ produto_id: string; quantidade: number; preco: number }[]>([])

    function addItem() { setItems([...items, { produto_id: '', quantidade: 1, preco: 0 }]) }
    function removeItem(idx: number) { setItems(items.filter((_, i) => i !== idx)) }
    function updateItem(idx: number, field: string, value: any) {
        const updated = [...items];
        (updated[idx] as any)[field] = value
        if (field === 'produto_id') {
            const prod = products?.find(p => p.id === value)
            if (prod) updated[idx].preco = prod.preco
        }
        setItems(updated)
    }

    const subtotal = items.reduce((sum, i) => sum + i.preco * i.quantidade, 0)

    // Calculate today's KPIs
    const today = new Date().toISOString().slice(0, 10)
    const todaySales = sales.filter(s => s.data_venda?.slice(0, 10) === today)
    const todayRevenue = todaySales.reduce((sum: number, s: any) => sum + (s.total || 0), 0)
    const todayOrders = todaySales.length
    const todayTicket = todayOrders > 0 ? todayRevenue / todayOrders : 0

    async function handleCreateSale(e: React.FormEvent) {
        e.preventDefault()
        if (items.length === 0) { toast.error('Adicione pelo menos um item'); return }
        try {
            await createSale.mutateAsync({
                canal: canal as any, status: 'pendente',
                cliente_id: clienteId || null, funcionario_id: null,
                subtotal, desconto: 0, taxa_entrega: 0, taxa_plataforma: 0, total: subtotal,
                forma_pagamento: formaPagamento as any, observacoes: null,
                data_venda: new Date().toISOString(), data_entrega: null,
                itens: items.filter(i => i.produto_id).map(i => ({
                    produto_id: i.produto_id,
                    quantidade: i.quantidade,
                    preco_unitario: i.preco,
                    custo_unitario: 0,
                    subtotal: i.preco * i.quantidade,
                })),
            } as any)
            toast.success('Venda criada!')
            setIsOpen(false); setItems([]); setClienteId('')
        } catch { toast.error('Erro ao criar venda') }
    }

    async function handleStatusChange(id: string, status: string) {
        try { await updateStatus.mutateAsync({ id, status: status as any }); toast.success('Status atualizado!') }
        catch { toast.error('Erro ao atualizar status') }
    }

    async function handleCancel(id: string) {
        if (confirm('Cancelar esta venda?')) {
            await deleteSale.mutateAsync(id); toast.success('Venda cancelada')
        }
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">Vendas</h1>
                    <p className="text-sm text-muted-foreground">Gerenciamento de pedidos e vendas diárias</p>
                </div>
                <button
                    onClick={() => setIsOpen(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all hover:shadow-md"
                >
                    <Plus size={16} /> Nova Venda
                </button>
            </div>

            {/* KPI Cards — Stitch style */}
            <div className="grid grid-cols-3 gap-4">
                <div className="rounded-2xl border bg-card p-5 shadow-sm">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-xs font-medium text-muted-foreground">Vendas Hoje</p>
                            <p className="mt-2 text-2xl font-bold text-foreground">{formatCurrency(todayRevenue)}</p>
                        </div>
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ background: '#FEF3C7' }}>
                            <DollarSign className="h-6 w-6" style={{ color: '#92400E' }} />
                        </div>
                    </div>
                </div>
                <div className="rounded-2xl border bg-card p-5 shadow-sm">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-xs font-medium text-muted-foreground">Pedidos Hoje</p>
                            <p className="mt-2 text-2xl font-bold text-foreground">{todayOrders}</p>
                        </div>
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ background: '#DBEAFE' }}>
                            <Receipt className="h-6 w-6" style={{ color: '#1D4ED8' }} />
                        </div>
                    </div>
                </div>
                <div className="rounded-2xl border bg-card p-5 shadow-sm">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-xs font-medium text-muted-foreground">Ticket Médio</p>
                            <p className="mt-2 text-2xl font-bold text-foreground">{formatCurrency(todayTicket)}</p>
                        </div>
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ background: '#DCFCE7' }}>
                            <TrendingUp className="h-6 w-6" style={{ color: '#15803D' }} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1.5 rounded-xl border bg-background px-3 py-1.5 text-sm text-muted-foreground">
                    <Filter size={13} />
                    <span className="text-xs font-medium">Filtrar:</span>
                </div>
                <select value={filterCanal} onChange={e => setFilterCanal(e.target.value)}
                    className="h-9 rounded-xl border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                    <option value="">Todos os canais</option>
                    {Object.entries(CANAIS_VENDA).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
                <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                    className="h-9 rounded-xl border bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                    <option value="">Todos status</option>
                    {Object.entries(STATUS_VENDA).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
                {(filterCanal || filterStatus) && (
                    <button onClick={() => { setFilterCanal(''); setFilterStatus('') }}
                        className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-muted-foreground hover:text-foreground hover:bg-muted">
                        <X size={12} /> Limpar
                    </button>
                )}
                <span className="ml-auto text-sm text-muted-foreground font-medium">{sales.length} vendas</span>
            </div>

            {/* Sales List — Stitch card style */}
            <div className="rounded-2xl border bg-card shadow-sm overflow-hidden">
                {isLoading ? (
                    <div className="flex h-40 items-center justify-center">
                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                    </div>
                ) : sales.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16">
                        <ShoppingCart className="h-12 w-12 text-muted-foreground/30" />
                        <p className="mt-3 text-sm font-medium text-muted-foreground">Nenhuma venda encontrada</p>
                        <button onClick={() => setIsOpen(true)}
                            className="mt-4 text-sm font-semibold text-primary hover:underline">
                            Registrar primeira venda →
                        </button>
                    </div>
                ) : (
                    <div className="divide-y">
                        {sales.map((sale: any) => {
                            const canalInfo = CANAIS_VENDA[sale.canal as keyof typeof CANAIS_VENDA]
                            const statusInfo = STATUS_VENDA[sale.status as keyof typeof STATUS_VENDA]
                            return (
                                <div key={sale.id} className="flex items-center gap-4 px-5 py-4 hover:bg-muted/50 transition-colors">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-sm font-bold text-rose-800 dark:bg-rose-900/30 dark:text-rose-300">
                                        {(sale.clientes?.nome || 'C')[0].toUpperCase()}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-foreground truncate">
                                            {sale.clientes?.nome || 'Cliente Final'}
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            #{sale.numero_venda} · {formatDate(sale.data_venda, 'dd/MM HH:mm')}
                                            {canalInfo && <> · {canalInfo.label}</>}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3 shrink-0">
                                        {statusInfo && (
                                            <select value={sale.status} onChange={e => handleStatusChange(sale.id, e.target.value)}
                                                className={cn('rounded-full border-0 px-2.5 py-0.5 text-xs font-medium cursor-pointer', statusInfo?.color)}>
                                                {Object.entries(STATUS_VENDA).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                                            </select>
                                        )}
                                        <span className="text-sm font-bold text-foreground whitespace-nowrap">{formatCurrency(sale.total)}</span>
                                        {sale.status !== 'cancelada' && (
                                            <button onClick={() => handleCancel(sale.id)}
                                                className="flex h-7 w-7 items-center justify-center rounded-lg text-destructive hover:bg-destructive/10 transition-colors">
                                                <Trash2 size={13} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>
            <p className="text-center text-sm text-muted-foreground">
                Mostrando {sales.length} vendas
            </p>

            {/* Modal Nova Venda */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border bg-card shadow-xl">
                        <div className="flex items-center justify-between border-b px-6 py-4">
                            <div>
                                <h2 className="text-lg font-semibold text-foreground">Nova Venda</h2>
                                <p className="text-xs text-muted-foreground">Registrar novo pedido</p>
                            </div>
                            <button onClick={() => { setIsOpen(false); setItems([]) }}
                                className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted transition-colors">
                                <X size={16} />
                            </button>
                        </div>
                        <form onSubmit={handleCreateSale} className="p-6 space-y-5">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Canal de Venda</label>
                                    <select value={canal} onChange={e => setCanal(e.target.value)} className={selectCls}>
                                        {Object.entries(CANAIS_VENDA).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pagamento</label>
                                    <select value={formaPagamento} onChange={e => setFormaPagamento(e.target.value)} className={selectCls}>
                                        {Object.entries(FORMAS_PAGAMENTO).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Cliente (opcional)</label>
                                <select value={clienteId} onChange={e => setClienteId(e.target.value)} className={selectCls}>
                                    <option value="">Cliente Final / Balcão</option>
                                    {customers?.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Itens do Pedido</label>
                                    <button type="button" onClick={addItem}
                                        className="flex items-center gap-1 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary/20 transition-colors">
                                        <Plus size={12} /> Adicionar Item
                                    </button>
                                </div>
                                {items.length === 0 && (
                                    <p className="py-4 text-center text-xs text-muted-foreground">Clique em "Adicionar Item" para começar</p>
                                )}
                                {items.map((item, idx) => (
                                    <div key={idx} className="flex gap-2 items-end rounded-xl border bg-muted/30 p-3">
                                        <div className="flex-1 space-y-1">
                                            <label className="text-xs text-muted-foreground">Produto</label>
                                            <select value={item.produto_id} onChange={e => updateItem(idx, 'produto_id', e.target.value)}
                                                className={selectCls} required>
                                                <option value="">Selecione...</option>
                                                {products?.map(p => <option key={p.id} value={p.id}>{p.nome} — {formatCurrency(p.preco)}</option>)}
                                            </select>
                                        </div>
                                        <div className="w-20 space-y-1">
                                            <label className="text-xs text-muted-foreground">Qtd</label>
                                            <input type="number" min="1" value={item.quantidade}
                                                onChange={e => updateItem(idx, 'quantidade', Number(e.target.value))}
                                                className={selectCls + ' px-2 text-center'} />
                                        </div>
                                        <button type="button" onClick={() => removeItem(idx)}
                                            className="mb-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-destructive hover:bg-destructive/10 transition-colors">
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <div className="flex items-center justify-between rounded-xl border bg-muted/50 px-4 py-3">
                                <span className="text-sm font-semibold text-muted-foreground">Total do Pedido</span>
                                <span className="text-xl font-bold text-foreground">{formatCurrency(subtotal)}</span>
                            </div>

                            <button type="submit" disabled={createSale.isPending}
                                className="w-full rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-all">
                                {createSale.isPending ? 'Registrando...' : 'Confirmar Venda'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
