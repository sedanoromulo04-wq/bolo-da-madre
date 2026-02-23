import { useState } from 'react'
import { Plus, Search, UserCog, Phone, Mail, Trash2, Edit2, Shield, X, DollarSign } from 'lucide-react'
import { useEmployees, useCreateEmployee, useUpdateEmployee, useDeleteEmployee } from '@/hooks/useEmployees'
import { formatCurrency, formatPhone } from '@/lib/formatters'
import { PAPEIS_USUARIO } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import type { Funcionario } from '@/types'

const inputCls = 'h-10 w-full rounded-xl border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary'
const labelCls = 'text-xs font-semibold uppercase tracking-wider text-muted-foreground'
const selectCls = 'h-10 w-full rounded-xl border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30'

const roleConfig: Record<string, { label: string; cls: string; bg: string }> = {
    admin: { label: 'Administrador', cls: 'bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400', bg: 'bg-purple-500' },
    caixa: { label: 'Caixa', cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400', bg: 'bg-blue-500' },
    cozinheira: { label: 'Cozinheiro(a)', cls: 'bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400', bg: 'bg-orange-500' },
}

export default function Employees() {
    const [search, setSearch] = useState('')
    const { data: employees = [], isLoading } = useEmployees({ search })
    const createEmployee = useCreateEmployee()
    const updateEmployee = useUpdateEmployee()
    const deleteEmployee = useDeleteEmployee()

    const [isOpen, setIsOpen] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)
    const [nome, setNome] = useState('')
    const [emailField, setEmailField] = useState('')
    const [telefone, setTelefone] = useState('')
    const [papel, setPapel] = useState('caixa')
    const [salario, setSalario] = useState('')

    function resetForm() { setNome(''); setEmailField(''); setTelefone(''); setPapel('caixa'); setSalario(''); setEditingId(null) }

    function handleEdit(f: Funcionario) {
        setNome(f.nome); setEmailField(f.email); setTelefone(f.telefone || '')
        setPapel(f.papel); setSalario(String(f.salario || 0)); setEditingId(f.id); setIsOpen(true)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        const payload = { nome, email: emailField, telefone: telefone || null, papel: papel as any, salario: Number(salario) || 0, ativo: true, user_id: null }
        try {
            if (editingId) { await updateEmployee.mutateAsync({ id: editingId, ...payload } as any); toast.success('Funcionário atualizado!') }
            else { await createEmployee.mutateAsync(payload as any); toast.success('Funcionário cadastrado!') }
            setIsOpen(false); resetForm()
        } catch { toast.error('Erro ao salvar funcionário') }
    }

    async function handleDelete(id: string) {
        if (!confirm('Desativar este funcionário?')) return
        await deleteEmployee.mutateAsync(id); toast.success('Funcionário desativado')
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">Funcionários</h1>
                    <p className="text-sm text-muted-foreground">Gestão da equipe e permissões de acesso</p>
                </div>
                <button onClick={() => { resetForm(); setIsOpen(true) }}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all hover:shadow-md">
                    <Plus size={16} /> Novo Funcionário
                </button>
            </div>

            {/* Search */}
            <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar funcionários..."
                    className="h-10 w-full rounded-xl border bg-background pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>

            {/* Cards */}
            {isLoading ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-44 rounded-2xl border bg-muted animate-pulse" />)}
                </div>
            ) : employees.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 rounded-2xl border border-dashed">
                    <UserCog className="h-12 w-12 text-muted-foreground/30" />
                    <p className="mt-3 text-sm font-medium text-muted-foreground">Nenhum funcionário cadastrado</p>
                    <button onClick={() => { resetForm(); setIsOpen(true) }} className="mt-3 text-sm font-semibold text-primary hover:underline">
                        Cadastrar primeiro funcionário →
                    </button>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {employees.map(f => {
                        const role = roleConfig[f.papel] || roleConfig['caixa']
                        return (
                            <div key={f.id} className="card-hover group rounded-2xl border bg-card p-5 shadow-sm">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-base font-bold text-white', role.bg)}>
                                            {f.nome.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-sm leading-tight">{f.nome}</p>
                                            <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold mt-0.5', role.cls)}>
                                                <Shield size={9} />{role.label}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => handleEdit(f)} className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"><Edit2 size={12} /></button>
                                        <button onClick={() => handleDelete(f.id)} className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"><Trash2 size={12} /></button>
                                    </div>
                                </div>
                                <div className="space-y-1.5">
                                    <p className="text-xs text-muted-foreground flex items-center gap-1.5"><Mail size={10} />{f.email}</p>
                                    {f.telefone && <p className="text-xs text-muted-foreground flex items-center gap-1.5"><Phone size={10} />{formatPhone(f.telefone)}</p>}
                                </div>
                                {f.salario != null && f.salario > 0 && (
                                    <div className="mt-3 pt-3 border-t flex items-center justify-between">
                                        <span className="text-xs text-muted-foreground flex items-center gap-1"><DollarSign size={10} />Salário</span>
                                        <span className="text-sm font-bold text-foreground">{formatCurrency(f.salario)}</span>
                                    </div>
                                )}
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
                            <h2 className="text-lg font-semibold text-foreground">{editingId ? 'Editar Funcionário' : 'Novo Funcionário'}</h2>
                            <button onClick={() => { setIsOpen(false); resetForm() }} className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted"><X size={16} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div className="space-y-1.5">
                                <label className={labelCls}>Nome *</label>
                                <input value={nome} onChange={e => setNome(e.target.value)} required className={inputCls} placeholder="Nome completo" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className={labelCls}>E-mail *</label>
                                    <input type="email" value={emailField} onChange={e => setEmailField(e.target.value)} required className={inputCls} placeholder="email@exemplo.com" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className={labelCls}>Telefone</label>
                                    <input value={telefone} onChange={e => setTelefone(e.target.value)} className={inputCls} placeholder="(11) 99999-9999" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className={labelCls}>Função</label>
                                    <select value={papel} onChange={e => setPapel(e.target.value)} className={selectCls}>
                                        {Object.entries(PAPEIS_USUARIO).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className={labelCls}>Salário (R$)</label>
                                    <input type="number" step="0.01" min="0" value={salario} onChange={e => setSalario(e.target.value)} className={inputCls} placeholder="0,00" />
                                </div>
                            </div>
                            <button type="submit" disabled={createEmployee.isPending || updateEmployee.isPending}
                                className="w-full rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-all">
                                {editingId ? 'Salvar Alterações' : 'Cadastrar Funcionário'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
