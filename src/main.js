import { iniciarDuckDB } from "./data/duckdb.js";
import { buscarTemporadas, buscarDadosPainel } from "./data/consultas.js";
import { buscarPontosPorJogo } from "./data/pontosPorJogo.js";
import { atualizarGraficos } from "./charts/index.js";

const status = document.querySelector("#status");
const seletor = document.querySelector("#temporada");
const rotuloClube = document.querySelector("#clube-selecionado");
const botaoLimpar = document.querySelector("#limpar-selecao");

const estado = { dados: null, clube: null };

// Atualiza os indicadores de acordo com o clube selecionado
function atualizarIndicadoresClube() {
  const secao = document.querySelector("#secao-indicadores-clube");
  const titulo = document.querySelector("#titulo-clube");
  const container = document.querySelector("#indicadores-clube");

  // Se nenhum clube estiver selecionado, esconde a seção
  if (!estado.clube || !estado.dados) {
    secao.hidden = true;
    container.replaceChildren();
    return;
  }

  // Localiza os dados do clube selecionado na classificação
  const clube = estado.dados.classificacao.find(
    (item) => item.clube === estado.clube,
  );

  if (!clube) {
    secao.hidden = true;
    return;
  }

  // Calcula o aproveitamento do clube
  const aproveitamento =
    clube.jogos > 0 ? (clube.pontos / (clube.jogos * 3)) * 100 : 0;

  // Define os indicadores que serão apresentados
  const indicadores = [
    {
      rotulo: "Pontos conquistados",
      valor: clube.pontos,
    },
    {
      rotulo: "Vitórias",
      valor: clube.vitorias,
    },
    {
      rotulo: "Saldo de gols",
      valor: clube.saldo_gols > 0 ? `+${clube.saldo_gols}` : clube.saldo_gols,
    },
    {
      rotulo: "Aproveitamento",
      valor: `${aproveitamento.toFixed(1).replace(".", ",")}%`,
    },
  ];

  // Atualiza o título da seção
  titulo.textContent = `Desempenho do ${clube.clube}`;

  // Cria os cartões dos indicadores
  container.replaceChildren();

  indicadores.forEach((indicador) => {
    const cartao = document.createElement("div");
    cartao.className = "cartao";

    const valor = document.createElement("span");
    valor.className = "cartao-valor";
    valor.textContent = indicador.valor;

    const rotulo = document.createElement("span");
    rotulo.className = "cartao-rotulo";
    rotulo.textContent = indicador.rotulo;

    cartao.append(valor, rotulo);
    container.appendChild(cartao);
  });

  // Mostra a seção do clube selecionado
  secao.hidden = false;
}

const containers = {
  indicadores: "#indicadores",
  classificacao: "#grafico-classificacao",
  ataqueDefesa: "#grafico-ataque-defesa",
  casaFora: "#grafico-casa-fora",
  corrida: "#grafico-corrida",
};

function renderizar() {
  atualizarGraficos(containers, estado.dados, {
    clubeSelecionado: estado.clube,
    aoSelecionar: (clube) => {
      estado.clube = clube;
      renderizar();
    },
  });
  rotuloClube.textContent = estado.clube
    ? `Clube em destaque: ${estado.clube}`
    : "";

  // Exibe o botão somente quando existe um clube selecionado
  botaoLimpar.hidden = !estado.clube;

  // Atualiza os indicadores do clube selecionado
  atualizarIndicadoresClube();
  // Limpa a seleção do clube
  botaoLimpar.addEventListener("click", () => {
    estado.clube = null;
    renderizar();
  });
}

async function carregarTemporada(conexao, temporada) {
  const [painel, pontosPorJogo] = await Promise.all([
    buscarDadosPainel(conexao, temporada),
    buscarPontosPorJogo(conexao, temporada),
  ]);
  estado.dados = { ...painel, pontosPorJogo };
  estado.clube = null;
  console.log("Dados completos do painel:", estado.dados);
  renderizar();
  status.textContent = `Dados carregados! Temporada ${temporada}.`;
}

async function iniciarProjeto() {
  try {
    status.textContent = "Carregando dados...";

    const conexao = await iniciarDuckDB();
    const temporadas = await buscarTemporadas(conexao);

    seletor.innerHTML = temporadas
      .map((t) => `<option value="${t}">${t}</option>`)
      .join("");
    const inicial = temporadas.includes(2025) ? 2025 : temporadas[0];
    seletor.value = inicial;
    seletor.addEventListener("change", () =>
      carregarTemporada(conexao, Number(seletor.value)),
    );

    await carregarTemporada(conexao, inicial);
  } catch (erro) {
    console.error("Erro ao executar o projeto:", erro);
    status.textContent = "Erro ao carregar os dados. Confira o console.";
  }
}

iniciarProjeto();
