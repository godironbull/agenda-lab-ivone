# Divisão de tarefas

## Parte 1: Banco de dados e publicação (Gabriel)
Arquivos: `supabase/`, `config.js`

- [ ] Criar o projeto no Supabase e rodar `supabase/schema.sql`
- [ ] Desativar o cadastro de novos usuários
- [ ] Criar os usuários (inclusive o do colaborador) e marcar `ativo` em `perfis`
- [ ] Colocar a URL e a chave *publishable* em `config.js`
- [ ] Juntar a branch `supabase` na `main`
- [ ] Publicar na Vercel

## Parte 2: Visual e manual (colaborador)
Arquivos: `style.css`, `index.html`, `docs/`
Branch: `visual`

- [ ] Melhorar o visual da tela de login
- [ ] Melhorar o visual da agenda e testar no celular
- [ ] Adicionar o nome e o logo da escola
- [ ] Escrever o manual do professor em `docs/manual.md`

Não altere os `id` do `index.html`: o `app.js` depende deles.

### Como começar
    git clone https://github.com/gabrielescola22/agenda-lab.git
    cd agenda-lab
    git checkout supabase
    git checkout -b visual

### Como ver as telas antes de o Supabase estar pronto
No `index.html`, apague temporariamente a palavra `hidden` de `<form id="login" hidden>`
ou de `<div id="agenda" hidden>`. Coloque de volta antes do commit.
A tabela aparece vazia até o Supabase ser configurado.

### Como entregar
    git add .
    git commit -m "Melhora o visual"
    git push -u origin visual

Depois, abra um Pull Request para a `main`, após a Parte 1 ser juntada.

## Depois (combinar quem faz)
- Tela "Minhas reservas"
- Visão da semana
