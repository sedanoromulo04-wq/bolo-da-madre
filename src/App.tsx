import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'sonner'
import { ThemeProvider } from 'next-themes'
import { AuthProvider } from '@/contexts/AuthContext'
import { ProtectedRoute } from '@/routes/ProtectedRoute'
import { AppLayout } from '@/components/layout/AppLayout'

// Pages
import Dashboard from '@/pages/Dashboard'
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import NotFound from '@/pages/NotFound'
import Products from '@/pages/Products'
import ProductDetail from '@/pages/ProductDetail'
import Ingredients from '@/pages/Ingredients'
import Stock from '@/pages/Stock'
import Finance from '@/pages/Finance'
import Sales from '@/pages/Sales'
import Customers from '@/pages/Customers'
import Suppliers from '@/pages/Suppliers'
import Employees from '@/pages/Employees'
import Categories from '@/pages/Categories'

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Routes */}
            <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/produtos" element={<Products />} />
              <Route path="/produtos/:id" element={<ProductDetail />} />
              <Route path="/ingredientes" element={<Ingredients />} />
              <Route path="/estoque" element={<Stock />} />
              <Route path="/financeiro" element={<Finance />} />
              <Route path="/vendas" element={<Sales />} />
              <Route path="/clientes" element={<Customers />} />
              <Route path="/fornecedores" element={<Suppliers />} />
              <Route path="/funcionarios" element={<Employees />} />
              <Route path="/categorias" element={<Categories />} />

              {/* Placeholders for future modules */}
              <Route path="/pdv" element={<div className="p-4 text-muted-foreground text-center py-20"><p className="text-2xl">🛒</p><p className="mt-2 font-medium">PDV em construção</p></div>} />
              <Route path="/receitas" element={<div className="p-4 text-muted-foreground text-center py-20"><p className="text-2xl">👨‍🍳</p><p className="mt-2 font-medium">Gestão de Receitas em construção</p></div>} />
              <Route path="/dre" element={<div className="p-4 text-muted-foreground text-center py-20"><p className="text-2xl">📊</p><p className="mt-2 font-medium">DRE em construção</p></div>} />
              <Route path="/fluxo-caixa" element={<div className="p-4 text-muted-foreground text-center py-20"><p className="text-2xl">💰</p><p className="mt-2 font-medium">Fluxo de Caixa em construção</p></div>} />
              <Route path="/ia" element={<div className="p-4 text-muted-foreground text-center py-20"><p className="text-2xl">🤖</p><p className="mt-2 font-medium">Assistente IA em construção</p></div>} />
              <Route path="/relatorios" element={<div className="p-4 text-muted-foreground text-center py-20"><p className="text-2xl">📋</p><p className="mt-2 font-medium">Relatórios em construção</p></div>} />
              <Route path="/configuracoes" element={<div className="p-4 text-muted-foreground text-center py-20"><p className="text-2xl">⚙️</p><p className="mt-2 font-medium">Configurações em construção</p></div>} />
            </Route>

            {/* Catch all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Toaster position="top-right" richColors />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
