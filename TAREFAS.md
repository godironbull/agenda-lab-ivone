# Divisão de tarefas

## Parte 1: Banco de dados e publicação (Gabriel)
Arquivos: `supabase/`, `lib/`, `.env.local` (não vai para o GitHub)

- [ ] Criar o projeto no Supabase e rodar `supabase/schema.sql`
- [ ] Desativar o cadastro de novos usuários
- [ ] Criar os usuários (inclusive o do colaborador) e marcar `ativo` em `perfis`
- [ ] Juntar a branch `nextjs` na `main`
- [ ] Publicar na Vercel com as duas variáveis de ambiente

## Parte 2: Visual e manual (colaborador)
Arquivos: `app/globals.css`, `app/layout.tsx`, `components/`, `public/`, `docs/`
Branch: `visual`

- [ ] Melhorar o visual da tela de login
- [ ] Melhorar o visual da agenda e testar no celular
- [ ] Adicionar o nome e o logo da escola (imagem em `public/`)
- [ ] Escrever o manual do professor em `docs/manual.md`

### Como começar
Instale o Node.js 22 ou mais novo.

    git clone https://github.com/gabrielescola22/agenda-lab.git
    cd agenda-lab
    git checkout nextjs
    git checkout -b visual
    npm install
    npm run dev

Para ver a agenda, peça ao Gabriel a URL, a chave *publishable* e um usuário,
e coloque os valores em `.env.local` (modelo em `.env.example`).

### Como entregar
    git add .
    git commit -m "Melhora o visual"
    git push -u origin visual

Depois, abra um Pull Request para a `main`, após a Parte 1 ser juntada.

## Depois (combinar quem faz)
- Tela "Minhas reservas"
- Visão da semana
