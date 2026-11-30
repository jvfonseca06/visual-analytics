
# Brasileirão Analytics 

Sistema web interativo de Visual Analytics desenvolvido para explorar e analisar dados do Campeonato Brasileiro de Futebol.

O projeto utiliza visualizações interativas para permitir a investigação do desempenho dos clubes, a comparação entre equipes e o acompanhamento da evolução da pontuação ao longo das temporadas.

## Objetivo

O Brasileirão Analytics tem como objetivo oferecer uma ferramenta de exploração de dados esportivos, permitindo analisar tanto o campeonato de maneira geral quanto o desempenho individual dos clubes.

O sistema busca responder perguntas como:

- Quais clubes apresentam os melhores desempenhos em determinada temporada?
- Como se relacionam os gols marcados e sofridos pelas equipes?
- Existem diferenças entre o desempenho dos clubes como mandantes e visitantes?
- Como evolui a pontuação das equipes ao longo da competição?
- Como comparar o desempenho de um clube com o dos demais participantes?

## Tecnologias utilizadas

- **HTML5:** estrutura da aplicação.
- **CSS3:** estilização e responsividade.
- **JavaScript:** lógica e integração dos módulos.
- **D3.js:** construção das visualizações interativas.
- **DuckDB-Wasm:** consultas e transformações dos dados diretamente no navegador.
- **Vite:** ambiente de desenvolvimento e disponibilização da aplicação.

## Funcionalidades

O sistema disponibiliza:

- Seleção de diferentes temporadas do Campeonato Brasileiro.
- Indicadores gerais da competição.
- Gráfico de classificação dos clubes.
- Comparação entre ataque e defesa.
- Comparação do desempenho em casa e fora.
- Gráfico de evolução da pontuação.
- Seleção coordenada de clubes entre as visualizações.
- Indicadores individuais do clube selecionado.
- Controle para limpar a seleção e retornar à visão geral.

## Visualizações

O sistema apresenta cinco áreas principais de análise:

1. **Indicadores gerais:** apresenta informações quantitativas da temporada, como partidas, gols, média de gols e quantidade de clubes.
2. **Classificação:** permite comparar a pontuação e o desempenho dos participantes.
3. **Ataque x Defesa:** relaciona os gols marcados e sofridos por cada clube.
4. **Casa x Fora:** compara os pontos conquistados como mandante e visitante.
5. **Corrida de pontos:** apresenta a evolução da pontuação acumulada durante a competição.

## Estrutura do projeto

```text
visual-analytics/
│
├── public/
│   └── data/
│       └── matches.csv
│
├── src/
│   ├── data/
│   │   ├── duckdb.js
│   │   ├── consultas.js
│   │   └── pontosPorJogo.js
│   │
│   ├── charts/
│   │   ├── classificacao.js
│   │   ├── ataqueDefesa.js
│   │   ├── casaFora.js
│   │   ├── corrida.js
│   │   ├── indicadores.js
│   │   ├── comum.js
│   │   └── index.js
│   │
│   ├── main.js
│   └── style.css
│
├── index.html
├── package.json
├── package-lock.json
└── README.md
```

## Pré-requisitos

Para executar o projeto, é necessário ter instalado:

- Node.js
- npm

## Como executar o projeto

**1. Clonar o repositório**

```bash
git clone https://github.com/jvfonseca06/visual-analytics.git
```

**2. Entrar na pasta do projeto**

```bash
cd visual-analytics
```

**3. Instalar as dependências**

```bash
npm install
```

**4. Iniciar a aplicação**

```bash
npm run dev
```

**5. Acessar no navegador**

Após executar o comando, o Vite disponibilizará um endereço local, normalmente:

```text
http://localhost:5173/
```

Acesse o endereço apresentado no terminal para utilizar o sistema.


## Dados utilizados

O sistema utiliza uma base de dados em formato CSV contendo informações sobre partidas do Campeonato Brasileiro, abrangendo temporadas de 2003 a 2026.

**Repositório de origem:** [Brasileirão — William Orim](https://github.com/williamorim/brasileirao)

**Arquivo CSV utilizado:** [matches.csv](https://raw.githubusercontent.com/williamorim/brasileirao/master/data-raw/csv/matches.csv)

A base contém os seguintes atributos:

- `id_match`: identificador da partida;
- `season`: temporada;
- `date`: data da partida;
- `home`: clube mandante;
- `score`: placar;
- `away`: clube visitante.

O arquivo CSV foi utilizado sem alterações em sua estrutura original e está armazenado localmente em `public/data/matches.csv`.

O carregamento e o processamento dos dados são realizados diretamente no navegador por meio do DuckDB-Wasm.


## Processamento dos dados

O DuckDB-Wasm é responsável por executar consultas SQL e agregações diretamente no navegador.

As consultas permitem calcular os indicadores da competição, construir a classificação, comparar o desempenho dos clubes e obter a evolução da pontuação.

Os resultados são encaminhados aos módulos de visualização implementados com D3.js.

O sistema não utiliza servidor de aplicação, API de backend ou banco de dados remoto para realizar o processamento dos dados.

## Limitações dos dados

A base apresenta registros cujo placar não possui valores numéricos válidos. Esses registros são desconsiderados nas consultas que dependem dos resultados das partidas.

A interpretação das informações também deve considerar a abrangência e a completude dos dados de cada temporada.

## Integrantes

- João Vitor Fonseca
- Kamyle Pontes
- Pâmella Azevedo

## Contexto acadêmico

Projeto desenvolvido como atividade acadêmica da disciplina de Visualização de Dados.

**Universidade:** Universidade Federal Fluminense 
**Período:** 2026.2

