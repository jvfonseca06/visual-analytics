import * as d3 from 'd3';
import { COR_ZONA, DURACAO, LEGENDA_ZONAS, preparar, desenharEixo, titulo, legenda, dica, emDestaque, zonas, sigla } from './comum.js';

export function desenharAtaqueDefesa(container, dados, { clubeSelecionado = null, aoSelecionar = () => {} } = {}) {
    const margem = { topo: 34, dir: 24, base: 46, esq: 56 };
    const altura = 480;
    const { svg, g, w, h } = preparar(container, altura, margem);

    const posicoes = zonas(dados);
    const [minX, maxX] = d3.extent(dados, d => d.gols_pro);
    const [minY, maxY] = d3.extent(dados, d => d.gols_contra);
    const x = d3.scaleLinear().domain([minX - 5, maxX + 5]).nice().range([0, w]);
    const y = d3.scaleLinear().domain([minY - 5, maxY + 5]).nice().range([0, h]);

    desenharEixo(g, 'eixo-x', d3.axisBottom(x).tickSize(-h), 0, h);
    desenharEixo(g, 'eixo-y', d3.axisLeft(y).tickSize(-w), 0, 0);

    titulo(svg, 'titulo-x', 'Gols marcados', margem.esq + w / 2 - 36, altura - 8);
    titulo(svg, 'titulo-y', 'Gols sofridos (melhor defesa no topo)', 14, margem.topo + h / 2, -90);
    legenda(svg, LEGENDA_ZONAS, margem.esq, 8, 150);

    const mediaX = d3.mean(dados, d => d.gols_pro);
    const mediaY = d3.mean(dados, d => d.gols_contra);

    g.selectAll('line.media-x').data([mediaX]).join('line').attr('class', 'media media-x')
        .attr('y1', 0).attr('y2', h)
        .transition().duration(DURACAO).attr('x1', x(mediaX)).attr('x2', x(mediaX));

    g.selectAll('line.media-y').data([mediaY]).join('line').attr('class', 'media media-y')
        .attr('x1', 0).attr('x2', w)
        .transition().duration(DURACAO).attr('y1', y(mediaY)).attr('y2', y(mediaY));

    const quadrantes = [
        { texto: 'Defesa sólida, ataque fraco', x: 8, y: 16, ancora: 'start' },
        { texto: 'Ataque forte, defesa sólida', x: w - 8, y: 16, ancora: 'end' },
        { texto: 'Ataque e defesa fracos', x: 8, y: h - 8, ancora: 'start' },
        { texto: 'Ataque forte, defesa frágil', x: w - 8, y: h - 8, ancora: 'end' }
    ];
    g.selectAll('text.quadrante').data(quadrantes).join('text').attr('class', 'quadrante')
        .attr('x', d => d.x).attr('y', d => d.y).attr('text-anchor', d => d.ancora).text(d => d.texto);

    const colocados = [];
    const abaixo = new Map();
    dados.forEach(d => {
        const px = x(d.gols_pro);
        const py = y(d.gols_contra);
        const vizinho = colocados.find(c => Math.abs(c.px - px) < 26 && Math.abs(c.py - py) < 16);
        abaixo.set(d.clube, Boolean(vizinho) && !vizinho.abaixo);
        colocados.push({ px, py, abaixo: abaixo.get(d.clube) });
    });

    const pontos = g.selectAll('g.clube').data(dados, d => d.clube).join(enter => {
        const e = enter.append('g').attr('class', 'clube')
            .attr('transform', d => `translate(${x(d.gols_pro)},${y(d.gols_contra)})`);
        e.append('circle').attr('r', 7);
        e.append('text').attr('class', 'sigla');
        return e;
    });

    pontos
        .on('mouseenter', (e, d) => dica.mostrar(e, tooltip(d)))
        .on('mousemove', e => dica.mover(e))
        .on('mouseleave', () => dica.esconder())
        .on('click', (e, d) => aoSelecionar(d.clube === clubeSelecionado ? null : d.clube))
        .transition().duration(DURACAO)
        .attr('transform', d => `translate(${x(d.gols_pro)},${y(d.gols_contra)})`)
        .style('opacity', d => (emDestaque(d.clube, clubeSelecionado) ? 1 : 0.3));

    pontos.select('circle')
        .attr('fill', d => COR_ZONA[posicoes.get(d.clube).zona])
        .attr('stroke', d => (d.clube === clubeSelecionado ? '#111' : '#fff'))
        .attr('stroke-width', d => (d.clube === clubeSelecionado ? 2.5 : 1.5));

    pontos.select('.sigla').attr('y', d => (abaixo.get(d.clube) ? 19 : -11)).text(d => sigla(d.clube));
}

function tooltip(d) {
    const saldo = d.saldo_gols > 0 ? `+${d.saldo_gols}` : d.saldo_gols;
    return `<strong>${d.clube}</strong><br>${d.gols_pro} gols marcados, ${d.gols_contra} sofridos<br>` +
        `Saldo ${saldo} · ${d.pontos} pontos`;
}
