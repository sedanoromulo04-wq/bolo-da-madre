import { useState } from 'react'
import { Plus, ArrowDown, ArrowUp, RefreshCw, History, X, Package } from 'lucide-react'
import { useStockMovements, useCreateStockMovement, TIPO_MOVIMENTACAO } from '@/hooks/useStock'
import { useIngredients } from '@/hooks/useIngredients'
import { useAuth } from '@/hooks/useAuth'
import { formatCurrency, formatDate } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

const inputCls = 'h-10 w-full rounded-xl border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary'
const labelCls = 'text-xs font-semibold uppercase tracking-wider text-muted-foreground'
const selectCls = 'h-10 w-full rounded-xl border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30'

const tipoBadge: Record<string, string> = {
    entrada: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400',
    saida: 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400',
    ajuste: 'bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400',
    producao: 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400',
}

export default function Stock() {
    const { data: movements = [], isLoading } = useStockMovements()
    const { data: ingredients = [] } = useIngredients()
    const { funcionario } = useAuth()
    const createMovement = useCreateStockMovement()

    const [isOpen, setIsOpen] = useState(false)
    const [type, setType] = useState<'entrada' | 'saida' | 'ajuste'>('entrada')
    const [selectedIngredient, setSelectedIngredient] = useState('')
    const [quantity, setQuantity] = useState('')
    const [cost, setCost] = useState('')
    const [reason, setReason] = useState('')

    const getIngredient = (id: string) => ingredients.find(i => i.id === id)

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!selectedIngredient || !quantity) return
        try {
            await createMovement.mutateAsync({
                ingrediente_id: selectedIngredient, tipo: type,
                quantidade: Number(quantity), custo_total: cost ? Number(cost) : null,
                referencia_id: null, observacao: reason, funcionario_id: funcionario?.id || null,
            })
            toast.success('Movimentação registrada!')
            setIsOpen(false); setQuantity(''); setCost(''); setReason(''); setSelectedIngredient('')
        } catch { toast.error('Erro ao registrar movimentação') }
    }

    const tipoIcon: Record<string, React.ReactNode> = {
        entrada: <ArrowDown size={13} className="text-emerald-600" />,
        saida: <ArrowUp size={13} className="text-red-500" />,
        ajuste: <RefreshCw size={13} className="text-amber-600" />,
        producao: <Package size={13} className="text-blue-600" />,
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">Estoque</h1>
                    <p className="text-sm text-muted-foreground">Histórico e ajustes manuais de movimentações</p>
                </div>
                <button onClick={() => setIsOpen(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all hover:shadow-md">
                    <Plus size={16} /> Nova Movimentação
                </button>
            </div>

            {/* Table */}
            <div className="rounded-2xl border bg-card shadow-sm overflow-hidden">
                <div className="flex items-center gap-2 border-b px-6 py-4">
                    <History size={16} className="text-muted-foreground" />
                    <span className="text-sm font-semibold text-foreground">Histórico de Movimentações</span>
                    <span className="ml-auto text-xs text-muted-foreground">{movements.length} registros</span>
                </div>

                {isLoading ? (
                    <div className="flex h-40 items-center justify-center">
                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                    </div>
                ) : movements.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16">
                        <History className="h-12 w-12 text-muted-foreground/30" />
                        <p className="mt-3 text-sm text-muted-foreground">Nenhuma movimentação registrada</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="data-table w-full">
                            <thead>
                                <tr>
                                    <th>Tipo</th>
                                    <th>Ingrediente</th>
                                    <th className="text-right">Quantidade</th>
                                    <th className="text-right">Custo</th>
                                    <th>Responsável</th>
                                    <th>Data</th>
                                </tr>
                            </thead>
                            <tbody>
                                {movements.map((move) => (
                                    <tr key={move.id}>
                                        <td>
                                            <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold', tipoBadge[move.tipo] || tipoBadge.ajuste)}>
                                                {tipoIcon[move.tipo]}
                                                {TIPO_MOVIMENTACAO[move.tipo as keyof typeof TIPO_MOVIMENTACAO] || move.tipo}
                                            </span>
                                        </td>
                                        <td className="font-medium text-foreground">{move.ingredientes?.nome || '—'}</td>
                                        <td className="text-right font-semibold text-foreground">
                                            {move.quantidade > 0 ? '+' : ''}{move.quantidade} {move.ingredientes?.unidade}
                                        </td>
                                        <td className="text-right text-muted-foreground">
                                            {move.custo_total ? formatCurrency(move.custo_total) : '—'}
                                        </td>
                                        <td className="text-muted-foreground text-sm">{move.funcionarios?.nome || '—'}</td>
                                        <td className="text-muted-foreground text-xs whitespace-nowrap">{formatDate(move.created_at)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border bg-card shadow-xl">
                        <div className="flex items-center justify-between border-b px-6 py-4">
                            <h2 className="text-lg font-semibold text-foreground">Registrar Movimentação</h2>
                            <button onClick={() => setIsOpen(false)} className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted"><X size={16} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            {/* Tipo Toggle */}
                            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-muted">
                                {(['entrada', 'saida', 'ajuste'] as const).map(t => (
                                    <button key={t} type="button" onClick={() => setType(t)}
                                        className={cn('rounded-lg py-2 text-xs font-semibold capitalize transition-all',
                                            type === t ? (t === 'entrada' ? 'bg-emerald-500 text-white' : t === 'saida' ? 'bg-red-500 text-white' : 'bg-amber-500 text-white') + ' shadow' : 'text-muted-foreground hover:text-foreground')}>
                                        {t === 'entrada' ? '↓ Entrada' : t === 'saida' ? '↑ Saída' : '⟳ Ajuste'}
                                    </button>
                                ))}
                            </div>

                            <div className="space-y-1.5">
                                <label className={labelCls}>Ingrediente *</label>
                                <select value={selectedIngredient} onChange={e => setSelectedIngredient(e.target.value)} required className={selectCls}>
                                    <option value="">Selecione o ingrediente...</option>
                                    {ingredients.map(ing => (
                                        <option key={ing.id} value={ing.id}>{ing.nome} — {ing.estoque_atual} {ing.unidade} disponíveis</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className={labelCls}>Quantidade *{selectedIngredient && ` (${getIngredient(selectedIngredient)?.unidade})`}</label>
                                    <input type="number" step="0.001" min="0" value={quantity} onChange={e => setQuantity(e.target.value)} required className={inputCls} placeholder="0" />
                                </div>
                                {type === 'entrada' && (
                                    <div className="space-y-1.5">
                                        <label className={labelCls}>Custo Total (R$)</label>
                                        <input type="number" step="0.01" min="0" value={cost} onChange={e => setCost(e.target.value)} className={inputCls} placeholder="Opcional" />
                                    </div>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <label className={labelCls}>Motivo / Observação</label>
                                <input value={reason} onChange={e => setReason(e.target.value)} className={inputCls}
                                    placeholder={type === 'saida' ? 'Ex: Descarte, Perda, Vencimento...' : 'Observações opcionais'} />
                            </div>

                            <button type="submit" disabled={createMovement.isPending}
                                className="w-full rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-all">
                                {createMovement.isPending ? 'Registrando...' : 'Confirmar Movimentação'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
