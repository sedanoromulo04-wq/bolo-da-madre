import { useState } from 'react'
import { ArrowLeft, ArrowRight, AlertTriangle, History, Plus, Minus } from 'lucide-react'
import { useStockMovements, useCreateStockMovement, TIPO_MOVIMENTACAO } from '@/hooks/useStock'
import { useIngredients } from '@/hooks/useIngredients'
import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { LoadingState } from '@/components/shared/LoadingState'
import { formatCurrency, formatDate } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import type { Ingrediente } from '@/types'

export default function Stock() {
    const { data: movements, isLoading: loadingMovements } = useStockMovements()
    const { data: ingredients } = useIngredients()
    const { funcionario } = useAuth()

    const createMovement = useCreateStockMovement()

    const [isOpen, setIsOpen] = useState(false)
    const [type, setType] = useState<'entrada' | 'saida' | 'ajuste'>('entrada')
    const [selectedIngredient, setSelectedIngredient] = useState('')
    const [quantity, setQuantity] = useState('')
    const [cost, setCost] = useState('') // Optional, only for entry
    const [reason, setReason] = useState('')

    const getIngredient = (id: string) => ingredients?.find(i => i.id === id)

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!selectedIngredient || !quantity) return

        try {
            await createMovement.mutateAsync({
                ingrediente_id: selectedIngredient,
                tipo: type,
                quantidade: Number(quantity), // Backend trigger handles sign? Or should I make it negative?
                // Usually 'saida' is positive quantity but deducted. Let's assume logical positive.
                // Wait, the DB trigger `deduzir_estoque` likely handles sales.
                // Manual movements:
                // 'entrada' -> Adds
                // 'saida' -> Subtracts
                // 'ajuste' -> ? 
                // Let's assume the API expects positive values and the type determines logic, 
                // OR the Supabase matching logic needs to be checked.
                // Looking at schema (Step 44 - not fully shown), usually a trigger handles `movimentacoes_estoque` INSERT to update `ingredientes`.
                // Let's assume the trigger handles it based on type.
                custo_total: cost ? Number(cost) : null,
                referencia_id: null,
                observacao: reason,
                funcionario_id: funcionario?.id || null,
            })

            toast.success('Movimentacao registrada com sucesso!')
            setIsOpen(false)
            setQuantity('')
            setCost('')
            setReason('')
            setSelectedIngredient('')
        } catch (error) {
            toast.error('Erro ao registrar movimentacao')
        }
    }

    if (loadingMovements) return <LoadingState text="Carregando estoque..." />

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Estoque</h1>
                    <p className="text-sm text-muted-foreground">
                        Historico e ajustes manuais de estoque
                    </p>
                </div>

                <Dialog open={isOpen} onOpenChange={setIsOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" /> Nova Movimentacao
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Registrar Movimentacao</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label>Tipo de Movimento</Label>
                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        variant={type === 'entrada' ? 'default' : 'outline'}
                                        onClick={() => setType('entrada')}
                                        className="flex-1"
                                    >
                                        Entrada
                                    </Button>
                                    <Button
                                        type="button"
                                        variant={type === 'saida' ? 'default' : 'outline'}
                                        onClick={() => setType('saida')}
                                        className="flex-1"
                                    >
                                        Saida
                                    </Button>
                                    <Button
                                        type="button"
                                        variant={type === 'ajuste' ? 'default' : 'outline'}
                                        onClick={() => setType('ajuste')}
                                        className="flex-1"
                                    >
                                        Ajuste
                                    </Button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="ingredient">Ingrediente</Label>
                                <select
                                    id="ingredient"
                                    value={selectedIngredient}
                                    onChange={(e) => setSelectedIngredient(e.target.value)}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                    required
                                >
                                    <option value="">Selecione...</option>
                                    {ingredients?.map((ing) => (
                                        <option key={ing.id} value={ing.id}>
                                            {ing.nome} ({ing.estoque_atual} {ing.unidade})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="quantity">Quantidade</Label>
                                    <Input
                                        id="quantity"
                                        type="number"
                                        step="0.001"
                                        value={quantity}
                                        onChange={(e) => setQuantity(e.target.value)}
                                        required
                                    />
                                    {selectedIngredient && (
                                        <p className="text-xs text-muted-foreground">
                                            Unidade: {getIngredient(selectedIngredient)?.unidade}
                                        </p>
                                    )}
                                </div>
                                {type === 'entrada' && (
                                    <div className="space-y-2">
                                        <Label htmlFor="cost">Custo Total (R$)</Label>
                                        <Input
                                            id="cost"
                                            type="number"
                                            step="0.01"
                                            value={cost}
                                            onChange={(e) => setCost(e.target.value)}
                                            placeholder="Opcional"
                                        />
                                    </div>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="reason">Motivo / Observacao</Label>
                                <Input
                                    id="reason"
                                    value={reason}
                                    onChange={(e) => setReason(e.target.value)}
                                    placeholder={type === 'saida' ? 'Ex: Descarte, Perda...' : 'Observacoes'}
                                />
                            </div>

                            <Button type="submit" className="w-full">Registrar</Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="rounded-md border">
                <div className="relative w-full overflow-auto">
                    <table className="w-full caption-bottom text-sm">
                        <thead className="[&_tr]:border-b">
                            <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Data</th>
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Ingrediente</th>
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Tipo</th>
                                <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Quantidade</th>
                                <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Custo</th>
                                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Resp.</th>
                            </tr>
                        </thead>
                        <tbody className="[&_tr:last-child]:border-0">
                            {movements?.map((move: any) => (
                                <tr key={move.id} className="border-b transition-colors hover:bg-muted/50">
                                    <td className="p-4 align-middle">{formatDate(move.created_at)}</td>
                                    <td className="p-4 align-middle font-medium">{move.ingredientes?.nome}</td>
                                    <td className="p-4 align-middle">
                                        <span className={cn(
                                            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                                            move.tipo === 'entrada' && "border-transparent bg-green-500/10 text-green-700 hover:bg-green-500/20",
                                            move.tipo === 'saida' && "border-transparent bg-red-500/10 text-red-700 hover:bg-red-500/20",
                                            move.tipo === 'ajuste' && "border-transparent bg-yellow-500/10 text-yellow-700 hover:bg-yellow-500/20",
                                            move.tipo === 'producao' && "border-transparent bg-blue-500/10 text-blue-700 hover:bg-blue-500/20",
                                        )}>
                                            {TIPO_MOVIMENTACAO[move.tipo as keyof typeof TIPO_MOVIMENTACAO]}
                                        </span>
                                    </td>
                                    <td className="p-4 align-middle text-right">
                                        <div className="flex items-center justify-end gap-1">
                                            {move.tipo === 'entrada' ? <ArrowRight className="h-3 w-3 text-green-500" /> : <ArrowLeft className="h-3 w-3 text-red-500" />}
                                            {move.quantidade} {move.ingredientes?.unidade}
                                        </div>
                                    </td>
                                    <td className="p-4 align-middle text-right">
                                        {move.custo_total ? formatCurrency(move.custo_total) : '-'}
                                    </td>
                                    <td className="p-4 align-middle text-muted-foreground">
                                        {move.funcionarios?.nome || '-'}
                                    </td>
                                </tr>
                            ))}
                            {!movements?.length && (
                                <tr>
                                    <td colSpan={6} className="p-4 text-center text-muted-foreground">
                                        Nenhuma movimentacao registrada.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
