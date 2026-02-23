import { useState } from 'react'
import { Plus, Search, Tag, Edit2, X } from 'lucide-react'
import { useCategories, useCreateCategory, useUpdateCategory } from '@/hooks/useCategories'
import { toast } from 'sonner'
import type { Categoria } from '@/types'

const inputCls = 'h-10 w-full rounded-xl border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary'
const labelCls = 'text-xs font-semibold uppercase tracking-wider text-muted-foreground'

const CATEGORY_COLORS = [
    '#92400E', '#B45309', '#D97706', '#F59E0B',
    '#047857', '#0891B2', '#4F46E5', '#7C3AED',
    '#BE185D', '#DC2626'
]

export default function Categories() {
    const [search, setSearch] = useState('')
    const { data: categories = [], isLoading } = useCategories()
    const createCategory = useCreateCategory()
    const updateCategory = useUpdateCategory()

    const [isOpen, setIsOpen] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)
    const [nome, setNome] = useState('')
    const [descricao, setDescricao] = useState('')

    function resetForm() { setNome(''); setDescricao(''); setEditingId(null) }

    function handleEdit(c: Categoria) {
        setNome(c.nome); setDescricao(c.descricao || ''); setEditingId(c.id); setIsOpen(true)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        const payload = { nome, descricao: descricao || null, ativo: true }
        try {
            if (editingId) { await updateCategory.mutateAsync({ id: editingId, ...payload }); toast.success('Categoria atualizada!') }
            else { await createCategory.mutateAsync(payload); toast.success('Categoria criada!') }
            setIsOpen(false); resetForm()
        } catch { toast.error('Erro ao salvar categoria') }
    }

    const filtered = categories.filter(c => c.nome.toLowerCase().includes(search.toLowerCase()))

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">Categorias</h1>
                    <p className="text-sm text-muted-foreground">Organize seus produtos em categorias</p>
                </div>
                <button onClick={() => { resetForm(); setIsOpen(true) }}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all hover:shadow-md">
                    <Plus size={16} /> Nova Categoria
                </button>
            </div>

            {/* Search */}
            <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar categorias..."
                    className="h-10 w-full rounded-xl border bg-background pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>

            {/* Grid */}
            {isLoading ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-24 rounded-2xl border bg-muted animate-pulse" />)}
                </div>
            ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 rounded-2xl border border-dashed">
                    <Tag className="h-12 w-12 text-muted-foreground/30" />
                    <p className="mt-3 text-sm font-medium text-muted-foreground">Nenhuma categoria encontrada</p>
                    <button onClick={() => { resetForm(); setIsOpen(true) }} className="mt-3 text-sm font-semibold text-primary hover:underline">
                        Criar primeira categoria →
                    </button>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filtered.map((c, idx) => {
                        const color = CATEGORY_COLORS[idx % CATEGORY_COLORS.length]
                        return (
                            <div key={c.id} className="card-hover group rounded-2xl border bg-card p-5 shadow-sm">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white text-lg font-bold"
                                            style={{ backgroundColor: color }}>
                                            {c.nome.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-sm leading-tight">{c.nome}</p>
                                            {c.descricao && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{c.descricao}</p>}
                                        </div>
                                    </div>
                                    <button onClick={() => handleEdit(c)}
                                        className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-all">
                                        <Edit2 size={12} />
                                    </button>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            {/* Modal */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="w-full max-w-sm rounded-2xl border bg-card shadow-xl">
                        <div className="flex items-center justify-between border-b px-6 py-4">
                            <h2 className="text-lg font-semibold text-foreground">{editingId ? 'Editar Categoria' : 'Nova Categoria'}</h2>
                            <button onClick={() => { setIsOpen(false); resetForm() }} className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted"><X size={16} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div className="space-y-1.5">
                                <label className={labelCls}>Nome *</label>
                                <input value={nome} onChange={e => setNome(e.target.value)} required className={inputCls} placeholder="Ex: Bolos, Tortas, Salgados..." />
                            </div>
                            <div className="space-y-1.5">
                                <label className={labelCls}>Descrição</label>
                                <textarea value={descricao} onChange={e => setDescricao(e.target.value)} className={inputCls + ' h-20 resize-none pt-2.5 leading-relaxed'} placeholder="Descrição opcional da categoria" />
                            </div>
                            <button type="submit" disabled={createCategory.isPending || updateCategory.isPending}
                                className="w-full rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-all">
                                {editingId ? 'Salvar Alterações' : 'Criar Categoria'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
