type Props = { nome?: string; aoSair: () => void; mostrarEntrar?: boolean };

export default function Cabecalho({ nome, aoSair, mostrarEntrar }: Props) {
  return (
    <header>
      <div className="topo-conteudo">
        <div className="topo-marca">
          <img src="/logo-cic.jpg" alt="Logo do Colégio Estadual Profª Ivone Soares Castanharo" className="logo" />
          <div className="topo-texto">
            <span className="escola">Colégio Estadual Profª Ivone Soares Castanharo</span>
            <h1>Agenda Lab</h1>
            <p>Agendamento de laboratórios e equipamentos</p>
          </div>
        </div>
        {!nome && mostrarEntrar && (
          <div className="topo-perfil">
            <a href="/admin" className="perfil-btn">Entrar como admin</a>
          </div>
        )}
        {nome && (
          <div className="topo-perfil">
            <span className="perfil-nome">{nome}</span>
            <button type="button" className="perfil-btn" onClick={aoSair}>Sair</button>
          </div>
        )}
      </div>
    </header>
  );
}
