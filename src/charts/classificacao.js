import * as d3 from 'd3';
import { COR_ZONA, DURACAO, LEGENDA_ZONAS, preparar, legenda, dica, emDestaque, zonas } from './comum.js';

const COLUNAS = [
    { chave: 'jogos', rotulo: 'J' },
    { chave: 'vitorias', rotulo: 'V' },
    { chave: 'empates', rotulo: 'E' },
    { chave: 'derrotas', rotulo: 'D' },
    { chave: 'saldo_gols', rotulo: 'SG' }
];

export function desenharClassificacao(container, dados, { clubeSelecionado = null, aoSelecionar = () => {} } = {}) {
    const margem = { topo: 48, dir: 180, base: 10, esq: 150 };
    const altura = margem.topo + margem.base + dados.length * 26;
    const { svg, g, w, h } = preparar(container, altura, margem);

    const posicoes = zonas(dados);
    const x = d3.scaleLinear().domain([0, d3.max(dados, d => d.pontos) || 1]).range([0, w - 28]);
    const y = d3.scaleBand().domain(dados.map(d => d.clube)).range([0, h]).padding(0.18);
    const meio = y.bandwidth() / 2;
    const colunaX = i => w + 22 + i * 32;

    legenda(svg, LEGENDA_ZONAS, 10, 8, 150);

    g.selectAll('text.cab').data([{ rotulo: 'Pontos', x: 0 }, ...COLUNAS.map((c, i) => ({ rotulo: c.rotulo, x: colunaX(i) }))])
        .join('text')
        .attr('class', 'cab')
        .attr('x', d => d.x).attr('y', -10)
        .attr('text-anchor', d => (d.x === 0 ? 'start' : 'middle'))
        .text(d => d.rotulo);

    const linhas = g.selectAll('g.clube').data(dados, d => d.clube).join(enter => {
        const e = enter.append('g').attr('class', 'clube')
            .attr('transform', d => `translate(0,${y(d.clube)})`);
        e.append('rect').attr('class', 'fundo').attr('fill', 'transparent');
        e.append('text').attr('class', 'posicao');
        e.append('text').attr('class', 'nome');
        e.append('rect').attr('class', 'barra').attr('width', 0);
        e.append('text').attr('class', 'valor');
        return e;
    });

    linhas
        .on('mouseenter', (e, d) => dica.mostrar(e, tooltip(d)))
        .on('mousemove', e => dica.mover(e))
        .on('mouseleave', () => dica.esconder())
        .on('click', (e, d) => aoSelecionar(d.clube === clubeSelecionado ? null : d.clube))
        .transition().duration(DURACAO)
        .attr('transform', d => `translate(0,${y(d.clube)})`)
        .style('opacity', d => (emDestaque(d.clube, clubeSelecionado) ? 1 : 0.3));

    linhas.select('.fundo')
        .attr('x', -margem.esq).attr('width', w + margem.esq + margem.dir).attr('height', y.bandwidth());

    linhas.select('.posicao')
        .attr('x', -margem.esq + 26).attr('y', meio).attr('dy', '0.35em').attr('text-anchor', 'end')
        .text(d => posicoes.get(d.clube).posicao);

    linhas.select('.nome')
        .attr('x', -margem.esq + 36).attr('y', meio).attr('dy', '0.35em')
        .style('font-weight', d => (d.clube === clubeSelecionado ? 700 : null))
        .text(d => d.clube);

    linhas.select('.barra')
        .attr('height', y.bandwidth())
        .attr('fill', d => COR_ZONA[posicoes.get(d.clube).zona])
        .transition().duration(DURACAO)
        .attr('width', d => x(d.pontos));

    linhas.select('.valor')
        .attr('y', meio).attr('dy', '0.35em')
        .text(d => d.pontos)
        .transition().duration(DURACAO)
        .attr('x', d => x(d.pontos) + 4);

    linhas.selectAll('text.coluna')
        .data(d => COLUNAS.map(c => ({ c, v: d[c.chave] })), k => k.c.chave)
        .join('text')
        .attr('class', 'coluna')
        .attr('x', (k, i) => colunaX(i)).attr('y', meio).attr('dy', '0.35em').attr('text-anchor', 'middle')
        .text(k => (k.c.chave === 'saldo_gols' && k.v > 0 ? `+${k.v}` : k.v));
}

function tooltip(d) {
    const aproveitamento = d.jogos ? Math.round((d.pontos / (3 * d.jogos)) * 100) : 0;
    return `<strong>${d.clube}</strong><br>${d.pontos} pontos em ${d.jogos} jogos (${aproveitamento}% de aproveitamento)<br>` +
        `Gols: ${d.gols_pro} marcados, ${d.gols_contra} sofridos`;
}
