# Agenda Lab

## Acesse o site
**https://agenda-lab-ivone.vercel.app**

O acesso é feito com e-mail e senha. Para receber um usuário, fale com o administrador.

Agendamento escolar de laboratórios, notebooks, tablets e sala de vídeo.
Next.js com TypeScript, banco de dados e login no Supabase, publicação na Vercel.

## 1. Supabase
1. Crie um projeto em https://supabase.com.
2. Abra o **SQL Editor**, cole todo o `supabase/schema.sql` e clique em **Run**.
3. Em **Authentication**, desative o cadastro de novos usuários (*Allow new users to sign up*).
4. Em **Authentication > Users**, crie um usuário (e-mail e senha) para cada professor.
5. Em **Table Editor > perfis**, escreva o nome do professor e marque `ativo`.
   Para administradores (podem cancelar qualquer reserva), marque também `admin`.
6. Em **Project Settings > API Keys**, copie a chave *publishable* e a URL do projeto.
   Nunca use a chave *secret* / *service_role*.

## 2. Vercel
1. Em https://vercel.com, entre com o GitHub e clique em **Add New > Project**.
2. Importe `agenda-lab-ivone`. O *Framework Preset* deve ser **Next.js**.
3. Em **Environment Variables**, adicione:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
4. Clique em **Deploy**. Se mudar uma variável depois, faça um novo deploy.

## Rodar no computador
Precisa do Node.js 22 ou mais novo.

1. Copie `.env.example` para `.env.local` e preencha os dois valores.
2. `npm install`
3. `npm run dev` e acesse http://localhost:3000

Depois do primeiro `npm install`, envie o `package-lock.json` para o GitHub.

## Ajustes
- Recursos e quantidades: tabela `recursos` no Supabase.
- Número de aulas por turno: `lib/agenda.ts`.

## Trabalho em dupla
1. `git pull` antes de começar
2. `git checkout -b nome-da-tarefa`
3. `git add .` e `git commit -m "o que mudou"`
4. `git push -u origin nome-da-tarefa` e abra um Pull Request
