import { useLocation } from "react-router-dom";

function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`skeleton rounded-xl ${className}`}
    />
  );
}

export default function SkeletonScreen() {
  const { pathname } = useLocation();

  const isAdmin = pathname.startsWith("/admin");
  const isHome = pathname === "/";

  if (isAdmin) {
    return (
      <div
        role="status"
        aria-label="Carregando painel"
        className="flex min-h-screen bg-gray-50"
      >
        {/* MENU ADMIN */}
        <aside className="hidden w-64 space-y-4 border-r border-gray-200 bg-white p-5 lg:block">
          <Skeleton className="mb-8 h-10 w-36" />

          {Array.from({ length: 10 }).map((_, index) => (
            <Skeleton
              key={index}
              className="h-12 w-full"
            />
          ))}
        </aside>

        {/* CONTEÚDO ADMIN */}
        <div className="min-w-0 flex-1 space-y-6 p-6">
          <Skeleton className="h-12 w-full" />

          <Skeleton className="h-8 w-48" />

          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton
                key={index}
                className="h-28 w-full"
              />
            ))}
          </div>

          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton
              key={index}
              className="h-16 w-full"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-label="Carregando catálogo"
      className="min-h-screen bg-background"
    >
      {/* HEADER */}
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-4 lg:px-8">
          <Skeleton className="h-10 w-10 shrink-0" />

          <Skeleton className="hidden h-8 w-32 sm:block" />

          <Skeleton className="h-11 flex-1" />

          <Skeleton className="h-10 w-10 shrink-0" />
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-6 lg:px-8">
        {isHome && (
          <>
            {/* HERO BANNER */}
            <Skeleton className="aspect-3/4 w-full md:aspect-12/5" />

            {/* CATEGORIAS */}
            <div className="grid grid-cols-3 gap-3 md:grid-cols-6">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="space-y-2"
                >
                  <Skeleton className="aspect-square w-full" />

                  <Skeleton className="mx-auto h-3 w-3/4" />
                </div>
              ))}
            </div>
          </>
        )}

        {/* TÍTULO */}
        <Skeleton className="h-7 w-48" />

        {/* PRODUTOS */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <article
              key={index}
              className="space-y-4 rounded-xl border border-gray-100 bg-white p-3"
            >
              <Skeleton className="aspect-5/4 w-full" />

              <Skeleton className="h-4 w-full" />

              <Skeleton className="h-3 w-3/4" />

              <Skeleton className="h-6 w-1/2" />

              <Skeleton className="h-10 w-full" />
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
