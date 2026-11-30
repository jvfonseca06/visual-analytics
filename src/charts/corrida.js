import * as d3 from 'd3';
import { COR_ZONA, DURACAO, LEGENDA_ZONAS, preparar, desenharEixo, titulo, legenda, dica, zonas, sigla } from './comum.js';

export function desenharCorrida(container, pontos, classificacao, { clubeSelecionado = null, aoSelecionar = () => {} } = {}) {
    const margem = { topo: 34, dir: 48, base: 40, esq: 44 };
    const altura = 400;
    const { svg, g, w, h } = preparar(container, altura, margem);

    const posicoes = zonas(classificacao);
    const series = Array.from(d3.group(pontos, d => d.clube), ([clube, serie]) => ({
        clube,
        serie,
        zona: posicoes.get(clube)?.zona ?? 'meio'
    }));

    const x = d3.scaleLinear().domain([1, d3.max(pontos, d => d.jogo) || 1]).range([0, w]);
    const y = d3.scaleLinear().domain([0, d3.max(pontos, d => d.pontos) || 1]).nice().range([h, 0]);

    desenharEixo(g, 'eixo-y', d3.axisLeft(y).ticks(6).tickSize(-w), 0, 0);
    desenharEixo(g, 'eixo-x', d3.axisBottom(x).ticks(10).tickFormat(d3.format('d')).tickSize(0), 0, h);

    titulo(svg, 'titulo-y', 'Pontos acumulados', 6, 26);
    titulo(svg, 'titulo-x', 'Jogos disputados', margem.esq + w / 2 - 44, altura - 6);
    legenda(svg, LEGENDA_ZONAS, margem.esq + 150, 14, 150);

    const linha = d3.line().x(d => x(d.jogo)).y(d => y(d.pontos));

    const grupos = g.selectAll('g.serie').data(series, d => d.clube).join(enter => {
        const e = enter.append('g').attr('class', 'serie');
        e.append('path').attr('class', 'linha').attr('fill', 'none').attr('d', d => linha(d.serie));
        e.append('path').attr('class', 'alvo').attr('fill', 'none').attr('stroke', 'transparent')
            .attr('stroke-width', 10).attr('d', d => linha(d.serie));
        return e;
    });

    grupos.sort((a, b) => d3.ascending(a.clube === clubeSelecionado, b.clube === clubeSelecionado));

    grupos
        .on('mousemove', (e, d) => {
            const [mx] = d3.pointer(e, g.node());
            const jogo = Math.max(1, Math.min(d.serie.length, Math.round(x.invert(mx))));
            const p = d.serie[jogo - 1];
            dica.mostrar(e, `<strong>${d.clube}</strong><br>${p.pontos} pontos após ${p.jogo} jogos`);
        })
        .on('mouseleave', () => dica.esconder())
        .on('click', (e, d) => aoSelecionar(d.clube === clubeSelecionado ? null : d.clube));

    grupos.select('.alvo').attr('d', d => linha(d.serie));

    grupos.select('.linha')
        .attr('stroke', d => COR_ZONA[d.zona])
        .transition().duration(DURACAO)
        .attr('d', d => linha(d.serie))
        .attr('stroke-width', d => (d.clube === clubeSelecionado ? 3.5 : 1.8))
        .style('opacity', d => (!clubeSelecionado ? 0.85 : d.clube === clubeSelecionado ? 1 : 0.15));

    const foco = series.find(s => s.clube === (clubeSelecionado ?? classificacao[0]?.clube));

    g.selectAll('text.rotulo-fim').data(foco ? [foco] : []).join('text')
        .attr('class', 'rotulo-fim')
        .attr('dy', '0.35em')
        .attr('x', d => x(d3.max(d.serie, p => p.jogo)) + 6)
        .attr('y', d => y(d.serie[d.serie.length - 1].pontos))
        .text(d => sigla(d.clube));
}
