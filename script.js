(() => {
"use strict";

// ===== Dados dos níveis =====
// Cada item vira um PAR de cartas. Para trocar o emoji por imagem, é só adaptar criarCarta().
// Cada nível tem: nome, fator (dificuldade) e a lista de peças.
const NIVEIS = {
  facil: {
    nome: "IT Support",
    fator: 2.5, // AQUI os fatores determinam a dificuldade: limite de erros = pares x fator (fator menor = mais difícil)
    cartas: [
      { nome: "Printer", icone: "🖨️" },
      { nome: "Mouse", icone: "🖱️" },
      { nome: "Keyboard", icone: "⌨️" },
      { nome: "Monitor", icone: "🖥️" },
    ],
  },
  medio: {
    nome: "Programmer",
    fator: 2,
    cartas: [
      { nome: "Motherboard", icone: "🧩" },
      { nome: "Power Supply", icone: "🔌" },
      { nome: "RAM", icone: "🧠" },
      { nome: "HD/SSD", icone: "💾" },
      { nome: "Case", icone: "🗄️" },
      { nome: "Processor", icone: "⚙️" },
      { nome: "Cooler", icone: "❄️" },
      { nome: "Graphics Card", icone: "🎮" },
    ],
  },
  dificil: {
    nome: "Data Engineer",
    fator: 1.5,
    cartas: [
      { nome: "PHP", icone: "🐘" },
      { nome: "HTML", icone: "🌐" },
      { nome: "JavaScript", icone: "⚡" },
      { nome: "Java", icone: "☕" },
      { nome: "C", icone: "🔧" },
      { nome: "C++", icone: "➕" },
      { nome: "Front-end", icone: "🎨" },
      { nome: "Back-end", icone: "🛠️" },
      { nome: "Linux", icone: "🐧" },
      { nome: "Windows", icone: "🪟" },
      { nome: "macOS", icone: "🍎" },
      { nome: "SQL", icone: "🗃️" },
    ],
  },
};

// Modo extremo: junta as peças dos três níveis (24 pares) com o limite mais rigoroso
NIVEIS.extremo = {
  nome: "Systems Architect",
  fator: 1.75,
  cartas: [...NIVEIS.facil.cartas, ...NIVEIS.medio.cartas, ...NIVEIS.dificil.cartas],
};

// ===== Progresso =====
// ordem dos níveis: usada para achar a "Next difficulty" e para liberar o extremo
const ORDEM = ["facil", "medio", "dificil", "extremo"];
const LIBERAR_TUDO = false; // coloque true para testar o modo extremo sem vencer os outros níveis
const CHAVE_PROGRESSO = "memoriaTI:concluidos";

// AQUI o progresso é lido do navegador (localStorage), para não se perder ao recarregar a página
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

// AQUI o modo extremo é liberado: só depois de vencer Fácil, Médio e Difícil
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
const dadosDaCarta = new WeakMap(); // ANTI-TRAPAÇA: quem é cada carta fica só no JS, nunca no HTML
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
  // AQUI as cartas são embaralhadas (algoritmo Fisher-Yates)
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

// Atualiza o placar na tela: tentativas restantes, tempo e pares
function atualizarPlacar() {
  const restantes = limite - erros; // AQUI as tentativas restantes: limite de erros - erros cometidos
  elTentativas.textContent = restantes;
  elTentativas.classList.toggle("alerta", restantes <= 3);
  elTempo.textContent = formatarTempo(segundos);
  elPares.textContent = `${paresAchados}/${NIVEIS[nivelAtual].cartas.length}`;
}

// Cria uma carta: a frente começa vazia (veja "ANTI-TRAPAÇA" acima)
function criarCarta(item) {
  const carta = document.createElement("button");
  carta.type = "button";
  carta.className = "carta";
  dadosDaCarta.set(carta, item);
  carta.setAttribute("aria-label", "Face-down card");
  carta.innerHTML = '<span class="lado verso"></span><span class="lado frente"></span>';
  carta.addEventListener("click", () => virar(carta));
  return carta;
}

// Começa uma partida nova no nível escolhido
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
  limite = Math.ceil(cartas.length * fator); // AQUI o limite de erros é calculado com o fator do nível
  partida++;
  const baralho = embaralhar([...cartas, ...cartas]); // duplica cada peça (forma os pares) e embaralha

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

// AQUI a carta é virada quando o jogador clica nela
function virar(carta) {
  if (bloqueado || carta.classList.contains("virada")) return;
  if (!timer) iniciarTempo();

  // ANTI-TRAPAÇA: a frente só é preenchida na hora de virar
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

// AQUI o jogo compara as duas cartas viradas: acertou = o par fica; errou = gasta uma tentativa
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
    erros++; // só o ERRO gasta tentativa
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
        c.setAttribute("aria-label", "Face-down card");
        esconderFace(c);
      });
      if (erros >= limite) perder(); // AQUI o jogo termina quando as tentativas acabam
      else bloqueado = false;
    }, 900);
  }
}

// Vitória: salva o progresso, libera o modo extremo e decide se mostra o botão "Next difficulty"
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

  let texto = `${NIVEIS[nivelAtual].nome} level: ${erros} of ${limite} attempts used, in ${formatarTempo(segundos)}.`;
  if (!extremoEstavaLiberado && extremoLiberado()) texto += " Extreme mode unlocked!";
  if (nivelAtual === "extremo") texto += " You completed every level!";
  elVitoriaTexto.textContent = texto;

  mostrarTela(elVitoria, temProximo ? "proxima-dificuldade" : "jogar-de-novo");
}

// Derrota: as tentativas acabaram
function perder() {
  clearInterval(timer);
  timer = null;
  bloqueado = true;
  const total = NIVEIS[nivelAtual].cartas.length;
  elDerrotaTexto.textContent =
    `You made ${limite} mistakes and ran out of attempts. You found ${paresAchados} of ${total} pairs.`;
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
