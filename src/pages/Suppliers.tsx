import { useState } from 'react'
import { Plus, Search, Truck, Phone, Mail, Trash2, Edit2, FileText, X, Globe } from 'lucide-react'
import { useSuppliers, useCreateSupplier, useUpdateSupplier, useDeleteSupplier } from '@/hooks/useSuppliers'
import { formatPhone } from '@/lib/formatters'
import { toast } from 'sonner'
import type { Fornecedor } from '@/types'

const inputCls = 'h-10 w-full rounded-xl border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary'
const labelCls = 'text-xs font-semibold uppercase tracking-wider text-muted-foreground'

export default function Suppliers() {
    const [search, setSearch] = useState('')
    const { data: suppliers = [], isLoading } = useSuppliers({ search })
    const createSupplier = useCreateSupplier()
    const updateSupplier = useUpdateSupplier()
    const deleteSupplier = useDeleteSupplier()

    const [isOpen, setIsOpen] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)
    const [nome, setNome] = useState('')
    const [telefone, setTelefone] = useState('')
    const [email, setEmail] = useState('')
    const [endereco, setEndereco] = useState('')
    const [cnpj, setCnpj] = useState('')
    const [observacoes, setObservacoes] = useState('')

    function resetForm() { setNome(''); setTelefone(''); setEmail(''); setEndereco(''); setCnpj(''); setObservacoes(''); setEditingId(null) }

    function handleEdit(s: Fornecedor) {
        setNome(s.nome); setTelefone(s.telefone || ''); setEmail(s.email || '')
        setEndereco(s.endereco || ''); setCnpj(s.cnpj || ''); setObservacoes(s.observacoes || '')
        setEditingId(s.id); setIsOpen(true)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        const payload = { nome, telefone: telefone || null, email: email || null, endereco: endereco || null, cnpj: cnpj || null, observacoes: observacoes || null, ativo: true }
        try {
            if (editingId) { await updateSupplier.mutateAsync({ id: editingId, ...payload } as any); toast.success('Fornecedor atualizado!') }
            else { await createSupplier.mutateAsync(payload as any); toast.success('Fornecedor cadastrado!') }
            setIsOpen(false); resetForm()
        } catch { toast.error('Erro ao salvar fornecedor') }
    }

    async function handleDelete(id: string) {
        if (!confirm('Desativar este fornecedor?')) return
        await deleteSupplier.mutateAsync(id); toast.success('Fornecedor desativado')
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">Fornecedores</h1>
                    <p className="text-sm text-muted-foreground">Gestão de parceiros e fornecedores de insumos</p>
                </div>
                <button onClick={() => { resetForm(); setIsOpen(true) }}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all hover:shadow-md">
                    <Plus size={16} /> Novo Fornecedor
                </button>
            </div>

            {/* Search */}
            <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar fornecedores..."
                    className="h-10 w-full rounded-xl border bg-background pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>

            {/* Content */}
            {isLoading ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-40 rounded-2xl border bg-muted animate-pulse" />)}
                </div>
            ) : suppliers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 rounded-2xl border border-dashed">
                    <Truck className="h-12 w-12 text-muted-foreground/30" />
                    <p className="mt-3 text-sm font-medium text-muted-foreground">Nenhum fornecedor cadastrado</p>
                    <button onClick={() => { resetForm(); setIsOpen(true) }} className="mt-3 text-sm font-semibold text-primary hover:underline">
                        Cadastrar primeiro fornecedor →
                    </button>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {suppliers.map(s => (
                        <div key={s.id} className="card-hover group rounded-2xl border bg-card p-5 shadow-sm">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                                        <Truck size={20} />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-sm leading-tight">{s.nome}</p>
                                        {s.cnpj && <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><FileText size={10} />{s.cnpj}</p>}
                                    </div>
                                </div>
                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => handleEdit(s)} className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"><Edit2 size={12} /></button>
                                    <button onClick={() => handleDelete(s.id)} className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"><Trash2 size={12} /></button>
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                {s.telefone && <p className="text-xs text-muted-foreground flex items-center gap-1.5"><Phone size={10} />{formatPhone(s.telefone)}</p>}
                                {s.email && <p className="text-xs text-muted-foreground flex items-center gap-1.5"><Mail size={10} />{s.email}</p>}
                                {s.endereco && <p className="text-xs text-muted-foreground flex items-center gap-1.5"><Globe size={10} />{s.endereco}</p>}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border bg-card shadow-xl">
                        <div className="flex items-center justify-between border-b px-6 py-4">
                            <h2 className="text-lg font-semibold text-foreground">{editingId ? 'Editar Fornecedor' : 'Novo Fornecedor'}</h2>
                            <button onClick={() => { setIsOpen(false); resetForm() }} className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted"><X size={16} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div className="space-y-1.5">
                                <label className={labelCls}>Nome *</label>
                                <input value={nome} onChange={e => setNome(e.target.value)} required className={inputCls} placeholder="Nome do fornecedor" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className={labelCls}>Telefone</label>
                                    <input value={telefone} onChange={e => setTelefone(e.target.value)} className={inputCls} placeholder="(11) 99999-9999" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className={labelCls}>CNPJ</label>
                                    <input value={cnpj} onChange={e => setCnpj(e.target.value)} className={inputCls} placeholder="00.000.000/0001-00" />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className={labelCls}>E-mail</label>
                                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className={inputCls} placeholder="contato@fornecedor.com" />
                            </div>
                            <div className="space-y-1.5">
                                <label className={labelCls}>Endereço</label>
                                <input value={endereco} onChange={e => setEndereco(e.target.value)} className={inputCls} placeholder="Rua, número, bairro..." />
                            </div>
                            <div className="space-y-1.5">
                                <label className={labelCls}>Observações</label>
                                <textarea value={observacoes} onChange={e => setObservacoes(e.target.value)} className={inputCls + ' h-20 resize-none pt-2.5 leading-relaxed'} placeholder="Prazo de entrega, condições..." />
                            </div>
                            <button type="submit" disabled={createSupplier.isPending || updateSupplier.isPending}
                                className="w-full rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-all">
                                {editingId ? 'Salvar Alterações' : 'Cadastrar Fornecedor'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
