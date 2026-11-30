import * as d3 from 'd3';
import { CORES, ZERO, DURACAO, preparar, desenharEixo, legenda, dica, emDestaque } from './comum.js';

export function desenharCasaFora(container, dados, { clubeSelecionado = null, aoSelecionar = () => {} } = {}) {
    const clubes = Array.from(
        d3.rollup(dados, v => Object.fromEntries(v.map(r => [r.local, r])), d => d.clube),
        ([clube, l]) => {
            const Casa = l.Casa ?? ZERO;
            const Fora = l.Fora ?? ZERO;
            return { clube, Casa, Fora, total: Casa.pontos + Fora.pontos };
        }
    ).sort((a, b) => d3.descending(a.total, b.total));

    const margem = { topo: 34, dir: 30, base: 28, esq: 112 };
    const altura = margem.topo + margem.base + clubes.length * 24;
    const { svg, g, w, h } = preparar(container, altura, margem);

    const max = d3.max(clubes, d => Math.max(d.Casa.pontos, d.Fora.pontos)) || 1;
    const x = d3.scaleLinear().domain([0, max]).nice().range([0, w]);
    const y = d3.scaleBand().domain(clubes.map(d => d.clube)).range([0, h]).padding(0.2);
    const meio = y.bandwidth() / 2;

    desenharEixo(g, 'eixo-x', d3.axisBottom(x).ticks(6).tickSize(-h), 0, h);
    desenharEixo(g, 'eixo-y', d3.axisLeft(y).tickSize(0), 0, 0);
    g.selectAll('.eixo-y text').style('font-weight', d => (d === clubeSelecionado ? 700 : null));

    legenda(svg, [
        { rotulo: 'Pontos em casa', cor: CORES.casa },
        { rotulo: 'Pontos fora', cor: CORES.fora }
    ], margem.esq, 8, 150);

    const grupos = g.selectAll('g.clube').data(clubes, d => d.clube).join(enter => {
        const e = enter.append('g').attr('class', 'clube')
            .attr('transform', d => `translate(0,${y(d.clube)})`);
        e.append('rect').attr('class', 'fundo').attr('fill', 'transparent');
        e.append('line').attr('class', 'haste').attr('x1', 0).attr('x2', 0);
        e.append('circle').attr('class', 'casa').attr('r', 6).attr('cx', 0).attr('fill', CORES.casa);
        e.append('circle').attr('class', 'fora').attr('r', 6).attr('cx', 0).attr('fill', CORES.fora);
        return e;
    });

    grupos
        .on('mouseenter', (e, d) => dica.mostrar(e, tooltip(d)))
        .on('mousemove', e => dica.mover(e))
        .on('mouseleave', () => dica.esconder())
        .on('click', (e, d) => aoSelecionar(d.clube === clubeSelecionado ? null : d.clube))
        .transition().duration(DURACAO)
        .attr('transform', d => `translate(0,${y(d.clube)})`)
        .style('opacity', d => (emDestaque(d.clube, clubeSelecionado) ? 1 : 0.3));

    grupos.select('.fundo').attr('width', w).attr('height', y.bandwidth());

    grupos.select('.haste').attr('y1', meio).attr('y2', meio)
        .transition().duration(DURACAO)
        .attr('x1', d => x(Math.min(d.Casa.pontos, d.Fora.pontos)))
        .attr('x2', d => x(Math.max(d.Casa.pontos, d.Fora.pontos)));

    grupos.select('.casa').attr('cy', meio)
        .transition().duration(DURACAO).attr('cx', d => x(d.Casa.pontos));

    grupos.select('.fora').attr('cy', meio)
        .transition().duration(DURACAO).attr('cx', d => x(d.Fora.pontos));
}

function tooltip(d) {
    const linha = (rotulo, r) =>
        `${rotulo}: ${r.pontos} pts (${r.vitorias}V ${r.empates}E ${r.derrotas}D) · gols ${r.gols_pro}x${r.gols_contra}`;
    return `<strong>${d.clube}</strong><br>${linha('Em casa', d.Casa)}<br>${linha('Fora', d.Fora)}`;
}
