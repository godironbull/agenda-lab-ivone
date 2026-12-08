export default function Rodape() {
  return (
    <footer className="rodape">
      <div className="rodape-conteudo">
        <p className="rodape-titulo">Quem fez o Agenda Lab</p>
        <div className="rodape-equipe">
          <div className="rodape-pessoa">
            <span className="rodape-papel">Professor</span>
            <strong>Gabriel Vieira</strong>
          </div>
          <div className="rodape-pessoa">
            <span className="rodape-papel">Aluno · 3º A</span>
            <strong>Gabriel Nunes</strong>
            <a href="https://github.com/gabrielescola22" target="_blank" rel="noopener noreferrer">
              GitHub: gabrielescola22
            </a>
          </div>
          <div className="rodape-pessoa">
            <span className="rodape-papel">Aluna · 3º A</span>
            <strong>Hiasmym Thaina</strong>
          </div>
        </div>
        <p className="rodape-escola">
          Colégio Estadual Profª Ivone Soares Castanharo · {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  );
}
