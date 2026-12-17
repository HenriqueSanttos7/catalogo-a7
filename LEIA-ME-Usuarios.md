# Catálogo A7 — integração administrativa (frontend)

## Instalação
1. Confirme que está na branch desenvolvimento e faça um commit de segurança antes de substituir arquivos.
2. Extraia o ZIP em outra pasta e copie a pasta src para a raiz do projeto, mesclando os diretórios e substituindo apenas os arquivos do pacote. Não apague sua pasta src.
3. Execute npm run lint, npm run build e npm run dev. O projeto original não precisa de novas dependências.

## Teste
- Abra /admin/login no servidor de desenvolvimento.
- Conta inicial: admin@catalogoa7.com; senha de demonstração: admin123.
- Em Usuários, cadastre um novo usuário fictício, atribua um perfil e deixe-o ativo.
- Saia da conta inicial e entre com o e-mail novo e a mesma senha de demonstração.
- Confira o menu e navegue diretamente para uma rota não autorizada, por exemplo /admin/permissoes.
- Use o perfil Visualizador para verificar que os produtos ficam disponíveis somente para consulta.
- No perfil Operador, experimente remover a permissão de alteração de preços e confirme que os campos de preço ficam bloqueados.
- Também é possível permitir somente preços e bloquear mudanças nos demais campos.
- Ao desativar um usuário, ele não pode entrar novamente. A sessão ativa é invalidada quando o cadastro é sincronizado no mesmo navegador.
- As opções Gerenciar usuários e Gerenciar permissões permanecem exclusivas do perfil administrador.
- Novo produto e duplicação exigem edição e preços; exclusão, estoque, status e demais campos usam edição.
- A restauração de configurações só altera a seção aberta, após salvar.

## Importante
Esta é uma simulação de login apenas para npm run dev. O acesso administrativo fica bloqueado em builds de produção (inclusive vite preview). As permissões são controles de interface, não segurança real. Não use dados ou senhas reais. O cadastro e login antigos de clientes ainda usam armazenamento local e precisam ser substituídos pelo backend antes de publicação real. A conta de demonstração é protegida contra edição/desativação para não bloquear todos os acessos durante o desenvolvimento.
Os usuários administrativos e permissões já gravados nas chaves catalogo-a7-usuarios-admin e catalogo-a7-permissoes permanecem. A antiga chave compartilhada catalogo-a7-usuarios não é migrada automaticamente. Não limpe o armazenamento. Se ainda houver dados nela no formato administrativo antigo, faça backup e migração separada.
O pacote foi preparado sobre o último src.rar enviado, incorporando os ajustes anteriormente sugeridos. A verificação de imports e correspondência entre menu e rotas foi feita, e a sintaxe dos arquivos TS (sem JSX) foi checada com Node. Não foi possível executar lint/build ou teste visual completo sem os arquivos de configuração e dependências do projeto original. Execute os testes localmente.
