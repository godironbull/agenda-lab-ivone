const CHAVE = "agenda-lab-reservas";
const $ = (id) => document.getElementById(id);
let selecao = null;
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

function hoje() {
  const d = new Date();
  const dois = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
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

function desenhar() {
  const grade = $("grade");
  grade.replaceChildren();
  const topo = grade.insertRow();
  topo.append(elemento("th", "Horário"), ...RECURSOS.map((r) => elemento("th", r.nome)));

  for (const aula of TURNOS[$("turno").value]) {
    const linha = grade.insertRow();
    linha.append(elemento("th", aula));
    for (const recurso of RECURSOS) {
      const resta = livres(recurso, aula);
      const reservas = doHorario(recurso.id, aula);
      let texto = "Livre";
      if (recurso.total) texto = resta > 0 ? `${resta} livres` : "Esgotado";
      else if (reservas.length) texto = reservas[0].turma;
      const botao = elemento("button", texto);
      botao.className = resta <= 0 ? "ocupado" : resta < (recurso.total || 1) ? "parcial" : "livre";
      botao.disabled = resta <= 0 || $("data").value < hoje();
      botao.setAttribute("aria-label", `${recurso.nome}, ${aula}: ${texto}`);
      botao.onclick = () => abrir(recurso, aula);
      linha.insertCell().append(botao);
    }
  }
  desenharLista();
}

function desenharLista() {
  const lista = $("lista");
  lista.replaceChildren();
  const doDia = ler()
    .filter((r) => r.data === $("data").value && r.turno === $("turno").value)
    .sort((a, b) => a.aula.localeCompare(b.aula, "pt-BR", { numeric: true }));

  if (!doDia.length) lista.append(elemento("li", "Nenhuma reserva neste turno."));

  for (const r of doDia) {
    const recurso = RECURSOS.find((x) => x.id === r.recurso);
    if (!recurso) continue;
    const qtd = recurso.total ? ` (${r.quantidade})` : "";
    const item = elemento("li");
    item.append(elemento("span", `${r.aula} · ${recurso.nome}${qtd} · ${r.turma} · ${r.professor}`));
    const cancelar = elemento("button", "Cancelar");
    cancelar.className = "secundario";
    cancelar.onclick = () => {
      if (!confirm("Cancelar esta reserva?")) return;
      salvar(ler().filter((x) => x.id !== r.id));
      desenhar();
    };
    item.append(cancelar);
    lista.append(item);
  }
}

function abrir(recurso, aula) {
  selecao = { recurso, aula };
  $("formulario").reset();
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
