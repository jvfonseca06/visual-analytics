import { iniciarDuckDB } from './data/duckdb.js';
import { buscarTemporadas, buscarDadosPainel } from './data/consultas.js';
import { buscarPontosPorJogo } from './data/pontosPorJogo.js';
import { atualizarGraficos } from './charts/index.js';

const status = document.querySelector('#status');
const seletor = document.querySelector('#temporada');
const rotuloClube = document.querySelector('#clube-selecionado');

const estado = { dados: null, clube: null };

const containers = {
    indicadores: '#indicadores',
    classificacao: '#grafico-classificacao',
    ataqueDefesa: '#grafico-ataque-defesa',
    casaFora: '#grafico-casa-fora',
    corrida: '#grafico-corrida'
};

function renderizar() {
    atualizarGraficos(containers, estado.dados, {
        clubeSelecionado: estado.clube,
        aoSelecionar: clube => {
            estado.clube = clube;
            renderizar();
        }
    });
    rotuloClube.textContent = estado.clube ? `Clube em destaque: ${estado.clube}` : '';
}

async function carregarTemporada(conexao, temporada) {
    const [painel, pontosPorJogo] = await Promise.all([
        buscarDadosPainel(conexao, temporada),
        buscarPontosPorJogo(conexao, temporada)
    ]);
    estado.dados = { ...painel, pontosPorJogo };
    estado.clube = null;
    console.log('Dados completos do painel:', estado.dados);
    renderizar();
    status.textContent = `Dados carregados! Temporada ${temporada}.`;
}

async function iniciarProjeto() {
    try {
        status.textContent = 'Carregando dados...';

        const conexao = await iniciarDuckDB();
        const temporadas = await buscarTemporadas(conexao);

        seletor.innerHTML = temporadas.map(t => `<option value="${t}">${t}</option>`).join('');
        const inicial = temporadas.includes(2025) ? 2025 : temporadas[0];
        seletor.value = inicial;
        seletor.addEventListener('change', () => carregarTemporada(conexao, Number(seletor.value)));

        await carregarTemporada(conexao, inicial);
    } catch (erro) {
        console.error('Erro ao executar o projeto:', erro);
        status.textContent = 'Erro ao carregar os dados. Confira o console.';
    }
}

iniciarProjeto();
