import { useState } from 'react'
import { Plus, Search, Users, Phone, Mail, Trash2, Edit2, ShoppingBag } from 'lucide-react'
import { useCustomers, useCreateCustomer, useUpdateCustomer, useDeleteCustomer } from '@/hooks/useCustomers'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { LoadingState } from '@/components/shared/LoadingState'
import { formatCurrency, formatDate, formatPhone } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import type { Cliente } from '@/types'

export default function Customers() {
    const [search, setSearch] = useState('')
    const { data: customers, isLoading } = useCustomers({ search })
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
        setNome(''); setTelefone(''); setEmail(''); setEndereco(''); setDataNascimento(''); setObservacoes(''); setEditingId(null)
    }

    function handleEdit(c: Cliente) {
        setNome(c.nome)
        setTelefone(c.telefone || '')
        setEmail(c.email || '')
        setEndereco(c.endereco || '')
        setDataNascimento(c.data_nascimento || '')
        setObservacoes(c.observacoes || '')
        setEditingId(c.id)
        setIsOpen(true)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        const payload = { nome, telefone: telefone || null, email: email || null, endereco: endereco || null, data_nascimento: dataNascimento || null, observacoes: observacoes || null }
        try {
            if (editingId) {
                await updateCustomer.mutateAsync({ id: editingId, ...payload } as any)
                toast.success('Cliente atualizado!')
            } else {
                await createCustomer.mutateAsync(payload as any)
                toast.success('Cliente criado!')
            }
            setIsOpen(false); resetForm()
        } catch { toast.error('Erro ao salvar cliente') }
    }

    async function handleDelete(id: string) {
        if (confirm('Excluir este cliente?')) {
            await deleteCustomer.mutateAsync(id)
            toast.success('Cliente removido')
        }
    }

    if (isLoading) return <LoadingState text="Carregando clientes..." />

    return (
        <div className="space-y-4 sm:space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Clientes</h1>
                    <p className="text-xs sm:text-sm text-muted-foreground">Cadastro e historico de clientes</p>
                </div>
                <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm() }}>
                    <DialogTrigger asChild>
                        <Button className="w-full sm:w-auto"><Plus className="mr-2 h-4 w-4" /> Novo Cliente</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader><DialogTitle>{editingId ? 'Editar Cliente' : 'Novo Cliente'}</DialogTitle></DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label>Nome</Label>
                                <Input value={nome} onChange={e => setNome(e.target.value)} required />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-2">
                                    <Label>Telefone</Label>
                                    <Input value={telefone} onChange={e => setTelefone(e.target.value)} placeholder="(11) 99999-9999" />
                                </div>
                                <div className="space-y-2">
                                    <Label>E-mail</Label>
                                    <Input type="email" value={email} onChange={e => setEmail(e.target.value)} />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Endereco</Label>
                                <Input value={endereco} onChange={e => setEndereco(e.target.value)} />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-2">
                                    <Label>Data de Nascimento</Label>
                                    <Input type="date" value={dataNascimento} onChange={e => setDataNascimento(e.target.value)} />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Observacoes</Label>
                                <Input value={observacoes} onChange={e => setObservacoes(e.target.value)} />
                            </div>
                            <Button type="submit" className="w-full">Salvar</Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar clientes..." className="pl-10 h-9 text-sm" />
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {customers?.map((c) => (
                    <div key={c.id} className="rounded-lg border bg-card p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">
                                    {c.nome.charAt(0).toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                    <p className="font-semibold text-sm truncate">{c.nome}</p>
                                    {c.telefone && <p className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="h-3 w-3" />{formatPhone(c.telefone)}</p>}
                                </div>
                            </div>
                            <div className="flex gap-1 shrink-0">
                                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(c)}><Edit2 className="h-3 w-3" /></Button>
                                <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(c.id)}><Trash2 className="h-3 w-3" /></Button>
                            </div>
                        </div>
                        {c.email && <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1"><Mail className="h-3 w-3" />{c.email}</p>}
                        <div className="flex items-center justify-between mt-3 pt-3 border-t text-xs text-muted-foreground">
                            <span className="flex items-center gap-1"><ShoppingBag className="h-3 w-3" />{c.quantidade_pedidos} pedidos</span>
                            <span className="font-medium text-foreground">{formatCurrency(c.total_compras)}</span>
                        </div>
                    </div>
                ))}
            </div>

            {!customers?.length && (
                <div className="text-center py-12 text-muted-foreground">
                    <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p>Nenhum cliente cadastrado</p>
                </div>
            )}
        </div>
    )
}
