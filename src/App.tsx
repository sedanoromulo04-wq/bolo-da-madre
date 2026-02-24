import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'sonner'
import { ThemeProvider } from 'next-themes'
import {
  Monitor, ChefHat, TrendingUp, ArrowLeftRight,
  Bot, FileBarChart, Settings2
} from 'lucide-react'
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
import ComingSoon from '@/pages/ComingSoon'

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

              {/* Módulos em desenvolvimento */}
              <Route path="/pdv" element={
                <ComingSoon icon={Monitor} title="Ponto de Venda (PDV)"
                  description="Um caixa completo e intuitivo para registrar vendas presenciais com agilidade."
                  features={['Leitura de código de barras', 'Múltiplas formas de pagamento', 'Emissão de cupom', 'Integração com estoque em tempo real']} />
              } />
              <Route path="/receitas" element={
                <ComingSoon icon={ChefHat} title="Gestão de Receitas"
                  description="Gerencie as receitas da sua confeitaria com controle de ingredientes e custo por unidade."
                  features={['Fichas técnicas detalhadas', 'Cálculo automático de custo', 'Controle de rendimento', 'Vínculo com produtos']} />
              } />
              <Route path="/dre" element={
                <ComingSoon icon={TrendingUp} title="DRE — Demonstrativo de Resultado"
                  description="Visualize o desempenho financeiro do período com receitas, despesas e lucro líquido."
                  features={['Comparativo mensal', 'Exportação em PDF e Excel', 'Grupos de contas personalizáveis', 'Gráfico de evolução']} />
              } />
              <Route path="/fluxo-caixa" element={
                <ComingSoon icon={ArrowLeftRight} title="Fluxo de Caixa"
                  description="Acompanhe entradas e saídas diárias e projete o saldo futuro do seu negócio."
                  features={['Projeção de 30/60/90 dias', 'Alertas de saldo negativo', 'Categorias personalizadas', 'Integração com lançamentos financeiros']} />
              } />
              <Route path="/ia" element={
                <ComingSoon icon={Bot} title="Assistente com IA"
                  description="Um assistente inteligente que analisa seus dados e sugere ações para melhorar o negócio."
                  features={['Insights automáticos de vendas', 'Previsão de demanda', 'Sugestões de precificação', 'Chat em linguagem natural']} />
              } />
              <Route path="/relatorios" element={
                <ComingSoon icon={FileBarChart} title="Relatórios Avançados"
                  description="Relatórios detalhados sobre vendas, estoque, clientes e desempenho da equipe."
                  features={['Filtros por período e canal', 'Exportação CSV / PDF / Excel', 'Gráficos interativos', 'Relatórios agendados por e-mail']} />
              } />
              <Route path="/configuracoes" element={
                <ComingSoon icon={Settings2} title="Configurações"
                  description="Personalize o sistema conforme as necessidades da sua confeitaria."
                  features={['Dados da empresa', 'Integração com iFood e Mercado Livre', 'Gerenciamento de usuários e permissões', 'Backup e exportação de dados']} />
              } />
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
