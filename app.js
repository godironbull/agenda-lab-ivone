const $ = (id) => document.getElementById(id);
let banco = null;
let perfil = null;
let recursos = [];
let reservas = [];
let selecao = null;
let pedido = 0;

function hoje() {
  const d = new Date();
  const dois = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
}

function elemento(tag, texto) {
  const e = document.createElement(tag);
  if (texto !== undefined) e.textContent = texto;
  return e;
}

function avisar(texto) {
  $("mensagem").textContent = texto || "";
  $("mensagem").hidden = !texto;
}

function doHorario(recurso, aula) {
  return reservas.filter((r) => r.recurso === recurso && r.aula === aula);
}

function livres(recurso, aula) {
  return recurso.total - doHorario(recurso.id, aula).reduce((s, r) => s + r.quantidade, 0);
}

async function carregar() {
  if (!perfil) return;
  const atual = ++pedido;
  const resposta = await banco.from("reservas").select("*")
    .eq("data", $("data").value).eq("turno", $("turno").value).order("aula");
  if (atual !== pedido || !perfil) return; // resposta antiga
  if (resposta.error) {
    // Não mostra a grade para não parecer que está tudo livre.
    $("grade").replaceChildren();
    $("lista").replaceChildren();
    avisar("Não foi possível carregar as reservas. Verifique a internet e recarregue a página.");
    return;
  }
  avisar("");
  reservas = resposta.data;
  desenhar();
}

function desenhar() {
  const grade = $("grade");
  grade.replaceChildren();
  const topo = grade.insertRow();
  topo.append(elemento("th", "Horário"), ...recursos.map((r) => elemento("th", r.nome)));

  for (let aula = 1; aula <= TURNOS[$("turno").value]; aula++) {
    const linha = grade.insertRow();
    linha.append(elemento("th", `${aula}ª aula`));
    for (const recurso of recursos) {
      const resta = livres(recurso, aula);
      let texto = "Livre";
      if (recurso.total > 1) texto = resta > 0 ? `${resta} livres` : "Esgotado";
      else if (resta <= 0) texto = doHorario(recurso.id, aula)[0].turma;
      const botao = elemento("button", texto);
      botao.className = resta <= 0 ? "ocupado" : resta < recurso.total ? "parcial" : "livre";
      botao.disabled = resta <= 0 || $("data").value < hoje();
      botao.setAttribute("aria-label", `${recurso.nome}, ${aula}ª aula: ${texto}`);
      botao.onclick = () => abrir(recurso, aula);
      linha.insertCell().append(botao);
    }
  }
  desenharLista();
}

function desenharLista() {
  const lista = $("lista");
  lista.replaceChildren();
  if (!reservas.length) lista.append(elemento("li", "Nenhuma reserva neste turno."));

  for (const r of reservas) {
    const recurso = recursos.find((x) => x.id === r.recurso);
    if (!recurso) continue;
    const qtd = recurso.total > 1 ? ` (${r.quantidade})` : "";
    const item = elemento("li");
    item.append(elemento("span", `${r.aula}ª aula · ${recurso.nome}${qtd} · ${r.turma} · ${r.professor}`));
    if (perfil.admin || r.usuario === perfil.id) {
      const cancelar = elemento("button", "Cancelar");
      cancelar.className = "secundario";
      cancelar.onclick = async () => {
        if (!confirm("Cancelar esta reserva?")) return;
        const { error } = await banco.from("reservas").delete().eq("id", r.id);
        await carregar();
        if (error) avisar("Não foi possível cancelar a reserva.");
      };
      item.append(cancelar);
    }
    lista.append(item);
  }
}

function abrir(recurso, aula) {
  selecao = { recurso, aula };
  $("formulario").reset();
  $("erro").textContent = "";
  const data = $("data").value.split("-").reverse().join("/");
  $("resumo").textContent = `${recurso.nome} · ${data} · ${$("turno").value}, ${aula}ª aula`;
  $("campoQtd").hidden = recurso.total === 1;
  $("quantidade").required = recurso.total > 1;
  $("quantidade").max = recurso.total > 1 ? livres(recurso, aula) : "";
  $("janela").showModal();
}

async function entrar(sessao) {
  perfil = null;
  $("agenda").hidden = true;
  $("login").hidden = Boolean(sessao);
  if (!sessao) return;

  const meu = await banco.from("perfis").select("*").eq("id", sessao.user.id).maybeSingle();
  const lista = await banco.from("recursos").select("*").order("ordem");
  if (meu.error || lista.error || !meu.data?.ativo) {
    avisar(meu.error || lista.error
      ? "Erro ao conectar ao banco de dados."
      : "Seu acesso ainda não foi liberado. Fale com o administrador.");
    await banco.auth.signOut({ scope: "local" });
    $("login").hidden = false;
    return;
  }
  perfil = meu.data;
  recursos = lista.data;
  $("quem").textContent = perfil.nome;
  $("agenda").hidden = false;
  await carregar();
}

$("login").onsubmit = async (evento) => {
  evento.preventDefault();
  avisar("");
  const { data, error } = await banco.auth.signInWithPassword({
    email: $("email").value, password: $("senha").value,
  });
  if (error) return avisar("Não foi possível entrar. Confira o e-mail e a senha.");
  $("login").reset();
  await entrar(data.session);
};

$("sair").onclick = async () => {
  await banco.auth.signOut({ scope: "local" });
  avisar("");
  await entrar(null);
};

$("formulario").onsubmit = async (evento) => {
  evento.preventDefault();
  const { recurso, aula } = selecao;
  const turma = $("turma").value.trim();
  if (!turma) {
    $("erro").textContent = "Preencha a turma.";
    return;
  }
  const botao = evento.submitter;
  botao.disabled = true;
  // O banco preenche o professor e confere a disponibilidade.
  const { error } = await banco.from("reservas").insert({
    data: $("data").value, turno: $("turno").value, aula, recurso: recurso.id, turma,
    quantidade: recurso.total > 1 ? Number($("quantidade").value) : 1,
  });
  botao.disabled = false;
  if (error) {
    $("erro").textContent = error.code === "P0001" ? error.message : "Não foi possível reservar.";
  } else {
    $("janela").close();
  }
  await carregar();
};

$("fechar").onclick = () => $("janela").close();
$("turno").append(...Object.keys(TURNOS).map((t) => elemento("option", t)));
$("data").value = $("data").min = hoje();
$("data").onchange = () => { if (!$("data").value) $("data").value = hoje(); carregar(); };
$("turno").onchange = carregar;
window.addEventListener("focus", carregar);

if (!SUPABASE_URL || !SUPABASE_CHAVE) {
  avisar("Falta configurar o Supabase: preencha SUPABASE_URL e SUPABASE_CHAVE no arquivo config.js.");
} else if (!window.supabase) {
  avisar("Não foi possível carregar o Supabase. Verifique a internet.");
} else {
  banco = window.supabase.createClient(SUPABASE_URL, SUPABASE_CHAVE);
  banco.auth.getSession().then(({ data }) => entrar(data.session));
}
