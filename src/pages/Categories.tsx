import { useState } from 'react'
import { Plus, Search, Package, Trash2, Edit2 } from 'lucide-react'
import { useCategories, useCreateCategory, useUpdateCategory } from '@/hooks/useCategories'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { LoadingState } from '@/components/shared/LoadingState'
import { toast } from 'sonner'
import type { Categoria } from '@/types'

export default function Categories() {
    const [search, setSearch] = useState('')
    const { data: categories, isLoading } = useCategories()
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
            if (editingId) {
                await updateCategory.mutateAsync({ id: editingId, ...payload } as any)
                toast.success('Categoria atualizada!')
            } else {
                await createCategory.mutateAsync(payload as any)
                toast.success('Categoria criada!')
            }
            setIsOpen(false); resetForm()
        } catch { toast.error('Erro ao salvar categoria') }
    }

    const filtered = categories?.filter(c => c.nome.toLowerCase().includes(search.toLowerCase()))

    if (isLoading) return <LoadingState text="Carregando categorias..." />

    return (
        <div className="space-y-4 sm:space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Categorias</h1>
                    <p className="text-xs sm:text-sm text-muted-foreground">Organize seus produtos em categorias</p>
                </div>
                <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm() }}>
                    <DialogTrigger asChild>
                        <Button className="w-full sm:w-auto"><Plus className="mr-2 h-4 w-4" /> Nova Categoria</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader><DialogTitle>{editingId ? 'Editar Categoria' : 'Nova Categoria'}</DialogTitle></DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2"><Label>Nome</Label><Input value={nome} onChange={e => setNome(e.target.value)} required placeholder="Ex: Bolos, Tortas..." /></div>
                            <div className="space-y-2"><Label>Descricao</Label><Input value={descricao} onChange={e => setDescricao(e.target.value)} placeholder="Descricao opcional" /></div>
                            <Button type="submit" className="w-full">Salvar</Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar categorias..." className="pl-10 h-9 text-sm" />
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filtered?.map(c => (
                    <div key={c.id} className="rounded-lg border bg-card p-4 hover:shadow-md transition-shadow flex items-center justify-between">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/50">
                                <Package className="h-5 w-5 text-accent-foreground" />
                            </div>
                            <div className="min-w-0">
                                <p className="font-semibold text-sm truncate">{c.nome}</p>
                                {c.descricao && <p className="text-xs text-muted-foreground truncate">{c.descricao}</p>}
                            </div>
                        </div>
                        <div className="flex gap-1 shrink-0">
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(c)}><Edit2 className="h-3 w-3" /></Button>
                        </div>
                    </div>
                ))}
            </div>

            {!filtered?.length && (
                <div className="text-center py-12 text-muted-foreground">
                    <Package className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p>Nenhuma categoria encontrada</p>
                </div>
            )}
        </div>
    )
}
