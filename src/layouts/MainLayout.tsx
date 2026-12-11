import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const location = useLocation();

  return (
    <div className="flex min-h-screen flex-col bg-background pb-[calc(110px+env(safe-area-inset-bottom,0px))] md:pb-0">
      <Header />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 lg:px-8">
        <div
          key={location.pathname}
          className="page-enter"
        >
          {children}
        </div>
      </main>

      <Footer />
    </div>
  );
}
