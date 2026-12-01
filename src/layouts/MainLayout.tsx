import type { ReactNode } from 'react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'

interface MainLayoutProps {
    children: ReactNode
}

export default function MainLayout({ children }: MainLayoutProps) {
    return (
        <div className="flex min-h-screen flex-col bg-background">

            <Header />

            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 lg:px-8">
                {children}
            </main>

            <Footer />

        </div>
    )
}