import { Link } from 'react-router-dom'
import { AlertCircle } from 'lucide-react'

export default function NotFound() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
            <AlertCircle className="mx-auto h-16 w-16 text-muted-foreground opacity-50" />
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Página não encontrada</h1>
            <p className="mt-2 text-base text-muted-foreground">
                Desculpe, não conseguimos encontrar a página que você está procurando.
            </p>
            <div className="mt-6">
                <Link
                    to="/"
                    className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                    Voltar para o Dashboard
                </Link>
            </div>
        </div>
    )
}
