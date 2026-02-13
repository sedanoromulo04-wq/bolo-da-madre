import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Package } from 'lucide-react'
import { useProducts } from '@/hooks/useProducts'
import { EmptyState } from '@/components/shared/EmptyState'
import { LoadingState } from '@/components/shared/LoadingState'
import { formatCurrency, formatPercent } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import type { ProdutoComCategoria } from '@/types'

// ---------------------------------------------------------------------------
// Mock Data
// ---------------------------------------------------------------------------

const MOCK_PRODUCTS: ProdutoComCategoria[] = [
  { id: '1', nome: 'Bolo de Chocolate', descricao: 'Bolo de chocolate com cobertura', categoria_id: '1', preco: 89.9, custo_estimado: 32, margem_lucro: 64.4, tamanho: 'Grande', peso_kg: 1.5, foto_url: null, ativo: true, created_at: '', updated_at: '', categorias: { nome: 'Bolos' } },
  { id: '2', nome: 'Bolo Red Velvet', descricao: 'Red Velvet com cream cheese', categoria_id: '1', preco: 110, custo_estimado: 45, margem_lucro: 59.1, tamanho: 'Grande', peso_kg: 1.8, foto_url: null, ativo: true, created_at: '', updated_at: '', categorias: { nome: 'Bolos' } },
  { id: '3', nome: 'Bolo de Cenoura', descricao: 'Cenoura com cobertura de chocolate', categoria_id: '1', preco: 75, custo_estimado: 25, margem_lucro: 66.7, tamanho: 'Medio', peso_kg: 1.2, foto_url: null, ativo: true, created_at: '', updated_at: '', categorias: { nome: 'Bolos' } },
  { id: '4', nome: 'Bolo de Morango', descricao: 'Bolo com morangos frescos', categoria_id: '1', preco: 120, custo_estimado: 55, margem_lucro: 54.2, tamanho: 'Grande', peso_kg: 1.6, foto_url: null, ativo: true, created_at: '', updated_at: '', categorias: { nome: 'Bolos' } },
  { id: '5', nome: 'Cupcake Baunilha', descricao: 'Cupcake com cobertura de baunilha', categoria_id: '2', preco: 12, custo_estimado: 4, margem_lucro: 66.7, tamanho: 'Individual', peso_kg: 0.1, foto_url: null, ativo: true, created_at: '', updated_at: '', categorias: { nome: 'Cupcakes' } },
  { id: '6', nome: 'Torta de Limao', descricao: 'Torta de limao com merengue', categoria_id: '3', preco: 95, custo_estimado: 38, margem_lucro: 60, tamanho: 'Grande', peso_kg: 1.3, foto_url: null, ativo: true, created_at: '', updated_at: '', categorias: { nome: 'Tortas' } },
]

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function Products() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')

  const { data: productsData, isLoading } = useProducts({ search })
  const products = productsData ?? MOCK_PRODUCTS

  const filtered = products.filter((p) =>
    p.nome.toLowerCase().includes(search.toLowerCase()) ||
    (p.categorias?.nome ?? '').toLowerCase().includes(search.toLowerCase())
  )

  if (isLoading) {
    return <LoadingState text="Carregando produtos..." />
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Produtos</h1>
          <p className="text-sm text-muted-foreground">
            Gerencie seu catalogo de produtos
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/produtos/novo')}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <Plus className="h-4 w-4" />
          Novo Produto
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar produto ou categoria..."
          className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        />
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title="Nenhum produto encontrado"
          description="Adicione seu primeiro produto ao catalogo."
          actionLabel="Novo Produto"
          onAction={() => navigate('/produtos/novo')}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((product) => (
            <div
              key={product.id}
              onClick={() => navigate(`/produtos/${product.id}`)}
              className="cursor-pointer rounded-xl border bg-card shadow-sm transition-all hover:shadow-md hover:border-primary/30"
            >
              {/* Photo */}
              <div className="flex h-40 items-center justify-center rounded-t-xl bg-muted">
                {product.foto_url ? (
                  <img
                    src={product.foto_url}
                    alt={product.nome}
                    className="h-full w-full rounded-t-xl object-cover"
                  />
                ) : (
                  <Package className="h-12 w-12 text-muted-foreground/50" />
                )}
              </div>

              {/* Info */}
              <div className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-card-foreground line-clamp-1">
                    {product.nome}
                  </h3>
                </div>

                {product.categorias && (
                  <span className="inline-flex rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                    {product.categorias.nome}
                  </span>
                )}

                <div className="flex items-center justify-between pt-1">
                  <span className="text-lg font-bold text-primary">
                    {formatCurrency(product.preco)}
                  </span>
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-xs font-medium',
                      product.margem_lucro >= 50
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        : product.margem_lucro >= 30
                        ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                        : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                    )}
                  >
                    {formatPercent(product.margem_lucro)} margem
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
