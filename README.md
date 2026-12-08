# Agenda Lab

Agendamento escolar de laboratórios, notebooks, tablets e sala de vídeo.
Site em HTML/CSS/JavaScript, banco de dados e login no Supabase, publicação na Vercel.

## 1. Supabase
1. Crie um projeto em https://supabase.com.
2. Abra o **SQL Editor**, cole todo o `supabase/schema.sql` e clique em **Run**.
3. Em **Authentication**, desative o cadastro de novos usuários (*Allow new users to sign up*).
4. Em **Authentication > Users**, crie um usuário (e-mail e senha) para cada professor.
5. Em **Table Editor > perfis**, escreva o nome do professor e marque `ativo`.
   Para administradores (podem cancelar qualquer reserva), marque também `admin`.
6. Em **Project Settings > API Keys**, copie a chave *publishable*. Copie também a URL do projeto.
7. Cole os dois valores em `config.js`. Nunca use a chave *secret* / *service_role*.

## 2. Vercel
1. Em https://vercel.com, entre com o GitHub e clique em **Add New > Project**.
2. Importe `agenda-lab`, escolha o *Framework Preset* **Other** e clique em **Deploy**.

Não há etapa de build.

## Ajustes
- Recursos e quantidades: tabela `recursos` no Supabase.
- Número de aulas por turno: `config.js` (até 10).

## Rodar no computador
Abra `index.html`, ou rode `python -m http.server 8000` e acesse http://localhost:8000.

## Trabalho em dupla
1. `git pull` antes de começar
2. `git checkout -b nome-da-tarefa`
3. `git add .` e `git commit -m "o que mudou"`
4. `git push -u origin nome-da-tarefa` e abra um Pull Request
