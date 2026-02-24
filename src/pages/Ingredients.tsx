import { useState } from 'react'
import { Plus, Search, Package, Trash2, Edit2, X, AlertTriangle } from 'lucide-react'
import { useIngredients, useCreateIngredient, useUpdateIngredient, useDeleteIngredient } from '@/hooks/useIngredients'
import { formatCurrency } from '@/lib/formatters'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import type { Ingrediente } from '@/types'

const inputCls = 'h-10 w-full rounded-xl border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary'
const labelCls = 'text-xs font-semibold uppercase tracking-wider text-muted-foreground'
const selectCls = 'h-10 w-full rounded-xl border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30'

export default function Ingredients() {
    const [search, setSearch] = useState('')
    const [isOpen, setIsOpen] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)
    const [nome, setNome] = useState('')
    const [unidade, setUnidade] = useState('kg')
    const [custo, setCusto] = useState('')
    const [estoqueMin, setEstoqueMin] = useState('')
    const [estoqueAtual, setEstoqueAtual] = useState('')

    const { data: ingredients = [], isLoading } = useIngredients({ search })
    const createMutation = useCreateIngredient()
    const updateMutation = useUpdateIngredient()
    const deleteMutation = useDeleteIngredient()

    function resetForm() { setNome(''); setUnidade('kg'); setCusto(''); setEstoqueMin(''); setEstoqueAtual(''); setEditingId(null) }

    function handleEdit(ing: Ingrediente) {
        setNome(ing.nome); setUnidade(ing.unidade); setCusto(String(ing.custo_unitario))
        setEstoqueMin(String(ing.estoque_minimo || 0)); setEstoqueAtual(String(ing.estoque_atual || 0))
        setEditingId(ing.id); setIsOpen(true)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        try {
            const payload = { nome, unidade: unidade as Ingrediente['unidade'], custo_unitario: Number(custo), estoque_minimo: Number(estoqueMin), estoque_atual: Number(estoqueAtual), ativo: true, fornecedor_id: null }
            if (editingId) { await updateMutation.mutateAsync({ id: editingId, ...payload }); toast.success('Ingrediente atualizado!') }
            else { await createMutation.mutateAsync(payload); toast.success('Ingrediente criado!') }
            setIsOpen(false); resetForm()
        } catch { toast.error('Erro ao salvar ingrediente') }
    }

    async function handleDelete(id: string) {
        if (!confirm('Excluir este ingrediente?')) return
        await deleteMutation.mutateAsync(id); toast.success('Ingrediente removido')
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">Ingredientes</h1>
                    <p className="text-sm text-muted-foreground">Gestão de insumos e controle de estoque</p>
                </div>
                <button onClick={() => { resetForm(); setIsOpen(true) }}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all hover:shadow-md">
                    <Plus size={16} /> Novo Ingrediente
                </button>
            </div>

            {/* Search */}
            <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar ingredientes..."
                    className="h-10 w-full rounded-xl border bg-background pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>

            {/* Grid */}
            {isLoading ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-36 rounded-2xl border bg-muted animate-pulse" />)}
                </div>
            ) : ingredients.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 rounded-2xl border border-dashed">
                    <Package className="h-12 w-12 text-muted-foreground/30" />
                    <p className="mt-3 text-sm font-medium text-muted-foreground">Nenhum ingrediente cadastrado</p>
                    <button onClick={() => { resetForm(); setIsOpen(true) }} className="mt-3 text-sm font-semibold text-primary hover:underline">
                        Cadastrar primeiro ingrediente →
                    </button>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {ingredients.map(ing => {
                        const isLow = (ing.estoque_atual || 0) < (ing.estoque_minimo || 0)
                        return (
                            <div key={ing.id} className={cn('card-hover group rounded-2xl border bg-card p-5 shadow-sm', isLow && 'border-amber-500/50')}>
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-2">
                                        <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', isLow ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-primary/10 text-primary')}>
                                            <Package size={16} />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-sm leading-tight">{ing.nome}</p>
                                            <p className="text-xs text-muted-foreground">{ing.unidade}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => handleEdit(ing)} className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"><Edit2 size={11} /></button>
                                        <button onClick={() => handleDelete(ing.id)} className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"><Trash2 size={11} /></button>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-xs">
                                        <span className="text-muted-foreground">Custo</span>
                                        <span className="font-medium text-foreground">{formatCurrency(ing.custo_unitario)}/{ing.unidade}</span>
                                    </div>
                                    <div className="flex justify-between text-xs">
                                        <span className="text-muted-foreground">Estoque</span>
                                        <span className={cn('font-semibold', isLow ? 'text-amber-600' : 'text-emerald-600')}>
                                            {ing.estoque_atual} {ing.unidade}
                                        </span>
                                    </div>
                                    {isLow && (
                                        <div className="flex items-center gap-1 rounded-lg bg-amber-50 dark:bg-amber-900/20 px-2 py-1.5 text-xs text-amber-700 dark:text-amber-400">
                                            <AlertTriangle size={10} /> Abaixo do mínimo ({ing.estoque_minimo} {ing.unidade})
                                        </div>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            {/* Modal */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border bg-card shadow-xl">
                        <div className="flex items-center justify-between border-b px-6 py-4">
                            <h2 className="text-lg font-semibold text-foreground">{editingId ? 'Editar Ingrediente' : 'Novo Ingrediente'}</h2>
                            <button onClick={() => { setIsOpen(false); resetForm() }} className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted"><X size={16} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div className="space-y-1.5">
                                <label className={labelCls}>Nome *</label>
                                <input value={nome} onChange={e => setNome(e.target.value)} required className={inputCls} placeholder="Ex: Farinha de trigo, Manteiga..." />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className={labelCls}>Unidade</label>
                                    <select value={unidade} onChange={e => setUnidade(e.target.value)} className={selectCls}>
                                        <option value="kg">Quilograma (kg)</option>
                                        <option value="g">Grama (g)</option>
                                        <option value="l">Litro (L)</option>
                                        <option value="ml">Mililitro (ml)</option>
                                        <option value="unidade">Unidade (un)</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className={labelCls}>Custo Unitário (R$)</label>
                                    <input type="number" step="0.01" min="0" value={custo} onChange={e => setCusto(e.target.value)} required className={inputCls} placeholder="0,00" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className={labelCls}>Estoque Atual</label>
                                    <input type="number" step="0.001" min="0" value={estoqueAtual} onChange={e => setEstoqueAtual(e.target.value)} className={inputCls} placeholder="0" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className={labelCls}>Estoque Mínimo</label>
                                    <input type="number" step="0.001" min="0" value={estoqueMin} onChange={e => setEstoqueMin(e.target.value)} className={inputCls} placeholder="0" />
                                </div>
                            </div>
                            <button type="submit" disabled={createMutation.isPending || updateMutation.isPending}
                                className="w-full rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-all">
                                {editingId ? 'Salvar Alterações' : 'Cadastrar Ingrediente'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
