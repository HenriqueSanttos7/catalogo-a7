# Catálogo A7 — modo escuro experimental

Branch de teste: modo-dark-teste

## Instalação

1. No terminal do projeto, confira a branch com `git branch --show-current`.
   Se necessário, execute `git switch modo-dark-teste`.
2. Extraia o ZIP. Copie a pasta src para a raiz do projeto, mesclando as pastas.
   São três arquivos novos: stores/temaStore.ts, components/ui/BotaoTema.tsx
   e styles/modoDark.css. Header.tsx e AdminLayout.tsx são atualizações das
   últimas versões disponíveis nesta conversa. Se você os modificou depois,
   compare antes de substituir e mantenha suas alterações.
3. Abra src/main.tsx. Logo após o import de index.css, acrescente:

   ```tsx
   import "./styles/modoDark.css";
   import "./stores/temaStore";
   ```

   Não substitua o main.tsx, não apague o index.css nem altere aplicarTema.ts.
   Não é necessário instalar dependências.
4. Execute:

   ```powershell
   npm run lint
   npm run build
   npm run dev
   ```

## Como testar

- Desktop: botão lua/sol no header.
- Tablet e celular: abra o menu de categorias (três linhas).
- Admin: botão lua/sol no header administrativo.
- A preferência é individual por navegador, persiste ao atualizar e vale
  também para as telas de login, carrinho e favoritos.
- Começa no modo claro. A opção escura usa azul-marinho/grafite e deriva os
  realces da cor principal cadastrada. As cores da empresa não são alteradas.
- A prévia de identidade visual no admin continua mostrando as cores cadastradas.
- Fotos, logomarca e indicadores do carrossel preservam superfícies claras
  quando necessário. Nenhum filtro é aplicado às imagens.
- Confira home, produtos, detalhes, login, favoritos, carrinho, notificação,
  formulários, tabelas e banners, tanto no modo claro quanto no escuro.

## Validação

Lógica de alternância, persistência e sincronização da store testada isoladamente.
A compilação integral e o teste visual dependem da versão do projeto no seu PC.
Como se trata de uma camada experimental de CSS, alguma classe personalizada
mais recente pode exigir ajustes de contraste. Retorne ao modo claro no botão
para restaurar o visual anterior.

Se estiver tudo certo, faça o commit na branch de teste.
