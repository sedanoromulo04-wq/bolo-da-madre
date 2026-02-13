import { useState } from 'react'
import { Plus, Search, Package, Trash2, Edit2 } from 'lucide-react'
import { useIngredients, useCreateIngredient, useUpdateIngredient, useDeleteIngredient } from '@/hooks/useIngredients'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { formatCurrency } from '@/lib/formatters'
import { LoadingState } from '@/components/shared/LoadingState'
import { EmptyState } from '@/components/shared/EmptyState'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import type { Ingrediente } from '@/types'

export default function Ingredients() {
    const [search, setSearch] = useState('')
    const [isOpen, setIsOpen] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)

    // Form State
    const [nome, setNome] = useState('')
    const [unidade, setUnidade] = useState('kg')
    const [custo, setCusto] = useState('')
    const [estoqueMin, setEstoqueMin] = useState('')
    const [estoqueAtual, setEstoqueAtual] = useState('')

    const { data: ingredients, isLoading } = useIngredients({ search })
    const createMutation = useCreateIngredient()
    const updateMutation = useUpdateIngredient()
    const deleteMutation = useDeleteIngredient()

    function resetForm() {
        setNome('')
        setUnidade('kg')
        setCusto('')
        setEstoqueMin('')
        setEstoqueAtual('')
        setEditingId(null)
    }

    function handleEdit(ing: Ingrediente) {
        setNome(ing.nome)
        setUnidade(ing.unidade)
        setCusto(String(ing.custo_unitario))
        setEstoqueMin(String(ing.estoque_minimo || 0))
        setEstoqueAtual(String(ing.estoque_atual || 0))
        setEditingId(ing.id)
        setIsOpen(true)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()

        try {
            if (editingId) {
                await updateMutation.mutateAsync({
                    id: editingId,
                    nome,
                    unidade: unidade as any,
                    custo_unitario: Number(custo),
                    estoque_minimo: Number(estoqueMin),
                    estoque_atual: Number(estoqueAtual),
                })
                toast.success('Ingrediente atualizado com sucesso!')
            } else {
                await createMutation.mutateAsync({
                    nome,
                    unidade: unidade as any,
                    custo_unitario: Number(custo),
                    estoque_minimo: Number(estoqueMin),
                    estoque_atual: Number(estoqueAtual),
                    ativo: true,
                    fornecedor_id: null // TODO: Implementar seleção de fornecedor
                })
                toast.success('Ingrediente criado com sucesso!')
            }
            setIsOpen(false)
            resetForm()
        } catch (error) {
            toast.error('Erro ao salvar ingrediente')
        }
    }

    async function handleDelete(id: string) {
        if (confirm('Tem certeza que deseja excluir este ingrediente?')) {
            await deleteMutation.mutateAsync(id)
            toast.success('Ingrediente removido')
        }
    }

    if (isLoading) return <LoadingState text="Carregando ingredientes..." />

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Ingredientes</h1>
                    <p className="text-sm text-muted-foreground">
                        Gerencie os insumos para suas receitas
                    </p>
                </div>

                <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" /> Novo Ingrediente
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingId ? 'Editar Ingrediente' : 'Novo Ingrediente'}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="nome">Nome</Label>
                                <Input id="nome" value={nome} onChange={e => setNome(e.target.value)} required />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="unidade">Unidade</Label>
                                    <select
                                        id="unidade"
                                        value={unidade}
                                        onChange={e => setUnidade(e.target.value)}
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                    >
                                        <option value="kg">Quilograma (kg)</option>
                                        <option value="g">Grama (g)</option>
                                        <option value="l">Litro (L)</option>
                                        <option value="ml">Mililitro (ml)</option>
                                        <option value="unidade">Unidade (un)</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="custo">Custo Unitário</Label>
                                    <Input
                                        id="custo"
                                        type="number"
                                        step="0.01"
                                        value={custo}
                                        onChange={e => setCusto(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="estoqueAtual">Estoque Atual</Label>
                                    <Input
                                        id="estoqueAtual"
                                        type="number"
                                        step="0.001"
                                        value={estoqueAtual}
                                        onChange={e => setEstoqueAtual(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="estoqueMin">Estoque Mínimo</Label>
                                    <Input
                                        id="estoqueMin"
                                        type="number"
                                        step="0.001"
                                        value={estoqueMin}
                                        onChange={e => setEstoqueMin(e.target.value)}
                                    />
                                </div>
                            </div>

                            <Button type="submit" className="w-full">
                                {createMutation.isPending || updateMutation.isPending ? 'Salvando...' : 'Salvar'}
                            </Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="flex items-center space-x-2">
                <Search className="h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Buscar ingredientes..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="max-w-sm"
                />
            </div>

            {!ingredients?.length ? (
                <EmptyState
                    icon={Package}
                    title="Nenhum ingrediente"
                    description="Cadastre os ingredientes para usar nas receitas."
                    actionLabel="Cadastrar Agora"
                    onAction={() => setIsOpen(true)}
                />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {ingredients.map(ing => (
                        <Card key={ing.id} className="p-4 flex flex-col justify-between hover:border-primary/50 transition-colors">
                            <div>
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-semibold text-lg">{ing.nome}</h3>
                                    <div className="flex gap-1">
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleEdit(ing)}>
                                            <Edit2 className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive/70 hover:text-destructive" onClick={() => handleDelete(ing.id)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                                <div className="text-sm text-muted-foreground space-y-1">
                                    <p>Custo: <span className="font-medium text-foreground">{formatCurrency(ing.custo_unitario)}</span> / {ing.unidade}</p>
                                    <p>Estoque: <span className={cn("font-medium", (ing.estoque_atual || 0) < (ing.estoque_minimo || 0) ? "text-red-500" : "text-green-600")}>
                                        {ing.estoque_atual} {ing.unidade}
                                    </span></p>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )
}
