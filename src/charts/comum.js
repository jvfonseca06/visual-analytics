import * as d3 from 'd3';

export const CORES = {
    casa: '#2b6cb0',
    fora: '#ed8936'
};

export const COR_ZONA = {
    g4: '#2a9d8f',
    z4: '#d62828',
    meio: '#9aa5b1'
};

export const LARGURA = 720;
export const DURACAO = 500;
export const ZERO = { jogos: 0, vitorias: 0, empates: 0, derrotas: 0, gols_pro: 0, gols_contra: 0, pontos: 0 };

const SIGLAS = {
    'América MG': 'AME', 'América RN': 'AMR', 'Athletico PR': 'CAP', 'Atlético GO': 'ACG',
    'Atlético MG': 'CAM', 'Avaí': 'AVA', 'Bahia': 'BAH', 'Barueri': 'BAR', 'Botafogo': 'BOT',
    'Bragantino': 'BRA', 'Brasiliense': 'BRS', 'CSA': 'CSA', 'Ceará': 'CEA', 'Chapecoense': 'CHA',
    'Corinthians': 'COR', 'Coritiba': 'CFC', 'Criciúma': 'CRI', 'Cruzeiro': 'CRU', 'Cuiabá': 'CUI',
    'Figueirense': 'FIG', 'Flamengo': 'FLA', 'Fluminense': 'FLU', 'Fortaleza': 'FOR', 'Goiás': 'GOI',
    'Grêmio': 'GRE', 'Guarani': 'GUA', 'Internacional': 'INT', 'Ipatinga': 'IPA', 'Joinville': 'JOI',
    'Juventude': 'JUV', 'Mirassol': 'MIR', 'Náutico': 'NAU', 'Palmeiras': 'PAL', 'Paraná': 'PAR',
    'Paysandu': 'PAY', 'Ponte Preta': 'PON', 'Portuguesa': 'POR', 'Remo': 'REM', 'Santa Cruz': 'SCZ',
    'Santo André': 'SAD', 'Santos': 'SAN', 'São Caetano': 'SCA', 'São Paulo': 'SAO', 'Sport': 'SPO',
    'Vasco da Gama': 'VAS', 'Vitória': 'VIT'
};

export const sigla = clube =>
    SIGLAS[clube] ?? clube.normalize('NFD').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase();

export function zonas(classificacao) {
    const total = classificacao.length;
    return new Map(classificacao.map((d, i) => [
        d.clube,
        { posicao: i + 1, zona: i < 4 ? 'g4' : i >= total - 4 ? 'z4' : 'meio' }
    ]));
}

export const LEGENDA_ZONAS = [
    { rotulo: 'G4 (Libertadores)', cor: COR_ZONA.g4 },
    { rotulo: 'Z4 (rebaixamento)', cor: COR_ZONA.z4 },
    { rotulo: 'Demais', cor: COR_ZONA.meio }
];

export function preparar(container, altura, margem) {
    const svg = d3.select(container).selectAll('svg').data([null]).join('svg')
        .attr('viewBox', `0 0 ${LARGURA} ${altura}`)
        .attr('width', '100%')
        .attr('role', 'img');

    const g = svg.selectAll('g.area').data([null]).join('g')
        .attr('class', 'area')
        .attr('transform', `translate(${margem.esq},${margem.topo})`);

    return {
        svg,
        g,
        w: LARGURA - margem.esq - margem.dir,
        h: altura - margem.topo - margem.base
    };
}

export function desenharEixo(g, classe, eixoD3, x, y) {
    g.selectAll(`g.${classe}`).data([null]).join('g')
        .attr('class', `eixo ${classe}`)
        .attr('transform', `translate(${x},${y})`)
        .transition().duration(DURACAO)
        .call(eixoD3);
}

export function titulo(svg, classe, texto, x, y, rotacao = 0) {
    svg.selectAll(`text.${classe}`).data([texto]).join('text')
        .attr('class', `titulo-eixo ${classe}`)
        .attr('transform', `translate(${x},${y}) rotate(${rotacao})`)
        .attr('text-anchor', rotacao ? 'middle' : 'start')
        .text(d => d);
}

export function legenda(svg, itens, x, y, espaco = 170) {
    const g = svg.selectAll('g.legenda').data([null]).join('g')
        .attr('class', 'legenda')
        .attr('transform', `translate(${x},${y})`);

    const item = g.selectAll('g.item').data(itens, d => d.rotulo).join(enter => {
        const e = enter.append('g').attr('class', 'item');
        e.append('rect').attr('width', 12).attr('height', 12).attr('rx', 2);
        e.append('text').attr('x', 17).attr('y', 10);
        return e;
    }).attr('transform', (d, i) => `translate(${i * espaco},0)`);

    item.select('rect').attr('fill', d => d.cor);
    item.select('text').text(d => d.rotulo);
}

let caixa;
export const dica = {
    mostrar(evento, html) {
        if (!caixa) caixa = d3.select('body').append('div').attr('class', 'dica');
        caixa.html(html).style('opacity', 1);
        dica.mover(evento);
    },
    mover(evento) {
        if (!caixa) return;
        const esq = Math.min(evento.pageX + 14, window.innerWidth - 250);
        caixa.style('left', `${esq}px`).style('top', `${evento.pageY + 14}px`);
    },
    esconder() {
        if (caixa) caixa.style('opacity', 0);
    }
};

export const emDestaque = (clube, selecionado) => !selecionado || clube === selecionado;
