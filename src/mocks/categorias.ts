// BANCO DE DADOS DE CATEGORIAS MOCKADAS

import type { Categoria } from "../types/Categoria";

export const categorias: Categoria[] = [
  {
    id: 1,
    nome: "Eletrônicos",
    slug: "eletronicos",
    imagem: "/categorias/categoria-eletronicos.webp",
  },
  {
    id: 2,
    nome: "Informática",
    slug: "informatica",
    imagem: "/categorias/categoria-informatica.webp",
  },
  {
    id: 3,
    nome: "Acessórios",
    slug: "acessorios",
    imagem: "/categorias/categoria-acessorios.webp",
  },
  {
    id: 4,
    nome: "Celulares",
    slug: "celulares",
    imagem: "/categorias/categoria-celulares.webp",
  },
  {
    id: 5,
    nome: "Áudio",
    slug: "audio",
    imagem: "/categorias/categoria-audio.webp",
  },
  {
    id: 6,
    nome: "Games",
    slug: "games",
    imagem: "/categorias/categoria-games.webp",
  },
];
