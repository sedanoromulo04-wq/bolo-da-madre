import { useState } from 'react'
import { Plus, Search, TrendingUp, TrendingDown, DollarSign, Calendar as CalendarIcon, Filter, Trash2, Edit2 } from 'lucide-react'
import { useFinanceTransactions, useCreateTransaction, useUpdateTransaction, useDeleteTransaction, CATEGORIAS_FINANCEIRAS } from '@/hooks/useFinance'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { LoadingState } from '@/components/shared/LoadingState'
import { formatCurrency, formatDate } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import type { LancamentoFinanceiro } from '@/types'

export default function Finance() {
    const [isOpen, setIsOpen] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)

    // Form State
    const [descricao, setDescricao] = useState('')
    const [valor, setValor] = useState('')
    const [tipo, setTipo] = useState<'receita' | 'despesa'>('receita')
    const [categoria, setCategoria] = useState('')
    const [dataLancamento, setDataLancamento] = useState(new Date().toISOString().split('T')[0])
    const [pago, setPago] = useState(true)

    const { data: transactions, isLoading } = useFinanceTransactions()
    const createMutation = useCreateTransaction()
    const updateMutation = useUpdateTransaction()
    const deleteMutation = useDeleteTransaction()

    const summary = transactions?.reduce((acc, curr) => {
        if (curr.tipo === 'receita') {
            acc.receitas += curr.valor
            if (curr.pago) acc.saldo += curr.valor
        } else {
            acc.despesas += curr.valor
            if (curr.pago) acc.saldo -= curr.valor
        }
        return acc
    }, { receitas: 0, despesas: 0, saldo: 0 }) || { receitas: 0, despesas: 0, saldo: 0 }

    function resetForm() {
        setDescricao('')
        setValor('')
        setTipo('receita')
        setCategoria('')
        setDataLancamento(new Date().toISOString().split('T')[0])
        setPago(true)
        setEditingId(null)
    }

    function handleEdit(item: LancamentoFinanceiro) {
        setDescricao(item.descricao)
        setValor(String(item.valor))
        setTipo(item.tipo)
        setCategoria(item.categoria)
        setDataLancamento(item.data_lancamento.split('T')[0])
        setPago(item.pago)
        setEditingId(item.id)
        setIsOpen(true)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()

        try {
            const payload = {
                descricao,
                valor: Number(valor),
                tipo,
                categoria,
                data_lancamento: dataLancamento,
                pago,
                data_pagamento: pago ? dataLancamento : null,
                referencia_id: null,
                observacoes: null
            }

            if (editingId) {
                await updateMutation.mutateAsync({ id: editingId, ...payload })
                toast.success('Lancamento atualizado!')
            } else {
                await createMutation.mutateAsync(payload)
                toast.success('Lancamento criado!')
            }
            setIsOpen(false)
            resetForm()
        } catch (error) {
            toast.error('Erro ao salvar lancamento')
        }
    }

    async function handleDelete(id: string) {
        if (confirm('Tem certeza que deseja excluir este lancamento?')) {
            await deleteMutation.mutateAsync(id)
            toast.success('Lancamento removido')
        }
    }

    if (isLoading) return <LoadingState text="Carregando financas..." />

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Financeiro</h1>
                    <p className="text-sm text-muted-foreground">
                        Gestao de receitas e despesas
                    </p>
                </div>

                <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" /> Novo Lancamento
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingId ? 'Editar Lancamento' : 'Novo Lancamento'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="flex gap-4">
                                <Button
                                    type="button"
                                    variant={tipo === 'receita' ? 'default' : 'outline'}
                                    onClick={() => setTipo('receita')}
                                    className={cn("flex-1", tipo === 'receita' && "bg-green-600 hover:bg-green-700")}
                                >
                                    Receita
                                </Button>
                                <Button
                                    type="button"
                                    variant={tipo === 'despesa' ? 'default' : 'outline'}
                                    onClick={() => setTipo('despesa')}
                                    className={cn("flex-1", tipo === 'despesa' && "bg-red-600 hover:bg-red-700")}
                                >
                                    Despesa
                                </Button>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="descricao">Descricao</Label>
                                <Input id="descricao" value={descricao} onChange={e => setDescricao(e.target.value)} required />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="valor">Valor</Label>
                                    <Input
                                        id="valor"
                                        type="number"
                                        step="0.01"
                                        value={valor}
                                        onChange={e => setValor(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="data">Data</Label>
                                    <Input
                                        id="data"
                                        type="date"
                                        value={dataLancamento}
                                        onChange={e => setDataLancamento(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="categoria">Categoria</Label>
                                <select
                                    id="categoria"
                                    value={categoria}
                                    onChange={e => setCategoria(e.target.value)}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                    required
                                >
                                    <option value="">Selecione...</option>
                                    {Object.entries(CATEGORIAS_FINANCEIRAS).map(([key, label]) => (
                                        <option key={key} value={key}>{label}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    id="pago"
                                    checked={pago}
                                    onChange={e => setPago(e.target.checked)}
                                    className="h-4 w-4 rounded border-primary text-primary focus:ring-primary"
                                />
                                <Label htmlFor="pago">Ja foi pago/recebido?</Label>
                            </div>

                            <Button type="submit" className="w-full">Salvar</Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Receitas Totais</CardTitle>
                        <TrendingUp className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(summary.receitas)}</div>
                        <p className="text-xs text-muted-foreground">+20.1% em relacao ao mes anterior</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Despesas Totais</CardTitle>
                        <TrendingDown className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(summary.despesas)}</div>
                        <p className="text-xs text-muted-foreground">+4% em relacao ao mes anterior</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Saldo em Caixa</CardTitle>
                        <DollarSign className="h-4 w-4 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatCurrency(summary.saldo)}</div>
                        <p className="text-xs text-muted-foreground">Disponivel</p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Transacoes Recentes</CardTitle>
                    <CardDescription>Ultimos lancamentos financeiros.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {transactions?.map((item) => (
                            <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className={cn("p-2 rounded-full", item.tipo === 'receita' ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700")}>
                                        {item.tipo === 'receita' ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                                    </div>
                                    <div>
                                        <p className="font-medium text-sm">{item.descricao}</p>
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                            <span>{CATEGORIAS_FINANCEIRAS[item.categoria as keyof typeof CATEGORIAS_FINANCEIRAS] || item.categoria}</span>
                                            <span>•</span>
                                            <span>{formatDate(item.data_lancamento)}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="text-right">
                                        <p className={cn("font-bold", item.tipo === 'receita' ? "text-green-600" : "text-red-600")}>
                                            {item.tipo === 'despesa' ? '-' : '+'}{formatCurrency(item.valor)}
                                        </p>
                                        <p className="text-xs text-muted-foreground">{item.pago ? 'Pago' : 'Pendente'}</p>
                                    </div>
                                    <div className="flex gap-1">
                                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(item)}>
                                            <Edit2 className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(item.id)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {!transactions?.length && (
                            <p className="text-center text-muted-foreground py-8">Nenhuma transacao encontrada.</p>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
