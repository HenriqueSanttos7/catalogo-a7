import { Routes, Route, useParams } from 'react-router-dom'

import MainLayout from './layouts/MainLayout'
import HeroBanner from './components/catalog/HeroBanner'
import Categorias from './components/catalog/Categorias'
import ProdutosDestaque from './components/catalog/ProdutosDestaque'
import ProdutoDetalhes from './pages/ProdutoDetalhes'

function Home() {
    return (
        <>
            <HeroBanner />
            <Categorias />
            <ProdutosDestaque />
        </>
    )
}

function RotaProduto() {
    const { id } = useParams()

    return <ProdutoDetalhes key={id} />
}

export default function App() {
    return (
        <MainLayout>
            <Routes>
                <Route path="/" element={<Home />} />

                <Route
                    path="/produto/:id"
                    element={<RotaProduto />}
                />
            </Routes>
        </MainLayout>
    )
}