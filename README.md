# Catálogo Digital A7

Aplicação web responsiva para apresentação de produtos, categorias e vitrines,
com carrinho, favoritos e envio de pedidos pelo WhatsApp. O projeto também possui
um painel administrativo para personalização da loja.

## Tecnologias

- React 19
- TypeScript 6
- Vite 8
- React Router DOM 7
- Tailwind CSS 4
- Zustand com persistência em `localStorage`
- TanStack React Query
- Lucide React e React Icons
- Sonner para notificações

## Funcionalidades

### Catálogo

- Página inicial com banner, categorias e vitrines
- Listagem completa de produtos
- Produtos por categoria
- Páginas de detalhes
- Produtos novos e em destaque
- Busca e organização de produtos nas telas disponíveis
- Favoritos
- Carrinho com controle de quantidade e limite pelo estoque
- Envio do pedido pelo WhatsApp
- Identidade visual aplicada automaticamente

### Painel administrativo

Disponível em `/admin`:

- Visão geral
- Dados da empresa
- Aparência e cores
- Banners
- Vitrines
- Categorias
- Produtos
- Funcionalidades
- Formas de pagamento
- Entrega e retirada

O painel permite gerenciar status, ordem e conteúdo dos registros. As
alterações são salvadas no navegador, não em um servidor.

## Rotas

| Rota               | Conteúdo                  |
| ------------------ | ------------------------- |
| `/`                | Página inicial            |
| `/produtos`        | Todos os produtos         |
| `/categoria/:slug` | Produtos de uma categoria |
| `/produto/:id`     | Detalhes do produto       |
| `/categorias`      | Todas as categorias       |
| `/novidades`       | Produtos novos            |
| `/destaques`       | Produtos em destaque      |
| `/carrinho`        | Carrinho                  |
| `/favoritos`       | Produtos favoritos        |
| `/admin`           | Painel administrativo     |

## Configuração local

### Requisitos

- Node.js `^20.19.0` ou `>=22.12.0`
- npm

### Instalação

```powershell
npm install
```

O projeto inclui `package-lock.json`; em ambientes limpos, `npm ci` é recomendado.

### Desenvolvimento

```powershell
npm run dev
```

O Vite inicia o servidor de desenvolvimento e informa a URL no terminal.

### Build de produção

```powershell
npm run build
```

O processo executa a verificação TypeScript e gera os arquivos estáticos em `dist/`.

### Pré-visualização da build

```powershell
npm run preview
```

### Lint

```powershell
npm run lint
```

## Dados e persistência

Atualmente não há integração HTTP ou banco de dados implementados. Os dados
iniciais estão em `src/mocks/` e a interface gerencia o estado com Zustand.

As informações são persistidas no `localStorage` do navegador:

| Chave                    | Conteúdo                                   |
| ------------------------ | ------------------------------------------ |
| `catalogo-a7-empresa`    | Empresa, identidade visual e configurações |
| `catalogo-a7-banners`    | Banners                                    |
| `catalogo-a7-categorias` | Categorias                                 |
| `catalogo-a7-vitrines`   | Vitrines                                   |
| `catalogo-a7-produtos`   | Produtos                                   |
| `catalogo-a7-carrinho`   | Itens do carrinho                          |
| `catalogo-a7-favoritos`  | IDs dos favoritos                          |

Para voltar ao estado inicial dos mocks, utilize a opção de restauração disponível
nas configurações ou remova as chaves correspondentes no armazenamento do navegador.

## Configurações padrão

Os valores iniciais ficam em `src/mocks/empresa.ts` e podem ser alterados pelo
painel em:

- `/admin/empresa`
- `/admin/aparencia`
- `/admin/funcionalidades`
- `/admin/pagamentos`
- `/admin/entrega`
- `/admin/contatos`

O projeto inicia com:

- Nome: `Catálogo A7`
- Modalidade: `catálogo`
- Carrinho habilitado
- Favoritos habilitados
- Produtos com preço habilitados
- Pedidos pelo WhatsApp habilitados
- Novidades habilitadas
- Destaques habilitados
- Entrega e retirada habilitados
- Frete grátis a partir de R$ 550,00
- Login desabilitado

O número padrão de WhatsApp deve estar no formato internacional sem sinais. No
estado atual, ele é `5592981826512`.

## Integração com A7 ERP

Em desenvolvimento.

## Estrutura principal

```text
src/
├── components/     Componentes visuais e administrativos
├── layouts/        Estruturas pública e administrativa
├── mocks/          Dados iniciais do catálogo
├── pages/          Páginas das rotas
├── stores/         Estado global persistido com Zustand
├── types/          Contratos TypeScript
└── utils/          Utilitários, tema e processamento de imagens
```

## Assets

Imagens públicas ficam em `public/` e são utilizadas por caminhos absolutos, como
`/banners/banner-01-desktop.webp` e `/produtos/iphone.jpg`.

As imagens de logos e a identidade visual podem ser configuradas pelo painel.

## Suporte

Para dúvidas sobre o projeto, consulte a equipe responsável pela aplicação e pela
configuração do ambiente do A7 ERP.
