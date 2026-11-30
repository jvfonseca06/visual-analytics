import './charts.css';
import { desenharIndicadores } from './indicadores.js';
import { desenharClassificacao } from './classificacao.js';
import { desenharAtaqueDefesa } from './ataqueDefesa.js';
import { desenharCasaFora } from './casaFora.js';
import { desenharCorrida } from './corrida.js';

export { desenharIndicadores, desenharClassificacao, desenharAtaqueDefesa, desenharCasaFora, desenharCorrida };

export function atualizarGraficos(containers, dadosPainel, opcoes = {}) {
    desenharIndicadores(containers.indicadores, dadosPainel.indicadores);
    desenharClassificacao(containers.classificacao, dadosPainel.classificacao, opcoes);
    desenharAtaqueDefesa(containers.ataqueDefesa, dadosPainel.classificacao, opcoes);
    desenharCasaFora(containers.casaFora, dadosPainel.desempenhoCasaFora, opcoes);
    desenharCorrida(containers.corrida, dadosPainel.pontosPorJogo, dadosPainel.classificacao, opcoes);
}
