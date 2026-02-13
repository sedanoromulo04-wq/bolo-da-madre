import { useState } from 'react'
import { Plus, Search, Truck, Phone, Mail, Trash2, Edit2, FileText } from 'lucide-react'
import { useSuppliers, useCreateSupplier, useUpdateSupplier, useDeleteSupplier } from '@/hooks/useSuppliers'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { LoadingState } from '@/components/shared/LoadingState'
import { formatPhone } from '@/lib/formatters'
import { toast } from 'sonner'
import type { Fornecedor } from '@/types'

export default function Suppliers() {
    const [search, setSearch] = useState('')
    const { data: suppliers, isLoading } = useSuppliers({ search })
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

    function resetForm() {
        setNome(''); setTelefone(''); setEmail(''); setEndereco(''); setCnpj(''); setObservacoes(''); setEditingId(null)
    }

    function handleEdit(s: Fornecedor) {
        setNome(s.nome); setTelefone(s.telefone || ''); setEmail(s.email || ''); setEndereco(s.endereco || ''); setCnpj(s.cnpj || ''); setObservacoes(s.observacoes || ''); setEditingId(s.id); setIsOpen(true)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        const payload = { nome, telefone: telefone || null, email: email || null, endereco: endereco || null, cnpj: cnpj || null, observacoes: observacoes || null, ativo: true }
        try {
            if (editingId) {
                await updateSupplier.mutateAsync({ id: editingId, ...payload } as any)
                toast.success('Fornecedor atualizado!')
            } else {
                await createSupplier.mutateAsync(payload as any)
                toast.success('Fornecedor cadastrado!')
            }
            setIsOpen(false); resetForm()
        } catch { toast.error('Erro ao salvar fornecedor') }
    }

    async function handleDelete(id: string) {
        if (confirm('Desativar este fornecedor?')) {
            await deleteSupplier.mutateAsync(id)
            toast.success('Fornecedor desativado')
        }
    }

    if (isLoading) return <LoadingState text="Carregando fornecedores..." />

    return (
        <div className="space-y-4 sm:space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Fornecedores</h1>
                    <p className="text-xs sm:text-sm text-muted-foreground">Gestao de fornecedores de ingredientes</p>
                </div>
                <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm() }}>
                    <DialogTrigger asChild>
                        <Button className="w-full sm:w-auto"><Plus className="mr-2 h-4 w-4" /> Novo Fornecedor</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader><DialogTitle>{editingId ? 'Editar Fornecedor' : 'Novo Fornecedor'}</DialogTitle></DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2"><Label>Nome</Label><Input value={nome} onChange={e => setNome(e.target.value)} required /></div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-2"><Label>Telefone</Label><Input value={telefone} onChange={e => setTelefone(e.target.value)} /></div>
                                <div className="space-y-2"><Label>E-mail</Label><Input type="email" value={email} onChange={e => setEmail(e.target.value)} /></div>
                            </div>
                            <div className="space-y-2"><Label>CNPJ</Label><Input value={cnpj} onChange={e => setCnpj(e.target.value)} placeholder="00.000.000/0001-00" /></div>
                            <div className="space-y-2"><Label>Endereco</Label><Input value={endereco} onChange={e => setEndereco(e.target.value)} /></div>
                            <div className="space-y-2"><Label>Observacoes</Label><Input value={observacoes} onChange={e => setObservacoes(e.target.value)} /></div>
                            <Button type="submit" className="w-full">Salvar</Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar fornecedores..." className="pl-10 h-9 text-sm" />
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {suppliers?.map(s => (
                    <div key={s.id} className="rounded-lg border bg-card p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                                    <Truck className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="font-semibold text-sm">{s.nome}</p>
                                    {s.cnpj && <p className="text-xs text-muted-foreground flex items-center gap-1"><FileText className="h-3 w-3" />{s.cnpj}</p>}
                                </div>
                            </div>
                            <div className="flex gap-1">
                                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(s)}><Edit2 className="h-3 w-3" /></Button>
                                <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(s.id)}><Trash2 className="h-3 w-3" /></Button>
                            </div>
                        </div>
                        <div className="space-y-1">
                            {s.telefone && <p className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="h-3 w-3" />{formatPhone(s.telefone)}</p>}
                            {s.email && <p className="text-xs text-muted-foreground flex items-center gap-1"><Mail className="h-3 w-3" />{s.email}</p>}
                        </div>
                    </div>
                ))}
            </div>

            {!suppliers?.length && (
                <div className="text-center py-12 text-muted-foreground">
                    <Truck className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p>Nenhum fornecedor cadastrado</p>
                </div>
            )}
        </div>
    )
}
