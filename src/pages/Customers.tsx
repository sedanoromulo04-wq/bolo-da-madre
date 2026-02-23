import { useState } from 'react'
import { Plus, Search, Users, Phone, Mail, Trash2, Edit2, X, ShoppingBag } from 'lucide-react'
import { useCustomers, useCreateCustomer, useUpdateCustomer, useDeleteCustomer } from '@/hooks/useCustomers'
import { formatCurrency, formatPhone } from '@/lib/formatters'
import { toast } from 'sonner'
import type { Cliente } from '@/types'

const inputCls = 'h-10 w-full rounded-xl border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary'
const labelCls = 'text-xs font-semibold uppercase tracking-wider text-muted-foreground'

export default function Customers() {
    const [search, setSearch] = useState('')
    const { data: customers = [], isLoading } = useCustomers({ search })
    const createCustomer = useCreateCustomer()
    const updateCustomer = useUpdateCustomer()
    const deleteCustomer = useDeleteCustomer()

    const [isOpen, setIsOpen] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)
    const [nome, setNome] = useState('')
    const [telefone, setTelefone] = useState('')
    const [email, setEmail] = useState('')
    const [endereco, setEndereco] = useState('')
    const [dataNascimento, setDataNascimento] = useState('')
    const [observacoes, setObservacoes] = useState('')

    function resetForm() {
        setNome(''); setTelefone(''); setEmail(''); setEndereco('')
        setDataNascimento(''); setObservacoes(''); setEditingId(null)
    }

    function handleEdit(c: Cliente) {
        setNome(c.nome); setTelefone(c.telefone || ''); setEmail(c.email || '')
        setEndereco(c.endereco || ''); setDataNascimento(c.data_nascimento || '')
        setObservacoes(c.observacoes || ''); setEditingId(c.id); setIsOpen(true)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        const payload = { nome, telefone: telefone || null, email: email || null, endereco: endereco || null, data_nascimento: dataNascimento || null, observacoes: observacoes || null }
        try {
            if (editingId) { await updateCustomer.mutateAsync({ id: editingId, ...payload } as any); toast.success('Cliente atualizado!') }
            else { await createCustomer.mutateAsync(payload as any); toast.success('Cliente adicionado!') }
            setIsOpen(false); resetForm()
        } catch { toast.error('Erro ao salvar cliente') }
    }

    async function handleDelete(id: string) {
        if (!confirm('Excluir este cliente? Esta ação não pode ser desfeita.')) return
        await deleteCustomer.mutateAsync(id); toast.success('Cliente removido')
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">Clientes</h1>
                    <p className="text-sm text-muted-foreground">Cadastro e histórico de clientes</p>
                </div>
                <button
                    onClick={() => { resetForm(); setIsOpen(true) }}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all hover:shadow-md"
                >
                    <Plus size={16} /> Novo Cliente
                </button>
            </div>

            {/* Search */}
            <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                    placeholder="Buscar clientes..."
                    className="h-10 w-full rounded-xl border bg-background pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>

            {/* Cards Grid */}
            {isLoading ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="h-40 rounded-2xl border bg-muted animate-pulse" />
                    ))}
                </div>
            ) : customers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 rounded-2xl border border-dashed">
                    <Users className="h-12 w-12 text-muted-foreground/30" />
                    <p className="mt-3 text-sm font-medium text-muted-foreground">Nenhum cliente encontrado</p>
                    <button onClick={() => { resetForm(); setIsOpen(true) }}
                        className="mt-3 text-sm font-semibold text-primary hover:underline">
                        Cadastrar primeiro cliente →
                    </button>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {customers.map((c: any) => (
                        <div key={c.id} className="card-hover group rounded-2xl border bg-card p-5 shadow-sm">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-base font-bold text-white"
                                        style={{ background: `hsl(${c.nome.charCodeAt(0) * 3.6 % 360}, 55%, 45%)` }}>
                                        {c.nome.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-sm leading-tight">{c.nome}</p>
                                        {c.telefone && (
                                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                                <Phone size={10} />{formatPhone(c.telefone)}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => handleEdit(c)}
                                        className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                                        <Edit2 size={12} />
                                    </button>
                                    <button onClick={() => handleDelete(c.id)}
                                        className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive">
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                            </div>

                            {c.email && (
                                <p className="text-xs text-muted-foreground flex items-center gap-1.5 mb-3">
                                    <Mail size={10} />{c.email}
                                </p>
                            )}

                            <div className="flex items-center justify-between pt-3 border-t">
                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                    <ShoppingBag size={12} />
                                    <span>{c.quantidade_pedidos || 0} pedidos</span>
                                </div>
                                <span className="text-sm font-bold text-foreground">{formatCurrency(c.total_compras || 0)}</span>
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
                            <h2 className="text-lg font-semibold text-foreground">{editingId ? 'Editar Cliente' : 'Novo Cliente'}</h2>
                            <button onClick={() => { setIsOpen(false); resetForm() }}
                                className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted transition-colors">
                                <X size={16} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div className="space-y-1.5">
                                <label className={labelCls}>Nome *</label>
                                <input value={nome} onChange={e => setNome(e.target.value)} required className={inputCls} placeholder="Nome completo" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className={labelCls}>Telefone</label>
                                    <input value={telefone} onChange={e => setTelefone(e.target.value)} className={inputCls} placeholder="(11) 99999-9999" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className={labelCls}>Nascimento</label>
                                    <input type="date" value={dataNascimento} onChange={e => setDataNascimento(e.target.value)} className={inputCls} />
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <label className={labelCls}>E-mail</label>
                                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className={inputCls} placeholder="email@exemplo.com" />
                            </div>
                            <div className="space-y-1.5">
                                <label className={labelCls}>Endereço</label>
                                <input value={endereco} onChange={e => setEndereco(e.target.value)} className={inputCls} placeholder="Rua, número, bairro..." />
                            </div>
                            <div className="space-y-1.5">
                                <label className={labelCls}>Observações</label>
                                <textarea value={observacoes} onChange={e => setObservacoes(e.target.value)}
                                    className={inputCls + ' h-20 resize-none pt-2.5 leading-relaxed'} placeholder="Preferências, alergias, etc." />
                            </div>
                            <button type="submit" disabled={createCustomer.isPending || updateCustomer.isPending}
                                className="w-full rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-all">
                                {editingId ? 'Salvar Alterações' : 'Cadastrar Cliente'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
