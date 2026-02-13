import { useState } from 'react'
import { Plus, Search, ShoppingCart, Eye, Trash2, Filter } from 'lucide-react'
import { useSales, useCreateSale, useUpdateSaleStatus, useDeleteSale } from '@/hooks/useSales'
import { useCustomers } from '@/hooks/useCustomers'
import { useProducts } from '@/hooks/useProducts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { LoadingState } from '@/components/shared/LoadingState'
import { formatCurrency, formatDate } from '@/lib/formatters'
import { CANAIS_VENDA, STATUS_VENDA, FORMAS_PAGAMENTO } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

export default function Sales() {
    const [filterCanal, setFilterCanal] = useState<string>('')
    const [filterStatus, setFilterStatus] = useState<string>('')
    const { data: sales, isLoading } = useSales({
        canal: filterCanal ? filterCanal as any : undefined,
        status: filterStatus ? filterStatus as any : undefined,
    })
    const updateStatus = useUpdateSaleStatus()
    const deleteSale = useDeleteSale()

    const [isOpen, setIsOpen] = useState(false)

    // New sale form
    const createSale = useCreateSale()
    const { data: customers } = useCustomers()
    const { data: products } = useProducts()
    const [canal, setCanal] = useState<string>('loja_fisica')
    const [clienteId, setClienteId] = useState<string>('')
    const [formaPagamento, setFormaPagamento] = useState<string>('pix')
    const [items, setItems] = useState<{ produto_id: string; quantidade: number; preco: number }[]>([])

    function addItem() {
        setItems([...items, { produto_id: '', quantidade: 1, preco: 0 }])
    }

    function removeItem(idx: number) {
        setItems(items.filter((_, i) => i !== idx))
    }

    function updateItem(idx: number, field: string, value: any) {
        const updated = [...items]
            ; (updated[idx] as any)[field] = value
        if (field === 'produto_id') {
            const prod = products?.find(p => p.id === value)
            if (prod) updated[idx].preco = prod.preco
        }
        setItems(updated)
    }

    const subtotal = items.reduce((sum, i) => sum + i.preco * i.quantidade, 0)

    async function handleCreateSale(e: React.FormEvent) {
        e.preventDefault()
        if (items.length === 0) { toast.error('Adicione pelo menos um item'); return }

        try {
            await createSale.mutateAsync({
                canal: canal as any,
                status: 'pendente',
                cliente_id: clienteId || null,
                funcionario_id: null,
                subtotal,
                desconto: 0,
                taxa_entrega: 0,
                taxa_plataforma: 0,
                total: subtotal,
                forma_pagamento: formaPagamento as any,
                observacoes: null,
                data_venda: new Date().toISOString(),
                data_entrega: null,
            } as any)
            toast.success('Venda criada com sucesso!')
            setIsOpen(false)
            setItems([])
            setClienteId('')
        } catch (err) {
            toast.error('Erro ao criar venda')
        }
    }

    async function handleStatusChange(id: string, status: string) {
        try {
            await updateStatus.mutateAsync({ id, status: status as any })
            toast.success('Status atualizado!')
        } catch {
            toast.error('Erro ao atualizar status')
        }
    }

    async function handleCancel(id: string) {
        if (confirm('Cancelar esta venda?')) {
            await deleteSale.mutateAsync(id)
            toast.success('Venda cancelada')
        }
    }

    if (isLoading) return <LoadingState text="Carregando vendas..." />

    return (
        <div className="space-y-4 sm:space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Vendas</h1>
                    <p className="text-xs sm:text-sm text-muted-foreground">Gerenciamento de pedidos e vendas</p>
                </div>
                <Dialog open={isOpen} onOpenChange={setIsOpen}>
                    <DialogTrigger asChild>
                        <Button className="w-full sm:w-auto">
                            <Plus className="mr-2 h-4 w-4" /> Nova Venda
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>Nova Venda</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleCreateSale} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-2">
                                    <Label>Canal</Label>
                                    <select value={canal} onChange={e => setCanal(e.target.value)} className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm">
                                        {Object.entries(CANAIS_VENDA).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Pagamento</Label>
                                    <select value={formaPagamento} onChange={e => setFormaPagamento(e.target.value)} className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm">
                                        {Object.entries(FORMAS_PAGAMENTO).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Cliente (opcional)</Label>
                                <select value={clienteId} onChange={e => setClienteId(e.target.value)} className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm">
                                    <option value="">Sem cliente</option>
                                    {customers?.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label>Itens</Label>
                                    <Button type="button" variant="outline" size="sm" onClick={addItem}><Plus className="h-3 w-3 mr-1" /> Item</Button>
                                </div>
                                {items.map((item, idx) => (
                                    <div key={idx} className="flex gap-2 items-end">
                                        <div className="flex-1">
                                            <select value={item.produto_id} onChange={e => updateItem(idx, 'produto_id', e.target.value)} className="flex h-9 w-full rounded-md border border-input bg-background px-2 py-1 text-sm" required>
                                                <option value="">Produto...</option>
                                                {products?.map(p => <option key={p.id} value={p.id}>{p.nome} - {formatCurrency(p.preco)}</option>)}
                                            </select>
                                        </div>
                                        <Input type="number" min="1" value={item.quantidade} onChange={e => updateItem(idx, 'quantidade', Number(e.target.value))} className="w-16 h-9" />
                                        <Button type="button" variant="ghost" size="icon" className="h-9 w-9 text-destructive" onClick={() => removeItem(idx)}>
                                            <Trash2 className="h-3 w-3" />
                                        </Button>
                                    </div>
                                ))}
                            </div>

                            <div className="flex justify-between items-center pt-2 border-t">
                                <span className="text-sm font-medium">Total:</span>
                                <span className="text-lg font-bold">{formatCurrency(subtotal)}</span>
                            </div>
                            <Button type="submit" className="w-full">Registrar Venda</Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2">
                <select value={filterCanal} onChange={e => setFilterCanal(e.target.value)} className="h-9 rounded-md border border-input bg-background px-3 text-xs sm:text-sm">
                    <option value="">Todos canais</option>
                    {Object.entries(CANAIS_VENDA).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
                <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="h-9 rounded-md border border-input bg-background px-3 text-xs sm:text-sm">
                    <option value="">Todos status</option>
                    {Object.entries(STATUS_VENDA).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
            </div>

            {/* Sales List */}
            <div className="space-y-3">
                {sales?.map((sale: any) => (
                    <div key={sale.id} className="rounded-lg border bg-card p-3 sm:p-4 hover:bg-muted/30 transition-colors">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 justify-between">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                                    <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                                </div>
                                <div className="min-w-0">
                                    <p className="font-semibold text-sm sm:text-base truncate">Venda #{sale.numero_venda}</p>
                                    <p className="text-xs text-muted-foreground">{formatDate(sale.data_venda, "dd/MM/yyyy HH:mm")} • {sale.clientes?.nome || 'Sem cliente'}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                                <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] sm:text-xs font-medium text-white" style={{ backgroundColor: CANAIS_VENDA[sale.canal as keyof typeof CANAIS_VENDA]?.color }}>
                                    {CANAIS_VENDA[sale.canal as keyof typeof CANAIS_VENDA]?.label}
                                </span>
                                <select value={sale.status} onChange={e => handleStatusChange(sale.id, e.target.value)} className={cn("rounded-full px-2 py-0.5 text-[10px] sm:text-xs font-medium border-0", STATUS_VENDA[sale.status as keyof typeof STATUS_VENDA]?.color)}>
                                    {Object.entries(STATUS_VENDA).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                                </select>
                                <p className="font-bold text-sm sm:text-base">{formatCurrency(sale.total)}</p>
                                {sale.status !== 'cancelada' && (
                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleCancel(sale.id)}>
                                        <Trash2 className="h-3 w-3" />
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
                {!sales?.length && (
                    <div className="text-center py-12 text-muted-foreground">
                        <ShoppingCart className="h-12 w-12 mx-auto mb-3 opacity-30" />
                        <p>Nenhuma venda encontrada</p>
                    </div>
                )}
            </div>
        </div>
    )
}
