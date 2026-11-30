export async function buscarPontosPorJogo(conexao, temporada = 2025) {
    const resultado = await conexao.query(`
        WITH jogos AS (
            SELECT id_match, date, home AS clube,
                   CAST(split_part(score, 'x', 1) AS INTEGER) AS gols_pro,
                   CAST(split_part(score, 'x', 2) AS INTEGER) AS gols_contra
            FROM partidas
            WHERE season = ${temporada}
              AND regexp_matches(score, '^[0-9]+x[0-9]+$')

            UNION ALL

            SELECT id_match, date, away AS clube,
                   CAST(split_part(score, 'x', 2) AS INTEGER) AS gols_pro,
                   CAST(split_part(score, 'x', 1) AS INTEGER) AS gols_contra
            FROM partidas
            WHERE season = ${temporada}
              AND regexp_matches(score, '^[0-9]+x[0-9]+$')
        ),
        pontuados AS (
            SELECT clube, id_match, date,
                   CASE WHEN gols_pro > gols_contra THEN 3
                        WHEN gols_pro = gols_contra THEN 1
                        ELSE 0 END AS pts
            FROM jogos
        )
        SELECT
            clube,
            ROW_NUMBER() OVER (PARTITION BY clube ORDER BY date, id_match) AS jogo,
            SUM(pts) OVER (
                PARTITION BY clube ORDER BY date, id_match
                ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
            ) AS pontos
        FROM pontuados
        ORDER BY clube, jogo
    `);

    return resultado.toArray().map(linha => ({
        clube: linha.clube,
        jogo: Number(linha.jogo),
        pontos: Number(linha.pontos)
    }));
}
