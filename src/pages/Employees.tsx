import { useState } from 'react'
import { Plus, Search, UserCog, Phone, Mail, Trash2, Edit2, Shield } from 'lucide-react'
import { useEmployees, useCreateEmployee, useUpdateEmployee, useDeleteEmployee } from '@/hooks/useEmployees'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { LoadingState } from '@/components/shared/LoadingState'
import { formatCurrency, formatPhone } from '@/lib/formatters'
import { PAPEIS_USUARIO } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import type { Funcionario } from '@/types'

export default function Employees() {
    const [search, setSearch] = useState('')
    const { data: employees, isLoading } = useEmployees({ search })
    const createEmployee = useCreateEmployee()
    const updateEmployee = useUpdateEmployee()
    const deleteEmployee = useDeleteEmployee()

    const [isOpen, setIsOpen] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)
    const [nome, setNome] = useState('')
    const [emailField, setEmailField] = useState('')
    const [telefone, setTelefone] = useState('')
    const [papel, setPapel] = useState<string>('caixa')
    const [salario, setSalario] = useState('')

    function resetForm() {
        setNome(''); setEmailField(''); setTelefone(''); setPapel('caixa'); setSalario(''); setEditingId(null)
    }

    function handleEdit(f: Funcionario) {
        setNome(f.nome); setEmailField(f.email); setTelefone(f.telefone || ''); setPapel(f.papel); setSalario(String(f.salario || 0)); setEditingId(f.id); setIsOpen(true)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        const payload = { nome, email: emailField, telefone: telefone || null, papel: papel as any, salario: Number(salario) || 0, ativo: true, user_id: null }
        try {
            if (editingId) {
                await updateEmployee.mutateAsync({ id: editingId, ...payload } as any)
                toast.success('Funcionario atualizado!')
            } else {
                await createEmployee.mutateAsync(payload as any)
                toast.success('Funcionario cadastrado!')
            }
            setIsOpen(false); resetForm()
        } catch { toast.error('Erro ao salvar funcionario') }
    }

    async function handleDelete(id: string) {
        if (confirm('Desativar este funcionario?')) {
            await deleteEmployee.mutateAsync(id)
            toast.success('Funcionario desativado')
        }
    }

    const roleColors: Record<string, string> = {
        admin: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
        caixa: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
        cozinheira: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    }

    if (isLoading) return <LoadingState text="Carregando funcionarios..." />

    return (
        <div className="space-y-4 sm:space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Funcionarios</h1>
                    <p className="text-xs sm:text-sm text-muted-foreground">Gestao da equipe e permissoes</p>
                </div>
                <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm() }}>
                    <DialogTrigger asChild>
                        <Button className="w-full sm:w-auto"><Plus className="mr-2 h-4 w-4" /> Novo Funcionario</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader><DialogTitle>{editingId ? 'Editar Funcionario' : 'Novo Funcionario'}</DialogTitle></DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2"><Label>Nome</Label><Input value={nome} onChange={e => setNome(e.target.value)} required /></div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-2"><Label>E-mail</Label><Input type="email" value={emailField} onChange={e => setEmailField(e.target.value)} required /></div>
                                <div className="space-y-2"><Label>Telefone</Label><Input value={telefone} onChange={e => setTelefone(e.target.value)} /></div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-2">
                                    <Label>Funcao</Label>
                                    <select value={papel} onChange={e => setPapel(e.target.value)} className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm">
                                        {Object.entries(PAPEIS_USUARIO).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-2"><Label>Salario</Label><Input type="number" step="0.01" value={salario} onChange={e => setSalario(e.target.value)} /></div>
                            </div>
                            <Button type="submit" className="w-full">Salvar</Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar funcionarios..." className="pl-10 h-9 text-sm" />
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {employees?.map(f => (
                    <div key={f.id} className="rounded-lg border bg-card p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">
                                    {f.nome.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <p className="font-semibold text-sm">{f.nome}</p>
                                    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium", roleColors[f.papel] || '')}>
                                        <Shield className="h-2.5 w-2.5" />{PAPEIS_USUARIO[f.papel as keyof typeof PAPEIS_USUARIO]?.label}
                                    </span>
                                </div>
                            </div>
                            <div className="flex gap-1">
                                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(f)}><Edit2 className="h-3 w-3" /></Button>
                                <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(f.id)}><Trash2 className="h-3 w-3" /></Button>
                            </div>
                        </div>
                        <div className="space-y-1">
                            <p className="text-xs text-muted-foreground flex items-center gap-1"><Mail className="h-3 w-3" />{f.email}</p>
                            {f.telefone && <p className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="h-3 w-3" />{formatPhone(f.telefone)}</p>}
                        </div>
                        {f.salario && f.salario > 0 && (
                            <div className="mt-3 pt-3 border-t text-xs text-muted-foreground flex justify-between">
                                <span>Salario</span>
                                <span className="font-medium text-foreground">{formatCurrency(f.salario)}</span>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {!employees?.length && (
                <div className="text-center py-12 text-muted-foreground">
                    <UserCog className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p>Nenhum funcionario cadastrado</p>
                </div>
            )}
        </div>
    )
}
