(() => {
"use strict";

// ===== Dados dos níveis =====
// Cada item vira um PAR de cartas. Para trocar o emoji por imagem, é só adaptar criarCarta().
const NIVEIS = {
  facil: {
    nome: "Suporte de TI",
    fator: 2.5, // erros permitidos = número de pares x fator
    cartas: [
      { nome: "Impressora", icone: "🖨️" },
      { nome: "Mouse", icone: "🖱️" },
      { nome: "Teclado", icone: "⌨️" },
      { nome: "Monitor", icone: "🖥️" },
    ],
  },
  medio: {
    nome: "Programador",
    fator: 2,
    cartas: [
      { nome: "Placa-Mãe", icone: "🧩" },
      { nome: "Fonte", icone: "🔌" },
      { nome: "Memória RAM", icone: "🧠" },
      { nome: "HD/SSD", icone: "💾" },
      { nome: "Gabinete", icone: "🗄️" },
      { nome: "Processador", icone: "⚙️" },
      { nome: "Cooler", icone: "❄️" },
      { nome: "Placa de vídeo", icone: "🎮" },
    ],
  },
  dificil: {
    nome: "Engenheiro de Dados",
    fator: 1.5,
    cartas: [
      { nome: "PHP", icone: "🐘" },
      { nome: "HTML", icone: "🌐" },
      { nome: "Javascript", icone: "⚡" },
      { nome: "Java", icone: "☕" },
      { nome: "C", icone: "🔧" },
      { nome: "C++", icone: "➕" },
      { nome: "Front-end", icone: "🎨" },
      { nome: "Back-End", icone: "🛠️" },
      { nome: "Linux", icone: "🐧" },
      { nome: "Windows", icone: "🪟" },
      { nome: "MacOS", icone: "🍎" },
      { nome: "SQL", icone: "🗃️" },
    ],
  },
};

// Modo extremo: junta as peças dos três níveis (24 pares) com o limite mais rigoroso
NIVEIS.extremo = {
  nome: "Arquiteto de Sistemas",
  fator: 1.75,
  cartas: [...NIVEIS.facil.cartas, ...NIVEIS.medio.cartas, ...NIVEIS.dificil.cartas],
};

// ===== Progresso =====
const ORDEM = ["facil", "medio", "dificil", "extremo"];
const LIBERAR_TUDO = false; // coloque true para testar o modo extremo sem vencer os outros níveis
const CHAVE_PROGRESSO = "memoriaTI:concluidos";

function carregarProgresso() {
  try {
    return new Set(JSON.parse(localStorage.getItem(CHAVE_PROGRESSO)) || []);
  } catch (erro) {
    return new Set();
  }
}

const concluidos = carregarProgresso();

function salvarProgresso() {
  try {
    localStorage.setItem(CHAVE_PROGRESSO, JSON.stringify([...concluidos]));
  } catch (erro) {
    // sem localStorage, o progresso vale só até recarregar a página
  }
}

function extremoLiberado() {
  return LIBERAR_TUDO || ["facil", "medio", "dificil"].every((n) => concluidos.has(n));
}

// ===== Elementos da página =====
const tabuleiro = document.getElementById("tabuleiro");
const elTentativas = document.getElementById("tentativas");
const elTempo = document.getElementById("tempo");
const elPares = document.getElementById("pares");
const elVitoria = document.getElementById("vitoria");
const elVitoriaTexto = document.getElementById("vitoria-texto");
const elDerrota = document.getElementById("derrota");
const elDerrotaTexto = document.getElementById("derrota-texto");
const botoesNivel = document.querySelectorAll(".nivel");
const elProxima = document.getElementById("proxima-dificuldade");
const elJogarDeNovo = document.getElementById("jogar-de-novo");


// ===== Estado do jogo =====
const dadosDaCarta = new WeakMap(); // quem é cada carta fica só no JS, nunca no HTML
let nivelAtual = "facil";
let primeira = null;
let segunda = null;
let bloqueado = false;
let jogadas = 0;
let erros = 0;
let paresAchados = 0;
let segundos = 0;
let timer = null;
let limite = 0; // máximo de erros permitidos no nível atual
let partida = 0; // muda a cada reinício, para ignorar ações pendentes da partida anterior

// ===== Funções =====
function embaralhar(lista) {
  // Fisher-Yates: embaralha sem viés
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}

function formatarTempo(total) {
  const m = Math.floor(total / 60);
  const s = String(total % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function atualizarPlacar() {
  const restantes = limite - erros;
  elTentativas.textContent = restantes;
  elTentativas.classList.toggle("alerta", restantes <= 3);
  elTempo.textContent = formatarTempo(segundos);
  elPares.textContent = `${paresAchados}/${NIVEIS[nivelAtual].cartas.length}`;
}

function criarCarta(item) {
  const carta = document.createElement("button");
  carta.type = "button";
  carta.className = "carta";
  dadosDaCarta.set(carta, item);
  carta.setAttribute("aria-label", "Carta virada para baixo");
  carta.innerHTML = '<span class="lado verso"></span><span class="lado frente"></span>';
  carta.addEventListener("click", () => virar(carta));
  return carta;
}

function iniciar(nivel) {
  if (nivel === "extremo" && !extremoLiberado()) return;
  nivelAtual = nivel;
  clearInterval(timer);
  timer = null;
  primeira = null;
  segunda = null;
  bloqueado = false;
  jogadas = 0;
  erros = 0;
  paresAchados = 0;
  segundos = 0;

  const { cartas, fator } = NIVEIS[nivel];
  limite = Math.ceil(cartas.length * fator);
  partida++;
  const baralho = embaralhar([...cartas, ...cartas]);

  tabuleiro.dataset.nivel = nivel;
  tabuleiro.innerHTML = "";
  baralho.forEach((item) => tabuleiro.appendChild(criarCarta(item)));

  botoesNivel.forEach((botao) => {
    const ativo = botao.dataset.nivel === nivel;
    botao.classList.toggle("ativo", ativo);
    botao.setAttribute("aria-pressed", ativo);
  });

  elVitoria.hidden = true;
  elDerrota.hidden = true;
  atualizarBotoes();
  atualizarPlacar();
}

function atualizarBotoes() {
  botoesNivel.forEach((botao) => {
    const nivel = botao.dataset.nivel;
    const trancado = nivel === "extremo" && !extremoLiberado();
    botao.hidden = trancado; // o modo extremo só aparece depois de vencer os outros níveis
    botao.classList.toggle("concluido", concluidos.has(nivel));
  });
}

function esconderFace(carta) {
  // espera a animação de desvirar terminar e então apaga o conteúdo da frente
  setTimeout(() => {
    if (!carta.classList.contains("virada")) carta.querySelector(".frente").innerHTML = "";
  }, 500);
}

function iniciarTempo() {
  timer = setInterval(() => {
    segundos++;
    elTempo.textContent = formatarTempo(segundos);
  }, 1000);
}

function virar(carta) {
  if (bloqueado || carta.classList.contains("virada")) return;
  if (!timer) iniciarTempo();

  // a frente só é preenchida na hora de virar
  const item = dadosDaCarta.get(carta);
  carta.querySelector(".frente").innerHTML =
    `<span class="icone" aria-hidden="true">${item.icone}</span><span class="rotulo">${item.nome}</span>`;
  carta.classList.add("virada");
  carta.setAttribute("aria-label", item.nome);

  if (!primeira) {
    primeira = carta;
    return;
  }

  segunda = carta;
  jogadas++;
  atualizarPlacar();
  verificarPar();
}

function verificarPar() {
  if (dadosDaCarta.get(primeira).nome === dadosDaCarta.get(segunda).nome) {
    [primeira, segunda].forEach((c) => {
      c.classList.add("par");
      c.disabled = true;
    });
    paresAchados++;
    primeira = null;
    segunda = null;
    atualizarPlacar();
    if (paresAchados === NIVEIS[nivelAtual].cartas.length) vencer();
  } else {
    erros++;
    atualizarPlacar();
    const id = partida;
    const erradas = [primeira, segunda];
    primeira = null;
    segunda = null;
    bloqueado = true;
    setTimeout(() => {
      if (id !== partida) return; // o jogo foi reiniciado nesse meio tempo
      erradas.forEach((c) => {
        c.classList.remove("virada");
        c.setAttribute("aria-label", "Carta virada para baixo");
        esconderFace(c);
      });
      if (erros >= limite) perder();
      else bloqueado = false;
    }, 900);
  }
}

function vencer() {
  clearInterval(timer);
  timer = null;
  bloqueado = true;

  const extremoEstavaLiberado = extremoLiberado();
  concluidos.add(nivelAtual);
  salvarProgresso();
  atualizarBotoes();

  const proximo = ORDEM[ORDEM.indexOf(nivelAtual) + 1];
  const temProximo = Boolean(proximo) && (proximo !== "extremo" || extremoLiberado());
  elProxima.hidden = !temProximo;
  elJogarDeNovo.classList.toggle("secundario", temProximo);

  let texto = `Nível ${NIVEIS[nivelAtual].nome}: ${erros} de ${limite} tentativas usadas, em ${formatarTempo(segundos)}.`;
  if (!extremoEstavaLiberado && extremoLiberado()) texto += " O modo extremo foi liberado!";
  if (nivelAtual === "extremo") texto += " Você completou todos os níveis!";
  elVitoriaTexto.textContent = texto;

  mostrarTela(elVitoria, temProximo ? "proxima-dificuldade" : "jogar-de-novo");
}

function perder() {
  clearInterval(timer);
  timer = null;
  bloqueado = true;
  const total = NIVEIS[nivelAtual].cartas.length;
  elDerrotaTexto.textContent =
    `Você errou ${limite} vezes e as tentativas acabaram. Encontrou ${paresAchados} de ${total} pares.`;
  mostrarTela(elDerrota, "tentar-de-novo");
}

function mostrarTela(tela, idBotao) {
  const id = partida;
  setTimeout(() => {
    if (id !== partida) return;
    tela.hidden = false;
    document.getElementById(idBotao).focus();
  }, 600);
}

// ===== Eventos =====
botoesNivel.forEach((botao) =>
  botao.addEventListener("click", () => iniciar(botao.dataset.nivel))
);
document.getElementById("reiniciar").addEventListener("click", () => iniciar(nivelAtual));
document.getElementById("jogar-de-novo").addEventListener("click", () => iniciar(nivelAtual));
document.getElementById("tentar-de-novo").addEventListener("click", () => iniciar(nivelAtual));
elProxima.addEventListener("click", () => iniciar(ORDEM[ORDEM.indexOf(nivelAtual) + 1]));

iniciar("facil");
})();
