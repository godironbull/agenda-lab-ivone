const CHAVE = "agenda-lab-reservas";
const CHAVE_PROFESSOR = "agenda-lab-professor";
const $ = (id) => document.getElementById(id);
let selecao = null;
let recursoSelecionado = null;
let memoria = [];

function ler() {
  try { return JSON.parse(localStorage.getItem(CHAVE)) || []; }
  catch { return memoria; }
}

function salvar(reservas) {
  memoria = reservas;
  try { localStorage.setItem(CHAVE, JSON.stringify(reservas)); }
  catch { alert("Não foi possível salvar neste navegador."); }
}

function formatarIso(d) {
  const dois = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
}

function hoje() {
  return formatarIso(new Date());
}

function periodoSemana(iso) {
  const [ano, mes, dia] = iso.split("-").map(Number);
  const base = new Date(ano, mes - 1, dia);
  const desloc = (base.getDay() + 6) % 7; // Segunda-feira = 0
  const inicio = new Date(ano, mes - 1, dia - desloc);
  const fim = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + 4);
  return { inicio: formatarIso(inicio), fim: formatarIso(fim) };
}

function formatarDiaCurto(iso) {
  const [ano, mes, dia] = iso.split("-").map(Number);
  const d = new Date(ano, mes - 1, dia);
  const dias = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const dois = (n) => String(n).padStart(2, "0");
  return `${dias[d.getDay()]} ${dois(dia)}/${dois(mes)}`;
}

function doHorario(recurso, aula) {
  return ler().filter((r) => r.data === $("data").value && r.turno === $("turno").value
    && r.aula === aula && r.recurso === recurso);
}

// Quantas unidades ainda estão livres (salas contam como 1).
function livres(recurso, aula) {
  const usadas = doHorario(recurso.id, aula).reduce((s, r) => s + r.quantidade, 0);
  return (recurso.total || 1) - usadas;
}

function elemento(tag, texto) {
  const e = document.createElement(tag);
  if (texto !== undefined) e.textContent = texto;
  return e;
}

function desenharDias() {
  const container = $("dias-semana");
  container.replaceChildren();
  const { inicio } = periodoSemana($("data").value);
  const [ano, mes, dia] = inicio.split("-").map(Number);
  const dataAtual = $("data").value;
  const todasReservas = ler();

  for (let i = 0; i < 5; i++) {
    const d = new Date(ano, mes - 1, dia + i);
    const iso = formatarIso(d);
    const qtd = todasReservas.filter((r) => r.data === iso && r.turno === $("turno").value).length;

    const btn = elemento("button");
    btn.type = "button";
    btn.className = "dia-btn";
    if (iso === dataAtual) btn.classList.add("ativo");
    if (iso < hoje()) btn.classList.add("passado");

    const [nomeDia, dataCurta] = formatarDiaCurto(iso).split(" ");
    const titulo = elemento("span", nomeDia);
    titulo.className = "dia-nome";
    const num = elemento("span", dataCurta);
    num.className = "dia-data";
    btn.append(titulo, num);

    if (qtd > 0) {
      const info = elemento("span", `${qtd} res.`);
      info.className = "dia-qtd";
      btn.append(info);
    }

    btn.onclick = () => {
      $("data").value = iso;
      desenhar();
    };
    container.append(btn);
  }
}

function lerProfessor() {
  try { return localStorage.getItem(CHAVE_PROFESSOR) || ""; }
  catch { return ""; }
}

function salvarProfessor(nome) {
  try {
    if (nome) localStorage.setItem(CHAVE_PROFESSOR, nome);
    else localStorage.removeItem(CHAVE_PROFESSOR);
  } catch {}
}

function desenharPerfil() {
  const perfil = $("perfil");
  perfil.replaceChildren();
  const nome = lerProfessor();

  if (nome) {
    const span = elemento("span", nome);
    span.className = "perfil-nome";
    const sair = elemento("button", "Sair");
    sair.type = "button";
    sair.className = "perfil-btn";
    sair.onclick = () => {
      salvarProfessor("");
      desenharPerfil();
    };
    perfil.append(span, sair);
    return;
  }

  const entrar = elemento("button", "Entrar");
  entrar.type = "button";
  entrar.className = "perfil-btn";
  entrar.onclick = () => {
    const digitado = prompt("Nome do(a) professor(a):");
    if (digitado && digitado.trim()) {
      salvarProfessor(digitado.trim());
      desenharPerfil();
    }
  };
  perfil.append(entrar);
}

function desenhar() {
  desenharPerfil();
  desenharDias();
  const grade = $("grade");
  grade.replaceChildren();
  const aulas = TURNOS[$("turno").value];

  for (const recurso of RECURSOS) {
    const livresCount = aulas.filter((aula) => livres(recurso, aula) > 0).length;
    const totalAulas = aulas.length;
    const todasLivres = aulas.every((aula) => livres(recurso, aula) === (recurso.total || 1));

    const card = elemento("button");
    card.type = "button";
    card.className = "card-recurso";
    if (recursoSelecionado === recurso.id) card.classList.add("ativo");

    const topo = elemento("div");
    topo.className = "card-topo";
    topo.append(elemento("h3", recurso.nome));
    if (recurso.total) {
      const badge = elemento("span", `${recurso.total} unid.`);
      badge.className = "badge-total";
      topo.append(badge);
    }

    const resumo = elemento("span", livresCount === 0
      ? "Sem horários livres"
      : `${livresCount}/${totalAulas} aulas disponíveis`);
    resumo.className = "card-status " + (livresCount === 0 ? "ocupado" : todasLivres ? "livre" : "parcial");

    card.append(topo, resumo);
    card.onclick = () => {
      recursoSelecionado = recursoSelecionado === recurso.id ? null : recurso.id;
      desenhar();
    };
    grade.append(card);
  }

  desenharHorarios(aulas);
  desenharLista();
  desenharSemana();
}

function desenharHorarios(aulas) {
  const painel = $("horarios-recurso");
  painel.replaceChildren();
  const recurso = RECURSOS.find((r) => r.id === recursoSelecionado);
  if (!recurso) {
    painel.hidden = true;
    return;
  }

  painel.hidden = false;
  const cabecalho = elemento("div");
  cabecalho.className = "painel-topo";
  cabecalho.append(elemento("h3", `${recurso.nome} · ${formatarDiaCurto($("data").value)} · ${$("turno").value}`));
  const fechar = elemento("button", "Fechar");
  fechar.type = "button";
  fechar.className = "secundario";
  fechar.onclick = () => {
    recursoSelecionado = null;
    desenhar();
  };
  cabecalho.append(fechar);
  painel.append(cabecalho);

  const gradeAulas = elemento("div");
  gradeAulas.className = "grade-aulas";

  for (const aula of aulas) {
    const resta = livres(recurso, aula);
    const reservas = doHorario(recurso.id, aula);
    let texto = "Livre";
    if (recurso.total) texto = resta > 0 ? `${resta} livres` : "Esgotado";
    else if (reservas.length) texto = reservas[0].turma;

    const slot = elemento("div");
    slot.className = "slot-aula";

    const botao = elemento("button");
    botao.type = "button";
    botao.className = resta <= 0 ? "ocupado" : resta < (recurso.total || 1) ? "parcial" : "livre";
    botao.disabled = resta <= 0 || $("data").value < hoje();
    botao.setAttribute("aria-label", `${recurso.nome}, ${aula}: ${texto}`);
    botao.onclick = () => abrir(recurso, aula);

    const nomeAula = elemento("span", aula);
    nomeAula.className = "aula-nome";
    const statusAula = elemento("span", texto);
    statusAula.className = "aula-status";
    botao.append(nomeAula, statusAula);
    slot.append(botao);

    if (reservas.length > 0) {
      const alvo = reservas[reservas.length - 1];
      const x = elemento("button", "✕");
      x.type = "button";
      x.className = "aula-cancelar";
      x.setAttribute("aria-label", `Cancelar reserva de ${alvo.turma}`);
      x.title = `Cancelar reserva (${alvo.turma} · ${alvo.professor})`;
      x.onclick = () => {
        if (!confirm(`Cancelar a reserva de ${alvo.turma} (${alvo.professor})?`)) return;
        salvar(ler().filter((r) => r.id !== alvo.id));
        desenhar();
      };
      slot.append(x);
    }

    gradeAulas.append(slot);
  }

  painel.append(gradeAulas);
}

function criarItemReserva(r, mostrarData) {
  const recurso = RECURSOS.find((x) => x.id === r.recurso);
  if (!recurso) return null;
  const qtd = recurso.total ? ` (${r.quantidade})` : "";
  const prefixo = mostrarData ? `${formatarDiaCurto(r.data)} · ${r.turno} · ` : "";
  const item = elemento("li");
  item.append(elemento("span", `${prefixo}${r.aula} · ${recurso.nome}${qtd} · ${r.turma} · ${r.professor}`));
  const cancelar = elemento("button", "Cancelar");
  cancelar.type = "button";
  cancelar.className = "secundario";
  cancelar.onclick = () => {
    if (!confirm("Cancelar esta reserva?")) return;
    salvar(ler().filter((x) => x.id !== r.id));
    desenhar();
  };
  item.append(cancelar);
  return item;
}

function desenharLista() {
  const lista = $("lista");
  lista.replaceChildren();
  const doDia = ler()
    .filter((r) => r.data === $("data").value && r.turno === $("turno").value)
    .sort((a, b) => a.aula.localeCompare(b.aula, "pt-BR", { numeric: true }));

  if (!doDia.length) lista.append(elemento("li", "Nenhuma reserva neste turno."));

  for (const r of doDia) {
    const item = criarItemReserva(r, false);
    if (item) lista.append(item);
  }
}

function desenharSemana() {
  const { inicio, fim } = periodoSemana($("data").value);
  const fmt = (iso) => iso.split("-").slice(1).reverse().join("/");
  $("titulo-semana").textContent = `Agendamentos da semana (${fmt(inicio)} a ${fmt(fim)})`;

  const lista = $("lista-semana");
  lista.replaceChildren();
  const daSemana = ler()
    .filter((r) => r.data >= inicio && r.data <= fim)
    .sort((a, b) => a.data.localeCompare(b.data)
      || a.turno.localeCompare(b.turno, "pt-BR")
      || a.aula.localeCompare(b.aula, "pt-BR", { numeric: true }));

  if (!daSemana.length) lista.append(elemento("li", "Nenhuma reserva nesta semana."));

  for (const r of daSemana) {
    const item = criarItemReserva(r, true);
    if (item) lista.append(item);
  }
}

function abrir(recurso, aula) {
  selecao = { recurso, aula };
  $("formulario").reset();
  const prof = lerProfessor();
  if (prof) $("professor").value = prof;
  $("erro").textContent = "";
  const data = $("data").value.split("-").reverse().join("/");
  $("resumo").textContent = `${recurso.nome} · ${data} · ${$("turno").value}, ${aula}`;
  $("campoQtd").hidden = !recurso.total;
  $("quantidade").required = Boolean(recurso.total);
  $("quantidade").max = recurso.total ? livres(recurso, aula) : "";
  $("janela").showModal();
}

$("formulario").onsubmit = (evento) => {
  evento.preventDefault();
  const { recurso, aula } = selecao;
  const professor = $("professor").value.trim();
  const turma = $("turma").value.trim();
  const quantidade = recurso.total ? Number($("quantidade").value) : 1;
  if (!professor || !turma) {
    $("erro").textContent = "Preencha professor e turma.";
    return;
  }
  // Confere de novo: outra aba pode ter reservado enquanto a janela estava aberta.
  if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > livres(recurso, aula)) {
    $("erro").textContent = "Não há disponibilidade para este horário.";
    return;
  }
  salvar([...ler(), {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    data: $("data").value, turno: $("turno").value, aula,
    recurso: recurso.id, professor, turma, quantidade,
  }]);
  if (!lerProfessor()) salvarProfessor(professor);
  $("janela").close();
  desenhar();
};

$("fechar").onclick = () => $("janela").close();
$("turno").append(...Object.keys(TURNOS).map((t) => elemento("option", t)));
$("data").value = $("data").min = hoje();
$("data").onchange = () => { if (!$("data").value) $("data").value = hoje(); desenhar(); };
$("turno").onchange = desenhar;
window.addEventListener("storage", desenhar);
desenhar();
