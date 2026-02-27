import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save, Trash2, Plus } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useProduct, useCreateProduct, useUpdateProduct } from '@/hooks/useProducts'
import { useCategories } from '@/hooks/useCategories'
import { useRecipesByProduct, useCreateRecipeItem, useDeleteRecipeItem } from '@/hooks/useRecipes'
import { useIngredients } from '@/hooks/useIngredients'
import { ImageUpload } from '@/components/shared/ImageUpload'
import { LoadingState } from '@/components/shared/LoadingState'
import { formatCurrency } from '@/lib/formatters'
import { UNIDADES_MEDIDA, type UnidadeMedida } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { toast } from 'sonner'

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface FormData {
  nome: string
  descricao: string
  categoria_id: string
  preco: string
  tamanho: string
  peso_kg: string
  foto_url: string
}

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isNew = id === 'novo'

  const { data: product, isLoading: loadingProduct } = useProduct(isNew ? undefined : id)
  const { data: categoriesData } = useCategories()
  const { data: recipeData } = useRecipesByProduct(isNew ? undefined : id)
  const { data: ingredientsData } = useIngredients()

  const createProduct = useCreateProduct()
  const updateProduct = useUpdateProduct()
  const addIngredient = useCreateRecipeItem()
  const removeIngredient = useDeleteRecipeItem()

  const categories = categoriesData ?? []
  const recipe = recipeData ?? []
  const ingredients = ingredientsData ?? []

  const [form, setForm] = useState<FormData>({
    nome: product?.nome ?? '',
    descricao: product?.descricao ?? '',
    categoria_id: product?.categoria_id ?? '',
    preco: product?.preco?.toString() ?? '',
    tamanho: product?.tamanho ?? '',
    peso_kg: product?.peso_kg?.toString() ?? '',
    foto_url: product?.foto_url ?? '',
  })

  // Recipe Form State
  const [isRecipeDialogOpen, setIsRecipeDialogOpen] = useState(false)
  const [selectedIngredient, setSelectedIngredient] = useState('')
  const [quantity, setQuantity] = useState('')
  const [unit, setUnit] = useState('kg')

  const [activeTab, setActiveTab] = useState<'info' | 'receita'>('info')

  // Update form when product loads
  if (product && form.nome === '' && !isNew) {
    setForm({
      nome: product.nome,
      descricao: product.descricao ?? '',
      categoria_id: product.categoria_id ?? '',
      preco: product.preco.toString(),
      tamanho: product.tamanho ?? '',
      peso_kg: product.peso_kg?.toString() ?? '',
      foto_url: product.foto_url ?? '',
    })
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSave = async () => {
    const payload = {
      nome: form.nome,
      descricao: form.descricao || null,
      categoria_id: form.categoria_id || null,
      preco: parseFloat(form.preco) || 0,
      custo_estimado: 0,
      margem_lucro: 0,
      tamanho: form.tamanho || null,
      peso_kg: form.peso_kg ? parseFloat(form.peso_kg) : null,
      foto_url: form.foto_url || null,
      ativo: true,
    }

    try {
      if (isNew) {
        await createProduct.mutateAsync(payload)
      } else if (id) {
        await updateProduct.mutateAsync({ id, ...payload })
      }
      toast.success('Produto salvo com sucesso!')
      if (isNew) navigate('/produtos')
    } catch {
      toast.error('Erro ao salvar produto')
    }
  }

  const handleAddIngredient = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!id || !selectedIngredient || !quantity) return

    try {
      await addIngredient.mutateAsync({
        produto_id: id,
        ingrediente_id: selectedIngredient,
        quantidade: Number(quantity),
        unidade: unit as any
      })
      toast.success('Ingrediente adicionado')
      setIsRecipeDialogOpen(false)
      setSelectedIngredient('')
      setQuantity('')
      setUnit('kg')
    } catch (error) {
      toast.error('Erro ao adicionar ingrediente')
    }
  }

  const handleRemoveIngredient = async (itemId: string) => {
    if (confirm('Remover este ingrediente da receita?')) {
      try {
        await removeIngredient.mutateAsync(itemId)
        toast.success('Ingrediente removido')
      } catch {
        toast.error('Erro ao remover ingrediente')
      }
    }
  }

  const totalRecipeCost = recipe.reduce(
    (sum, item) => sum + item.quantidade * item.ingredientes.custo_unitario,
    0
  )

  if (!isNew && loadingProduct) {
    return <LoadingState text="Carregando produto..." />
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate('/produtos')}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border bg-background transition-colors hover:bg-muted"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {isNew ? 'Novo Produto' : 'Editar Produto'}
          </h1>
          {!isNew && product && (
            <p className="text-sm text-muted-foreground">{product.nome}</p>
          )}
        </div>
      </div>

      {/* Tabs (only show recipe tab when editing) */}
      {!isNew && (
        <div className="flex gap-1 border-b">
          <button
            type="button"
            onClick={() => setActiveTab('info')}
            className={cn(
              'px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px',
              activeTab === 'info'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            )}
          >
            Informacoes
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('receita')}
            className={cn(
              'px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px',
              activeTab === 'receita'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            )}
          >
            Receita
          </button>
        </div>
      )}

      {/* Info Tab */}
      {(activeTab === 'info' || isNew) && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Image */}
          <div className="lg:col-span-1">
            <Label className="mb-2 block">Foto do Produto</Label>
            <ImageUpload
              value={form.foto_url}
              onChange={async (file: File) => {
                const ext = file.name.split('.').pop()
                const path = `produtos/${Date.now()}.${ext}`
                const { data: uploadData, error: uploadError } = await supabase.storage
                  .from('produto-fotos')
                  .upload(path, file, { contentType: file.type, upsert: true })
                if (uploadError) {
                  toast.error('Erro ao enviar imagem. Verifique se o bucket "produto-fotos" existe no Supabase.')
                  return
                }
                const { data: { publicUrl } } = supabase.storage
                  .from('produto-fotos')
                  .getPublicUrl(uploadData.path)
                setForm(f => ({ ...f, foto_url: publicUrl }))
              }}
            />
          </div>

          {/* Form */}
          <div className="space-y-4 lg:col-span-2">
            <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
              <div>
                <Label htmlFor="nome">Nome *</Label>
                <Input
                  id="nome"
                  name="nome"
                  value={form.nome}
                  onChange={handleChange}
                  placeholder="Ex: Bolo de Chocolate"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="descricao">Descricao</Label>
                <textarea
                  id="descricao"
                  name="descricao"
                  value={form.descricao}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Descreva o produto..."
                  className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                />
              </div>

              <div>
                <Label htmlFor="categoria_id">Categoria</Label>
                <select
                  id="categoria_id"
                  name="categoria_id"
                  value={form.categoria_id}
                  onChange={handleChange}
                  className="mt-1 h-10 w-full rounded-md border bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="">Selecione uma categoria</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <Label htmlFor="preco">Preco (R$) *</Label>
                  <Input
                    id="preco"
                    name="preco"
                    type="number"
                    step="0.01"
                    value={form.preco}
                    onChange={handleChange}
                    placeholder="0,00"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="tamanho">Tamanho</Label>
                  <Input
                    id="tamanho"
                    name="tamanho"
                    value={form.tamanho}
                    onChange={handleChange}
                    placeholder="Ex: Grande"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="peso_kg">Peso (kg)</Label>
                  <Input
                    id="peso_kg"
                    name="peso_kg"
                    type="number"
                    step="0.1"
                    value={form.peso_kg}
                    onChange={handleChange}
                    placeholder="0.0"
                    className="mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                type="button"
                onClick={handleSave}
                disabled={createProduct.isPending || updateProduct.isPending}
              >
                <Save className="mr-2 h-4 w-4" />
                {isNew ? 'Criar Produto' : 'Salvar Alteracoes'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/produtos')}
              >
                Cancelar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Recipe Tab */}
      {activeTab === 'receita' && !isNew && (
        <div className="space-y-4">
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-card-foreground">Ingredientes da Receita</h3>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Custo Total</p>
                  <p className="text-xl font-bold text-primary">{formatCurrency(totalRecipeCost)}</p>
                </div>

                <Dialog open={isRecipeDialogOpen} onOpenChange={setIsRecipeDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Plus className="mr-2 h-4 w-4" /> Adicionar
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Adicionar Ingrediente</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleAddIngredient} className="space-y-4">
                      <div>
                        <Label htmlFor="ingredient">Ingrediente</Label>
                        <select
                          id="ingredient"
                          value={selectedIngredient}
                          onChange={(e) => {
                            setSelectedIngredient(e.target.value)
                            const ing = ingredients.find(i => i.id === e.target.value)
                            if (ing) setUnit(ing.unidade)
                          }}
                          className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                          required
                        >
                          <option value="">Selecione...</option>
                          {ingredients.map((ing) => (
                            <option key={ing.id} value={ing.id}>
                              {ing.nome} ({formatCurrency(ing.custo_unitario)}/{ing.unidade})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="quantity">Quantidade</Label>
                          <Input
                            id="quantity"
                            type="number"
                            step="0.001"
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)}
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="unit">Unidade</Label>
                          <Input
                            id="unit"
                            value={UNIDADES_MEDIDA[unit as UnidadeMedida] || unit}
                            disabled
                            className="bg-muted"
                          />
                        </div>
                      </div>
                      <Button type="submit" className="w-full">Adicionar</Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Ingrediente</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Quantidade</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Unidade</th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">Custo Unit.</th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">Custo Total</th>
                    <th className="px-4 py-3 text-right font-medium text-muted-foreground">Acoes</th>
                  </tr>
                </thead>
                <tbody>
                  {recipe.map((item) => (
                    <tr key={item.id} className="border-b transition-colors hover:bg-muted/50">
                      <td className="px-4 py-3 font-medium text-foreground">{item.ingredientes.nome}</td>
                      <td className="px-4 py-3 text-muted-foreground">{item.quantidade}</td>
                      <td className="px-4 py-3 text-muted-foreground">{UNIDADES_MEDIDA[item.unidade as UnidadeMedida]}</td>
                      <td className="px-4 py-3 text-right text-muted-foreground">
                        {formatCurrency(item.ingredientes.custo_unitario)}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-foreground">
                        {formatCurrency(item.quantidade * item.ingredientes.custo_unitario)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveIngredient(item.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-destructive transition-colors hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {recipe.length === 0 && (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Nenhum ingrediente adicionado a receita.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
