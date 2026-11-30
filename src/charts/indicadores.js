import * as d3 from 'd3';

export function desenharIndicadores(container, ind) {
    const itens = [
        { rotulo: 'Partidas', valor: ind.total_partidas.toLocaleString('pt-BR') },
        { rotulo: 'Gols', valor: ind.total_gols.toLocaleString('pt-BR') },
        { rotulo: 'Gols por jogo', valor: ind.media_gols.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) },
        { rotulo: 'Clubes', valor: ind.total_clubes.toLocaleString('pt-BR') }
    ];

    const cartoes = d3.select(container).classed('cartoes', true)
        .selectAll('div.cartao').data(itens, d => d.rotulo).join(enter => {
            const e = enter.append('div').attr('class', 'cartao');
            e.append('span').attr('class', 'cartao-valor');
            e.append('span').attr('class', 'cartao-rotulo');
            return e;
        });

    cartoes.select('.cartao-valor').text(d => d.valor);
    cartoes.select('.cartao-rotulo').text(d => d.rotulo);
}
