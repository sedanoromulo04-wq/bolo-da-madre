import { useState } from 'react'
import { Plus, TrendingUp, TrendingDown, DollarSign, Trash2, Edit2, X, CheckCircle, Clock } from 'lucide-react'
import { useFinanceTransactions, useCreateTransaction, useUpdateTransaction, useDeleteTransaction, CATEGORIAS_FINANCEIRAS } from '@/hooks/useFinance'
import { formatCurrency, formatDate } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import type { LancamentoFinanceiro } from '@/types'

const inputCls = 'h-10 w-full rounded-xl border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary'
const labelCls = 'text-xs font-semibold uppercase tracking-wider text-muted-foreground'
const selectCls = 'h-10 w-full rounded-xl border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30'

export default function Finance() {
    const [isOpen, setIsOpen] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)
    const [descricao, setDescricao] = useState('')
    const [valor, setValor] = useState('')
    const [tipo, setTipo] = useState<'receita' | 'despesa'>('receita')
    const [categoria, setCategoria] = useState('')
    const [dataLancamento, setDataLancamento] = useState(new Date().toISOString().split('T')[0])
    const [pago, setPago] = useState(true)

    const { data: transactions = [], isLoading } = useFinanceTransactions()
    const createMutation = useCreateTransaction()
    const updateMutation = useUpdateTransaction()
    const deleteMutation = useDeleteTransaction()

    const summary = transactions.reduce((acc, curr) => {
        if (curr.tipo === 'receita') { acc.receitas += curr.valor; if (curr.pago) acc.saldo += curr.valor }
        else { acc.despesas += curr.valor; if (curr.pago) acc.saldo -= curr.valor }
        return acc
    }, { receitas: 0, despesas: 0, saldo: 0 })

    function resetForm() { setDescricao(''); setValor(''); setTipo('receita'); setCategoria(''); setDataLancamento(new Date().toISOString().split('T')[0]); setPago(true); setEditingId(null) }

    function handleEdit(item: LancamentoFinanceiro) {
        setDescricao(item.descricao); setValor(String(item.valor)); setTipo(item.tipo)
        setCategoria(item.categoria); setDataLancamento(item.data_lancamento.split('T')[0])
        setPago(item.pago); setEditingId(item.id); setIsOpen(true)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        try {
            const payload = { descricao, valor: Number(valor), tipo, categoria, data_lancamento: dataLancamento, pago, data_pagamento: pago ? dataLancamento : null, referencia_id: null, observacoes: null }
            if (editingId) { await updateMutation.mutateAsync({ id: editingId, ...payload }); toast.success('Lançamento atualizado!') }
            else { await createMutation.mutateAsync(payload); toast.success('Lançamento criado!') }
            setIsOpen(false); resetForm()
        } catch { toast.error('Erro ao salvar lançamento') }
    }

    async function handleDelete(id: string) {
        if (!confirm('Excluir este lançamento?')) return
        await deleteMutation.mutateAsync(id); toast.success('Lançamento removido')
    }

    const kpiCards = [
        { label: 'Total de Receitas', value: summary.receitas, icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/20', border: 'border-emerald-200 dark:border-emerald-800', positive: true },
        { label: 'Total de Despesas', value: summary.despesas, icon: TrendingDown, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20', border: 'border-red-200 dark:border-red-800', positive: false },
        { label: 'Saldo em Caixa', value: summary.saldo, icon: DollarSign, color: summary.saldo >= 0 ? 'text-primary' : 'text-red-500', bg: 'bg-primary/5', border: 'border-primary/20', positive: summary.saldo >= 0 },
    ]

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">Financeiro</h1>
                    <p className="text-sm text-muted-foreground">Controle de receitas, despesas e fluxo de caixa</p>
                </div>
                <button onClick={() => { resetForm(); setIsOpen(true) }}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all hover:shadow-md">
                    <Plus size={16} /> Novo Lançamento
                </button>
            </div>

            {/* KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-3">
                {kpiCards.map(card => (
                    <div key={card.label} className={cn('rounded-2xl border p-5', card.border, card.bg)}>
                        <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{card.label}</span>
                            <div className={cn('flex h-8 w-8 items-center justify-center rounded-xl', card.bg, card.color)}>
                                <card.icon size={16} />
                            </div>
                        </div>
                        <p className={cn('text-2xl font-bold', card.color)}>{formatCurrency(card.value)}</p>
                    </div>
                ))}
            </div>

            {/* Transactions Table */}
            <div className="rounded-2xl border bg-card shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b">
                    <div>
                        <h2 className="text-base font-semibold text-foreground">Lançamentos</h2>
                        <p className="text-xs text-muted-foreground">{transactions.length} transações</p>
                    </div>
                </div>
                {isLoading ? (
                    <div className="flex h-40 items-center justify-center">
                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                    </div>
                ) : transactions.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16">
                        <DollarSign className="h-12 w-12 text-muted-foreground/30" />
                        <p className="mt-3 text-sm text-muted-foreground">Nenhum lançamento cadastrado</p>
                        <button onClick={() => { resetForm(); setIsOpen(true) }} className="mt-3 text-sm font-semibold text-primary hover:underline">
                            Registrar primeiro lançamento →
                        </button>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="data-table w-full">
                            <thead>
                                <tr>
                                    <th>Tipo</th>
                                    <th>Descrição</th>
                                    <th>Categoria</th>
                                    <th>Data</th>
                                    <th>Status</th>
                                    <th className="text-right">Valor</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map(item => (
                                    <tr key={item.id}>
                                        <td>
                                            <div className={cn('inline-flex h-7 w-7 items-center justify-center rounded-full', item.tipo === 'receita' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400')}>
                                                {item.tipo === 'receita' ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                                            </div>
                                        </td>
                                        <td className="font-medium text-foreground">{item.descricao}</td>
                                        <td className="text-muted-foreground text-xs">{CATEGORIAS_FINANCEIRAS[item.categoria as keyof typeof CATEGORIAS_FINANCEIRAS] || item.categoria}</td>
                                        <td className="text-muted-foreground text-xs whitespace-nowrap">{formatDate(item.data_lancamento)}</td>
                                        <td>
                                            <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium', item.pago ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400')}>
                                                {item.pago ? <><CheckCircle size={10} />Pago</> : <><Clock size={10} />Pendente</>}
                                            </span>
                                        </td>
                                        <td className={cn('text-right font-bold', item.tipo === 'receita' ? 'text-emerald-600' : 'text-red-500')}>
                                            {item.tipo === 'despesa' ? '−' : '+'}{formatCurrency(item.valor)}
                                        </td>
                                        <td>
                                            <div className="flex gap-1">
                                                <button onClick={() => handleEdit(item)} className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"><Edit2 size={12} /></button>
                                                <button onClick={() => handleDelete(item.id)} className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"><Trash2 size={12} /></button>
                                            </div>
                                        </td>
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
                            <h2 className="text-lg font-semibold text-foreground">{editingId ? 'Editar Lançamento' : 'Novo Lançamento'}</h2>
                            <button onClick={() => { setIsOpen(false); resetForm() }} className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted"><X size={16} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            {/* Tipo Toggle */}
                            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-muted">
                                <button type="button" onClick={() => setTipo('receita')}
                                    className={cn('rounded-lg py-2 text-sm font-semibold transition-all', tipo === 'receita' ? 'bg-emerald-500 text-white shadow' : 'text-muted-foreground hover:text-foreground')}>
                                    ↑ Receita
                                </button>
                                <button type="button" onClick={() => setTipo('despesa')}
                                    className={cn('rounded-lg py-2 text-sm font-semibold transition-all', tipo === 'despesa' ? 'bg-red-500 text-white shadow' : 'text-muted-foreground hover:text-foreground')}>
                                    ↓ Despesa
                                </button>
                            </div>

                            <div className="space-y-1.5">
                                <label className={labelCls}>Descrição *</label>
                                <input value={descricao} onChange={e => setDescricao(e.target.value)} required className={inputCls} placeholder="Ex: Venda de bolos, Compra de farinha..." />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className={labelCls}>Valor (R$) *</label>
                                    <input type="number" step="0.01" min="0" value={valor} onChange={e => setValor(e.target.value)} required className={inputCls} placeholder="0,00" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className={labelCls}>Data *</label>
                                    <input type="date" value={dataLancamento} onChange={e => setDataLancamento(e.target.value)} required className={inputCls} />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className={labelCls}>Categoria *</label>
                                <select value={categoria} onChange={e => setCategoria(e.target.value)} required className={selectCls}>
                                    <option value="">Selecione a categoria...</option>
                                    {Object.entries(CATEGORIAS_FINANCEIRAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                </select>
                            </div>
                            <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl border hover:bg-muted/50 transition-colors">
                                <input type="checkbox" checked={pago} onChange={e => setPago(e.target.checked)} className="h-4 w-4 rounded border-primary accent-primary" />
                                <span className="text-sm font-medium text-foreground">Já foi {tipo === 'receita' ? 'recebido' : 'pago'}?</span>
                            </label>
                            <button type="submit" disabled={createMutation.isPending || updateMutation.isPending}
                                className="w-full rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-all">
                                {editingId ? 'Salvar Alterações' : 'Registrar Lançamento'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
