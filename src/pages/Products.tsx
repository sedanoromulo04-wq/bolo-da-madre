import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Package, CakeSlice } from 'lucide-react'
import { useProducts } from '@/hooks/useProducts'
import { EmptyState } from '@/components/shared/EmptyState'
import { LoadingState } from '@/components/shared/LoadingState'
import { formatCurrency } from '@/lib/formatters'

export default function Products() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')

  const { data: productsData, isLoading } = useProducts({ search })
  const products = productsData ?? []

  const filtered = products.filter((p) =>
    p.nome.toLowerCase().includes(search.toLowerCase()) ||
    (p.categorias?.nome ?? '').toLowerCase().includes(search.toLowerCase())
  )

  if (isLoading) {
    return <LoadingState text="Carregando produtos..." />
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Produtos</h1>
          <p className="text-sm text-muted-foreground">
            Gerencie seu catálogo de produtos e estoque em tempo real.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/produtos/novo')}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:shadow-md"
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
          className="h-10 w-full rounded-xl border bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        />
      </div>

      {/* Product Grid — Stitch style cards */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title="Nenhum produto encontrado"
          description="Adicione seu primeiro produto ao catálogo."
          actionLabel="Novo Produto"
          onAction={() => navigate('/produtos/novo')}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((product) => (
              <div
                key={product.id}
                onClick={() => navigate(`/produtos/${product.id}`)}
                className="group cursor-pointer rounded-2xl border bg-card shadow-sm transition-all hover:shadow-lg hover:-translate-y-1 hover:border-primary/30 overflow-hidden"
              >
                {/* Photo */}
                <div className="flex h-48 items-center justify-center bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20">
                  {product.foto_url ? (
                    <img
                      src={product.foto_url}
                      alt={product.nome}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <CakeSlice className="h-16 w-16 text-amber-300/60" />
                  )}
                </div>

                {/* Info */}
                <div className="p-5 space-y-2">
                  <h3 className="text-base font-semibold text-card-foreground group-hover:text-primary transition-colors line-clamp-1">
                    {product.nome}
                  </h3>

                  {product.descricao && (
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {product.descricao}
                    </p>
                  )}

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-lg font-bold text-primary">
                      {formatCurrency(product.preco)}
                    </span>
                    {product.categorias && (
                      <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">
                        {product.categorias.nome}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="text-center text-sm text-muted-foreground">
            Exibindo {filtered.length} de {products.length} produtos
          </p>
        </>
      )}
    </div>
  )
}
