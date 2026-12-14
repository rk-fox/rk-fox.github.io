// Conteúdo de texto do site (ferramentas, páginas institucionais e guias).
// Este arquivo é usado em dois lugares:
//  1. pelo React, para mostrar os textos nas páginas;
//  2. pelo scripts/prerender.mjs, que grava um HTML próprio para cada rota
//     (título, descrição e texto já no HTML, para o Google e o AdSense lerem).
//
// Formato dos blocos:
//   { type: 'p', text }            parágrafo
//   { type: 'h2', text }           subtítulo
//   { type: 'ul', items: [] }      lista com marcadores
//   { type: 'ol', items: [] }      lista numerada (passo a passo)
//   { type: 'faq', items: [{ q, a }] }  perguntas frequentes
//   { type: 'links', items: [{ label, to }] }  links internos
//   { type: 'note', title, text }  caixa de destaque

import { leagueCapLines } from './ligas.js';

export const SITE = {
    url: 'https://rk-fox.github.io',
    name: 'RK FOX',
    defaultTitle: 'RK FOX: ferramentas e guias para RollerCoin',
    defaultDescription:
        'Calculadoras, planejadores e guias em português para quem joga RollerCoin: ganhos por moeda, eficiência de mineradores, organização de sala e eventos.',
    email: 'canalrkfox@gmail.com',
    youtube: 'https://www.youtube.com/@RKFox',
    telegram: 'https://t.me/+alVozn_qNRAxZmNh',
};

const DESTAQUE_LIGA = {
    type: 'note',
    title: 'Se liga: mais poder nem sempre é mais ganho',
    text: 'Cada liga divide as recompensas só entre os jogadores dela. Se uma troca leva o seu poder acima do teto da sua divisão, você sobe para uma divisão com mais poder na rede, e a sua fatia de cada bloco pode encolher. Antes de passar de um teto, compare quanto ganha quem está no topo da sua liga com quanto ganha quem está na base da liga seguinte: dá para subir de poder e piorar o farm.',
};

const AVISO_INDEPENDENTE =
    'O RK FOX é um projeto independente feito por jogadores. Não tem ligação oficial com o RollerCoin. Os números das ferramentas são estimativas: confira sempre os valores finais dentro do jogo antes de comprar, vender ou trocar qualquer item.';

// ---------------------------------------------------------------------------
// Página inicial
// ---------------------------------------------------------------------------
export const home = {
    path: '/',
    title: SITE.defaultTitle,
    description: SITE.defaultDescription,
    heading: 'Ferramentas e guias para RollerCoin',
    blocks: [
        {
            type: 'p',
            text: 'O RK FOX reúne ferramentas gratuitas para quem joga RollerCoin e quer tomar decisões com números em vez de palpites. Você informa o nome do seu perfil e as ferramentas buscam os dados públicos da sua conta, como poder dos mineradores, bônus e liga, para calcular o que interessa: quanto você ganha em cada moeda, se uma troca de minerador compensa e qual é a melhor forma de montar a sua sala.',
        },
        { type: 'h2', text: 'O que você encontra aqui' },
        {
            type: 'ul',
            items: [
                'Organizador de Sala: importa sala e inventário, simula trocas e mostra o poder real e o bônus atualizados na hora.',
                'Calculadora de Eficiência: mostra quanto RLT você paga por cada EH/s de poder ganho numa troca.',
                'Planejador de Salas: lista os mineradores que menos pesam no seu poder total e simula substituições.',
                'Calculadora de Farm: estima quanto você recebe por bloco, por dia e por mês em cada moeda da sua liga.',
                'Planejador de Queima: soma os pontos que cada minerador vale num evento de queima.',
                'Ranking da Comunidade: acompanha a evolução de poder dos membros da comunidade mês a mês.',
                'Vitrine de Hamsters: todos os hamsters de expedição com atributos, habilidades explicadas e sets.',
            ],
        },
        { type: 'h2', text: 'Como começar' },
        {
            type: 'p',
            text: 'Quase todas as ferramentas pedem o nome do seu perfil no RollerCoin, que é a parte do endereço do perfil que vem depois de /p/. Não é preciso senha nem login: o site só lê informações que já são públicas no perfil. Se você é novo no jogo, comece pelos guias, que explicam em linguagem simples como o bônus multiplica o seu poder e como os ganhos por bloco são calculados.',
        },
        {
            type: 'links',
            items: [
                { label: 'Ver todos os guias', to: '/guias' },
                { label: 'Sobre o RK FOX', to: '/sobre' },
            ],
        },
        { type: 'p', text: AVISO_INDEPENDENTE },
    ],
};

// ---------------------------------------------------------------------------
// Ferramentas: texto mostrado abaixo de cada ferramenta
// ---------------------------------------------------------------------------
export const tools = [
    {
        path: '/organizer',
        name: 'Organizador de Sala',
        title: 'Organizador de Sala do RollerCoin: simule trocas e veja o poder real | RK FOX',
        description:
            'Importe sua sala e seu inventário do RollerCoin, simule trocas de mineradores e veja na hora o poder bruto, o bônus e o poder real da conta.',
        heading: 'Organizador de Sala do RollerCoin',
        guideHeading: 'Como usar o Organizador de Sala',
        blocks: [
            {
                type: 'p',
                text: 'O Organizador de Sala junta, numa tela só, os mineradores que estão na sua sala e os que estão guardados no inventário. A partir daí você tira e coloca máquinas, e a ferramenta recalcula na hora o poder bruto (a soma das máquinas), o bônus bruto (mineradores mais sets) e o poder real, que é o poder com o bônus aplicado. Assim você vê o efeito de uma mudança antes de mexer na conta de verdade.',
            },
            { type: 'h2', text: 'Passo a passo' },
            {
                type: 'ol',
                items: [
                    'Digite o nome do seu perfil no RollerCoin (ou o link completo) e carregue os dados. A ferramenta busca a sala e o poder da conta.',
                    'No RollerCoin, abra Storage > Inventory > Miners, selecione todo o texto da página (Ctrl + A), copie e cole no campo de inventário. A ferramenta reconhece cada minerador, o nível de merge e o bônus.',
                    'Confira o campo "Bônus de Set (%)" no topo. Ele começa com o valor calculado para a sua sala e pode ser ajustado à mão.',
                    'Mova mineradores entre a sala, o inventário e a área de descarte. Os indicadores de poder, bônus e poder real mudam a cada movimento.',
                    'Se quiser, use a otimização automática com um teto de poder, para montar a melhor sala possível sem passar de um limite.',
                    'Ao terminar, exporte o relatório em texto ou planilha: em cima o que sai da sala, embaixo o que entra.',
                ],
            },
            { type: 'h2', text: 'Filtros e ordenação' },
            {
                type: 'p',
                text: 'As listas podem ser filtradas por tamanho (1 ou 2 células), por negociabilidade (mineradores que podem ou não ser vendidos no marketplace) e por presença (só repetidos, só únicos, só os que já estão na sala). Também dá para ordenar por poder bruto, bônus, impacto no poder ou nome. Isso ajuda, por exemplo, a achar repetidos que não podem ser vendidos e que só ocupam espaço no inventário.',
            },
            { type: 'h2', text: 'Teto de poder e ligas' },
            {
                type: 'p',
                text: 'O campo de teto serve para quem quer ficar abaixo de um valor de poder, por exemplo para continuar numa liga. Com o campo em branco, a sala é preenchida usando todas as células disponíveis. Com um valor, a montagem para na melhor composição que não ultrapassa esse teto. Há atalhos com os tetos das ligas para preencher o campo mais rápido.',
            },
            { type: 'h2', text: 'Cuidados antes de confiar no resultado' },
            {
                type: 'ul',
                items: [
                    'A ferramenta está em fase experimental. Confira sempre os números finais no RollerCoin.',
                    'O bônus individual das estantes (racks) não entra no cálculo. Leve em conta onde cada minerador vai ficar.',
                    'Se você tirar da sala um minerador que faz parte de um set ativo, reduza à mão o valor do campo "Bônus de Set (%)".',
                    'Se houver bônus temporário ativo na conta, o bônus de set inicial pode aparecer um pouco acima do real. Ajuste o campo à mão.',
                ],
            },
            {
                type: 'faq',
                items: [
                    {
                        q: 'Preciso informar senha ou fazer login?',
                        a: 'Não. A ferramenta usa só o nome público do perfil e o texto do inventário que você mesmo cola. O texto colado é processado no seu navegador.',
                    },
                    {
                        q: 'Qual a diferença entre poder bruto e poder real?',
                        a: 'Poder bruto é a soma do poder das máquinas. Poder real é esse valor multiplicado pelo bônus total. Uma máquina com bônus alto pode valer mais do que o próprio poder indica, porque o bônus dela aumenta todas as outras.',
                    },
                    {
                        q: 'Por que um minerador aparece com aviso de "não catalogado"?',
                        a: 'É uma máquina que ainda não está na planilha de referência usada pelo site. O nível é identificado pelo texto do inventário e o bônus é mantido, mas vale conferir os valores no jogo.',
                    },
                ],
            },
        ],
    },
    {
        path: '/efficiency',
        name: 'Calculadora de Eficiência',
        title: 'Calculadora de Eficiência do RollerCoin: vale a pena trocar o minerador? | RK FOX',
        description:
            'Simule a venda de um minerador e a compra de outro no RollerCoin e veja quanto RLT você paga por cada EH/s de poder ganho, com a conclusão: excelente, ok ou caro.',
        heading: 'Calculadora de Eficiência do RollerCoin',
        guideHeading: 'Como usar a Calculadora de Eficiência',
        blocks: [
            {
                type: 'p',
                text: 'Antes de gastar RLT numa troca, vale saber quanto poder você ganha de fato. A Calculadora de Eficiência carrega o poder e o bônus atuais da sua conta, simula a saída de um minerador e a entrada de outro e calcula o custo de cada EH/s que a troca acrescenta ao seu poder total. No fim, ela classifica a troca como excelente, ok ou cara.',
            },
            { type: 'h2', text: 'Passo a passo' },
            {
                type: 'ol',
                items: [
                    'Digite o nome do seu perfil (a parte do link depois de /p/) e clique em Carregar Dados. Aparecem o poder base, o bônus atual, o poder que vem do bônus e o poder total.',
                    'Em "O que você vai perder", informe o poder (em PH/s) e o bônus (em %) do minerador que vai sair. Se a troca não tira nada da sala, deixe zero.',
                    'Em "O que você vai ganhar", informe o poder e o bônus do minerador que vai entrar.',
                    'Informe o custo líquido da operação em RLT, ou seja, o preço de compra menos o que você recebe na venda.',
                    'Calcule e veja o novo poder total, a variação de poder e o custo por EH/s.',
                ],
            },
            { type: 'h2', text: 'Como o cálculo funciona' },
            {
                type: 'p',
                text: 'O poder total é o poder base multiplicado por (1 + bônus). A calculadora tira o poder e o bônus do minerador que sai, soma os do minerador que entra e recalcula o total. A diferença entre o total novo e o antigo é o ganho real da troca. O custo por EH/s é o custo em RLT dividido por esse ganho. Ela também mostra o custo por PH/s do próprio minerador comprado, já com o bônus dele.',
            },
            {
                type: 'p',
                text: 'A classificação usa estas faixas de referência do RK FOX: até 1,30 RLT por EH/s ganho é excelente, até 2,10 é ok e acima disso é caro. São referências para comparar trocas entre si, não uma regra do jogo.',
            },
            { type: 'h2', text: 'Exemplo' },
            {
                type: 'p',
                text: 'Imagine uma conta com 10 PH/s de poder base e 150% de bônus. O poder total é 10 × 2,5 = 25 PH/s. Se você vende um minerador de 1 PH/s com 5% de bônus, o que sobra é 9 PH/s com 145% de bônus, ou 22,05 PH/s. A conta perdeu 2,95 PH/s, quase três vezes o poder da máquina. É por isso que olhar só o poder do minerador engana: o bônus dele multiplica todas as outras máquinas.',
            },
            {
                type: 'faq',
                items: [
                    {
                        q: 'Posso simular só uma compra, sem vender nada?',
                        a: 'Sim. Deixe os campos de venda em zero e informe só o minerador que entra e o custo.',
                    },
                    {
                        q: 'Por que o ganho de poder deu negativo?',
                        a: 'Acontece quando o minerador que sai tem mais peso no total, normalmente por causa do bônus, do que o que entra. Nesse caso a troca reduz o seu poder e o custo por EH/s não é calculado.',
                    },
                    {
                        q: 'Os dados do meu perfil ficam salvos?',
                        a: 'Não. A calculadora busca o poder e o bônus públicos do perfil a cada consulta e faz as contas no seu navegador.',
                    },
                ],
            },
        ],
    },
    {
        path: '/whale',
        name: 'Planejador de Salas',
        title: 'Planejador de Salas do RollerCoin: qual minerador tirar da sala | RK FOX',
        description:
            'Descubra quais mineradores da sua sala no RollerCoin têm o menor impacto no poder total, considerando bônus e sets, e simule substituições antes de trocar.',
        heading: 'Planejador de Salas do RollerCoin',
        guideHeading: 'Como usar o Planejador de Salas',
        blocks: [
            {
                type: 'p',
                text: 'Quando a sala está cheia, cada nova máquina obriga você a tirar outra. O Planejador de Salas calcula, para cada minerador da sua sala, quanto poder total a conta perderia se ele saísse, já levando em conta o bônus da máquina e os bônus de set. Com isso ele monta listas dos 10 mineradores que menos pesam e dos que mais pesam, e permite simular a troca por qualquer minerador do catálogo.',
            },
            { type: 'h2', text: 'Passo a passo' },
            {
                type: 'ol',
                items: [
                    'Digite o nome do perfil (a parte do link depois de /p/) e busque. A ferramenta carrega a sala, o poder e o bônus da conta.',
                    'Escolha o critério da lista: menor eficiência, maior eficiência, mais poder com menos bônus ou mais bônus com menos poder.',
                    'Se quiser, filtre por tamanho do minerador (1 ou 2 células) e por mercado (negociável, inegociável ou ambos).',
                    'Clique num minerador da lista para ver o impacto total, se ele faz parte de um set, se é repetido e o bônus de set envolvido.',
                    'No simulador, pesquise o minerador que entraria no lugar, escolha o nível e veja o impacto final da troca.',
                ],
            },
            { type: 'h2', text: 'O que é o impacto' },
            {
                type: 'p',
                text: 'O impacto é a diferença entre o poder total da conta sem aquele minerador e o poder total atual. Ele soma três efeitos: o poder da máquina, o bônus que ela dá para a sala inteira e, se for o caso, o bônus de set que deixa de existir quando o conjunto é quebrado. Um impacto pequeno indica uma boa candidata a sair. Um impacto grande indica uma máquina que segura boa parte do seu poder.',
            },
            { type: 'h2', text: 'Dica' },
            {
                type: 'p',
                text: 'Ao remover um minerador com bônus alto, a perda pode ser maior que o ganho bruto do minerador novo. Por isso, antes de comprar, simule a troca exata: máquina que sai, máquina que entra e nível de cada uma.',
            },
            {
                type: 'faq',
                items: [
                    {
                        q: 'O que significa negociável e inegociável?',
                        a: 'Negociável é o minerador que pode ser vendido no marketplace. Inegociável é o que não pode. A informação vem da planilha de referência usada pelo site.',
                    },
                    {
                        q: 'O planejador considera os sets?',
                        a: 'Sim. Quando um minerador faz parte de um set completo, o impacto inclui o bônus de set que seria perdido ao tirá-lo da sala.',
                    },
                    {
                        q: 'Posso usar com o perfil de outro jogador?',
                        a: 'Sim, desde que o perfil seja público. A ferramenta só lê dados que já aparecem no perfil.',
                    },
                ],
            },
        ],
    },
    {
        path: '/farm',
        name: 'Calculadora de Farm',
        title: 'Calculadora de Farm do RollerCoin: ganhos por bloco, dia e mês | RK FOX',
        description:
            'Veja quanto você ganha por bloco, por dia e por mês em cada moeda da sua liga no RollerCoin, com valores em dólar e real e o tempo até o saque mínimo.',
        heading: 'Calculadora de Farm do RollerCoin',
        guideHeading: 'Como usar a Calculadora de Farm',
        blocks: [
            {
                type: 'p',
                text: 'A Calculadora de Farm estima quanto o seu poder rende em cada moeda disponível na sua liga. Ela busca o seu poder atual, o poder da rede, a recompensa e a duração do bloco de cada moeda, e mostra o ganho por bloco, por dia e por mês, em moeda, em dólar e em real. Também calcula quantos dias faltam para atingir o saque mínimo de cada moeda.',
            },
            { type: 'h2', text: 'Passo a passo' },
            {
                type: 'ol',
                items: [
                    'Digite o nome do seu perfil no RollerCoin e calcule.',
                    'A tabela mostra cada moeda da sua liga com o tempo do bloco, a recompensa do bloco e a sua parte.',
                    'Compare as colunas em dólar e real para ver qual moeda rende mais por dia.',
                    'Veja a coluna de saque para saber em quantos dias você alcança o mínimo de retirada de cada moeda.',
                    'Use a opção de forçar blocos de 10 minutos se quiser comparar as moedas com a mesma duração de bloco.',
                ],
            },
            { type: 'h2', text: 'Como o ganho é calculado' },
            {
                type: 'p',
                text: 'A sua parte em cada bloco é proporcional ao seu poder: seu poder dividido pela soma do poder da rede com o seu, multiplicado pela recompensa do bloco. O ganho diário é a parte por bloco vezes o número de blocos que cabem em 24 horas (86.400 segundos divididos pela duração do bloco). O ganho mensal considera 30 dias. Os preços em dólar e real vêm do CoinGecko e são atualizados duas vezes por dia.',
            },
            {
                type: 'p',
                text: 'A ferramenta destaca a moeda com o maior ganho em dólar por dia e, entre as moedas que podem ser sacadas, a que rende mais. Moedas internas do jogo, como RLT e RST, não têm coluna de saque.',
            },
            {
                type: 'faq',
                items: [
                    {
                        q: 'Por que os valores mudam de uma consulta para outra?',
                        a: 'O poder da rede muda o tempo todo, porque outros jogadores entram e saem da mineração de cada moeda. Os preços das moedas também variam. Cada cálculo usa os dados do dia da consulta.',
                    },
                    {
                        q: 'Por que aparecem moedas diferentes para cada pessoa?',
                        a: 'As moedas disponíveis dependem da liga do jogador. A calculadora mostra as moedas da liga do perfil consultado.',
                    },
                    {
                        q: 'O valor em real é o que vou receber?',
                        a: 'É uma estimativa com o preço do momento. O valor final depende do preço na hora do saque e das regras e taxas de retirada do RollerCoin.',
                    },
                ],
            },
        ],
    },
    {
        path: '/burn',
        name: 'Planejador de Queima',
        title: 'Planejador de Queima do RollerCoin: pontos de evento por minerador | RK FOX',
        description:
            'Calcule quantos pontos cada minerador da sua sala e do seu inventário vale num evento de queima do RollerCoin e monte a seleção com mais pontos.',
        heading: 'Planejador de Queima do RollerCoin',
        guideHeading: 'Como usar o Planejador de Queima',
        blocks: [
            {
                type: 'p',
                text: 'Em eventos de queima, cada minerador entregue vale pontos de acordo com o poder e o bônus dele. O Planejador de Queima calcula os pontos de cada máquina da sua sala e do seu inventário, separa as que podem e as que não podem ser vendidas no marketplace e soma os pontos da seleção que você montar.',
            },
            { type: 'h2', text: 'Passo a passo' },
            {
                type: 'ol',
                items: [
                    'Preencha a pontuação do evento: os pontos por TH/s de poder e os pontos por % de bônus, como divulgados no anúncio do evento.',
                    'Digite o nome do perfil para carregar os mineradores da sala.',
                    'No RollerCoin, copie o texto do inventário de mineradores e cole no campo de inventário.',
                    'Processe os dados. As tabelas mostram, para cada minerador, os pontos por unidade e o total pela quantidade que você tem.',
                    'Marque as máquinas que pretende queimar. O resumo mostra quantas foram selecionadas, o poder total delas e os pontos somados.',
                ],
            },
            { type: 'h2', text: 'Como escolher o que queimar' },
            {
                type: 'p',
                text: 'As tabelas vêm ordenadas pelos pontos por unidade, então as primeiras linhas são as máquinas que mais rendem pontos. Uma estratégia comum é começar pelos mineradores repetidos e inegociáveis do inventário, que não podem ser vendidos e não estão produzindo, e só depois pensar em tirar máquinas da sala. Antes de queimar algo da sala, vale simular a perda de poder no Planejador de Salas.',
            },
            {
                type: 'faq',
                items: [
                    {
                        q: 'De onde vêm os valores de pontuação?',
                        a: 'Você informa os valores de cada evento, de acordo com as regras que o RollerCoin divulga. A ferramenta só aplica esses valores ao poder e ao bônus de cada minerador.',
                    },
                    {
                        q: 'Preciso colar o inventário?',
                        a: 'Não é obrigatório. Sem o inventário, a ferramenta calcula só os mineradores da sala.',
                    },
                ],
            },
        ],
    },
    {
        path: '/ranking',
        name: 'Ranking da Comunidade',
        title: 'Ranking da Comunidade RK FOX no RollerCoin | RK FOX',
        description:
            'Acompanhe o poder total e a evolução no mês dos membros da comunidade RK FOX no RollerCoin, com histórico em gráfico e pedido de inclusão.',
        heading: 'Ranking da Comunidade RK FOX',
        guideHeading: 'Como funciona o Ranking',
        blocks: [
            {
                type: 'p',
                text: 'O Ranking reúne jogadores da comunidade RK FOX e mostra o poder total de cada um, a posição e o progresso no mês. O poder registrado no início do mês serve de base, e o site compara com o poder atual de cada perfil para mostrar quanto cada jogador cresceu desde então. O histórico aparece em gráfico.',
            },
            { type: 'h2', text: 'Como entrar no Ranking' },
            {
                type: 'ol',
                items: [
                    'Abra o formulário de inclusão na página do Ranking.',
                    'Informe o seu nome no jogo (nick).',
                    'Copie o link da imagem do seu avatar no perfil do RollerCoin e cole no campo indicado.',
                    'Envie. A inclusão é feita no início do mês seguinte.',
                ],
            },
            {
                type: 'faq',
                items: [
                    {
                        q: 'Por que meu progresso aparece zerado?',
                        a: 'Se o site não consegue ler os dados atuais do perfil no momento, ele mostra os valores registrados no início do mês, sem progresso. Tente novamente mais tarde.',
                    },
                    {
                        q: 'Quais dados são enviados quando peço inclusão?',
                        a: 'Só o nick e o link do avatar que você preenche. Veja a Política de Privacidade para mais detalhes.',
                    },
                ],
            },
        ],
    },
    {
        path: '/hamsters/gerenciador',
        name: 'Gerenciador de Hamsters',
        title: 'Gerenciador de Hamsters do RollerCoin: expedições, Freon e descanso | RK FOX',
        description:
            'Controle os seus hamsters do RollerCoin: quem está em expedição, quem está no Freon, quanto falta de descanso, avisos no celular e estatísticas por expedição.',
        heading: 'Gerenciador de Hamsters',
        guideHeading: 'Tutorial completo do Gerenciador de Hamsters',
        blocks: [
            {
                type: 'p',
                text: 'O gerenciador guarda a lista dos seus hamsters, marca quem saiu em expedição ou foi para o Freon e calcula sozinho quando cada um volta e quando termina o descanso. Assim você não precisa abrir o jogo para lembrar quem está livre, nem fazer conta de descanso depois de uma falha.',
            },
            {
                type: 'p',
                text: 'Não tem login. Tudo fica salvo no próprio aparelho (no navegador ou no app instalado). Para usar no computador e no celular, use o backup, explicado no fim deste tutorial.',
            },
            { type: 'h2', text: '1. Cadastrar os seus hamsters' },
            {
                type: 'ol',
                items: [
                    'Abra a aba "Meus hamsters".',
                    'Escolha o hamster na lista (ela está separada por geração) e toque em Adicionar. Se tiver dois iguais, ponha 2 em "Quantos".',
                    'Dê um apelido quando tiver repetidos, por exemplo "SOLaire 1" e "SOLaire 2", para saber qual é qual no painel.',
                    'Informe o nível. Ele só muda as contas dos hamsters de 3ª geração, cujos bônus do construtor crescem com o nível.',
                    'Nos hamsters de 3ª geração, escolha a opção que você usa em cada espaço do Construtor de Habilidades. Se trocar no jogo, troque aqui também.',
                ],
            },
            {
                type: 'p',
                text: 'O gerenciador soma sozinho o bônus de descanso e de tempo de expedição de cada hamster: a habilidade dele, o construtor (na 3ª geração) e os sets que você completou com os hamsters cadastrados. Abrindo "Tempos usados" no cartão, você vê o total e de onde ele veio. Se o jogo mostrar outro valor, digite o total certo nos campos de ajuste manual e ele passa a valer só para aquele hamster.',
            },
            { type: 'h2', text: '2. Definir a expedição habitual de cada hamster' },
            {
                type: 'p',
                text: 'Em "Meus hamsters", escolha a "Expedição habitual" de cada um. Ela vira a opção já marcada quando você for mandar o hamster. Se você escolher outra expedição, o gerenciador mostra um aviso e o botão muda para "Enviar mesmo assim", para evitar mandar o hamster errado por distração. A aba "Expedições" mostra quem é habitual em cada mapa.',
            },
            { type: 'h2', text: '3. Mandar um hamster para uma expedição' },
            {
                type: 'ol',
                items: [
                    'No Painel, toque em Enviar no cartão do hamster que está Pronto.',
                    'Confira a expedição. A duração já vem calculada com o bônus de tempo do hamster. Se o jogo mostrar outra, digite as horas certas em "Duração".',
                    'Se você mandou no jogo alguns minutos antes de registrar aqui, preencha "Saiu há (minutos)" para o relógio ficar igual ao do jogo.',
                    'Toque em Confirmar. O cartão passa para Fora, com a contagem do tempo que falta.',
                ],
            },
            {
                type: 'p',
                text: 'Usou um Speed Up ou o tempo ficou diferente? Toque em "Ajustar tempo" e diga quanto falta. O aviso de retorno e o descanso se ajustam juntos. Se registrou por engano, use "Apagar envio".',
            },
            { type: 'h2', text: '4. Mandar para o Freon' },
            {
                type: 'p',
                text: 'O Freon aparece na mesma lista de destinos. Ele funciona diferente das expedições: sempre 24 horas rodando e mais 24 horas de descanso, sem efeito das habilidades do hamster, e cabem até 3 hamsters ao mesmo tempo. O gerenciador mostra quantas vagas estão em uso e não deixa mandar um quarto. Como o Freon não falha, o descanso já começa sozinho quando as 24 horas terminam.',
            },
            { type: 'h2', text: '5. Concluiu ou Falhou: como o descanso é calculado' },
            {
                type: 'p',
                text: 'Quando a expedição termina, o cartão fica como Voltou e mostra dois botões. Toque em Concluiu se o hamster voltou bem ou em Falhou se ele não sobreviveu. O descanso conta a partir da hora em que a expedição terminou, e não da hora em que você tocou no botão.',
            },
            {
                type: 'ul',
                items: [
                    'Depois de concluir, o descanso base é de 24 horas.',
                    'Depois de falhar, o descanso base dobra para 48 horas.',
                    'O bônus de descanso do hamster reduz esse valor. Exemplo: o SOLaire tem -25%, então descansa 18 horas depois de concluir e 36 horas depois de falhar.',
                    'O revezamento de descanso (Rest Relay, do Set dos Piratas) tira alguns minutos por hora completa da expedição.',
                    'Hamsters que não descansam, como a Kitsumi, já ficam prontos na hora.',
                    'Se o hamster pulou o descanso (por exemplo com a Hora Extra ou um energético), use "Concluiu e pulou o descanso" ou, depois, "Já está pronto".',
                ],
            },
            {
                type: 'p',
                text: 'Marcou o resultado errado? Toque em "Corrigir resultado" enquanto o hamster está descansando e marque de novo.',
            },
            { type: 'h2', text: '6. Ativar os avisos' },
            {
                type: 'p',
                text: 'Toque em "Ativar avisos" no topo do gerenciador e permita as notificações. Você recebe um aviso quando um hamster volta da expedição, quando sai do Freon e quando termina o descanso.',
            },
            {
                type: 'p',
                text: 'Um site gratuito como este não tem servidor próprio para mandar notificações, então os avisos do próprio gerenciador só tocam enquanto ele está aberto, mesmo que em outra aba ou minimizado no computador. No celular, o sistema pausa o app depois de fechado, e por isso existem duas opções extras:',
            },
            {
                type: 'ul',
                items: [
                    'ntfy (opcional e gratuito): instale o app ntfy no celular, gere um tópico na aba "Avisos e backup", assine esse tópico no app e ligue a opção. O gerenciador agenda o aviso no ntfy quando você manda o hamster, e ele chega mesmo com tudo fechado. O ntfy agenda até 3 dias à frente e não pede cadastro. Quem souber o nome do tópico pode ver os avisos, então use o nome aleatório.',
                    'Calendário: o botão Calendário em cada cartão baixa um lembrete com alarme na hora certa, para abrir na agenda do celular.',
                ],
            },
            { type: 'h2', text: '7. Instalar no celular' },
            {
                type: 'p',
                text: 'Instalado, o gerenciador abre como um app, em tela cheia e com ícone próprio. No Android ele também passa a mostrar os avisos com mais confiança.',
            },
            {
                type: 'ol',
                items: [
                    'Android (Chrome): abra o gerenciador, toque em "Instalar app" no topo da página ou no menu ⋮ e depois em "Instalar app" ou "Adicionar à tela inicial".',
                    'iPhone e iPad (Safari, iOS 16.4 ou mais novo): abra o gerenciador no Safari, toque em Compartilhar, depois em "Adicionar à Tela de Início". Abra o app pelo ícone novo e só então toque em "Ativar avisos". No iPhone os avisos não funcionam fora do app instalado.',
                    'Computador (Chrome ou Edge): clique no ícone de instalar na barra de endereço.',
                ],
            },
            {
                type: 'p',
                text: 'O app instalado guarda os dados separados do navegador em alguns aparelhos, principalmente no iPhone. Se você já tinha cadastrado tudo no navegador, faça um backup lá e importe dentro do app.',
            },
            { type: 'h2', text: '8. Ler as estatísticas' },
            {
                type: 'p',
                text: 'A aba Estatísticas mostra, para cada hamster em cada expedição, quantas vezes ele foi, quantas concluiu, quantas falhou, a taxa de sucesso e o total de horas fora. Use para descobrir quem aguenta os mapas mais difíceis e quem vale mais a pena deixar nos mais curtos. Logo abaixo ficam os últimos envios, e dá para apagar um registro feito por engano.',
            },
            { type: 'h2', text: '9. Levar os dados para outro aparelho' },
            {
                type: 'ol',
                items: [
                    'No aparelho de origem, abra "Avisos e backup" e toque em "Baixar backup" (ou "Copiar como texto").',
                    'Mande o arquivo ou o texto para o outro aparelho, por exemplo pelo WhatsApp ou e-mail para você mesmo.',
                    'No outro aparelho, toque em "Importar arquivo" ou cole o texto e toque em "Importar texto colado".',
                ],
            },
            {
                type: 'p',
                text: 'O backup leva os hamsters, as expedições habituais, os ajustes de horas, o histórico e quem está fora agora, com a data e a hora exatas de saída e de volta. Por isso, ao importar, o tempo que falta já aparece certo, sem precisar ajustar. Se o ntfy estiver ligado, os avisos futuros são agendados de novo. Importar substitui os dados do aparelho de destino, então sempre importe o backup mais recente.',
            },
            { type: 'h2', text: '10. Quando a temporada muda' },
            {
                type: 'p',
                text: 'A lista de expedições fica num arquivo do site e é atualizada a cada temporada. Se o jogo mudar antes, ajuste as horas na aba Expedições, esconda um mapa que saiu ou adicione um novo. Esses ajustes valem só para o seu aparelho e vão junto no backup.',
            },
            {
                type: 'faq',
                items: [
                    {
                        q: 'Os números batem sempre com o jogo?',
                        a: 'As regras foram reunidas a partir do blog e do FAQ oficiais do RollerCoin e de guias da comunidade, mas o jogo muda com frequência. Os pontos ainda não confirmados aparecem marcados na vitrine. Na dúvida, vale o que o jogo mostra, e você pode ajustar duração e descanso à mão.',
                    },
                    {
                        q: 'Meus dados vão para algum lugar?',
                        a: 'Não. Ficam só no seu aparelho. A única exceção é se você ligar o ntfy: aí o nome do hamster, o destino e o horário do aviso vão para o servidor do ntfy, para ele poder mandar a notificação.',
                    },
                    {
                        q: 'Limpei o navegador e perdi tudo. Tem como recuperar?',
                        a: 'Só com um backup. Baixe um de vez em quando, principalmente antes de limpar o navegador ou trocar de celular.',
                    },
                ],
            },
            { type: 'links', items: [{ label: 'Vitrine com todos os hamsters', to: '/hamsters' }] },
            { type: 'p', text: AVISO_INDEPENDENTE },
        ],
    },
];

// ---------------------------------------------------------------------------
// Páginas institucionais
// ---------------------------------------------------------------------------
export const pages = [
    {
        path: '/sobre',
        title: 'Sobre o RK FOX | RK FOX',
        description:
            'Quem faz o RK FOX, para que servem as ferramentas de RollerCoin do site e como o projeto se mantém.',
        heading: 'Sobre o RK FOX',
        blocks: [
            {
                type: 'p',
                text: 'O RK FOX é um canal no YouTube e uma comunidade no Telegram sobre RollerCoin. Este site nasceu para reunir, num lugar só, as ferramentas que a comunidade usa no dia a dia para planejar a sala, comparar trocas de mineradores e entender quanto o poder da conta rende em cada moeda.',
            },
            { type: 'h2', text: 'Para que servem as ferramentas' },
            {
                type: 'p',
                text: 'O RollerCoin tem muitos números: poder, bônus, sets, ligas, poder da rede e recompensas de bloco. As ferramentas fazem essas contas por você a partir dos dados públicos do seu perfil, para que cada decisão de compra, venda, troca ou queima seja tomada sabendo o efeito no seu poder e nos seus ganhos.',
            },
            { type: 'h2', text: 'Independência e transparência' },
            { type: 'p', text: AVISO_INDEPENDENTE },
            {
                type: 'p',
                text: 'O site é gratuito. Para se manter, ele pode exibir anúncios e contém links de indicação, como o link de cadastro no RollerCoin e algumas ofertas de parceiros. Se você se cadastrar por um desses links, o RK FOX pode receber uma recompensa, sem custo extra para você.',
            },
            { type: 'h2', text: 'Fale com a gente' },
            {
                type: 'p',
                text: `Sugestões de ferramentas, correções e parcerias podem ser enviadas para ${SITE.email}. Você também encontra o RK FOX no YouTube e no Telegram.`,
            },
            { type: 'links', items: [{ label: 'Página de contato', to: '/contato' }] },
        ],
    },
    {
        path: '/contato',
        title: 'Contato | RK FOX',
        description: 'Como falar com o RK FOX: e-mail, YouTube e comunidade no Telegram.',
        heading: 'Contato',
        blocks: [
            {
                type: 'p',
                text: 'Para dúvidas sobre as ferramentas, avisos de erro, sugestões ou propostas de parceria, escreva para o e-mail abaixo. Ao relatar um erro, diga qual ferramenta você usava e o que apareceu na tela, isso ajuda a corrigir mais rápido.',
            },
            {
                type: 'ul',
                items: [
                    `E-mail: ${SITE.email}`,
                    'YouTube: @RKFox',
                    'Telegram: comunidade RK FOX (link na página inicial)',
                ],
            },
            {
                type: 'p',
                text: 'O RK FOX não tem acesso à sua conta do RollerCoin e nunca pede senha, códigos de verificação ou dados de pagamento. Problemas com saques, compras ou a sua conta devem ser tratados direto com o suporte do RollerCoin.',
            },
        ],
    },
    {
        path: '/privacidade',
        title: 'Política de Privacidade | RK FOX',
        description:
            'Como o site RK FOX trata dados, cookies e anúncios, quais serviços de terceiros usa e como exercer seus direitos pela LGPD.',
        heading: 'Política de Privacidade',
        blocks: [
            {
                type: 'p',
                text: 'Esta política explica quais informações o site RK FOX (rk-fox.github.io) usa, para quê e com quem elas são compartilhadas. Última atualização: 13 de dezembro de 2026.',
            },
            { type: 'h2', text: 'Dados que você informa' },
            {
                type: 'ul',
                items: [
                    'Nome ou link do perfil do RollerCoin: usado para buscar os dados públicos do perfil (poder, bônus, sala e liga). A consulta passa por um servidor intermediário do RK FOX, que só repassa o pedido ao RollerCoin.',
                    'Texto do inventário colado nas ferramentas: processado no seu próprio navegador e não enviado ao RK FOX.',
                    'Pedido de inclusão no Ranking: o nick e o link do avatar que você preenche são gravados numa planilha do RK FOX para montar o ranking.',
                ],
            },
            {
                type: 'p',
                text: 'O site não tem cadastro, não pede senha e não coleta dados de pagamento.',
            },
            { type: 'h2', text: 'Dados coletados automaticamente' },
            {
                type: 'ul',
                items: [
                    'Contador de acessos: cada ferramenta registra um acesso anônimo num serviço do Google (Apps Script), sem nome nem identificação do visitante.',
                    'Armazenamento local: o site guarda no seu navegador uma cópia da tabela de mineradores para carregar mais rápido. Você pode apagar a qualquer momento limpando os dados do site no navegador.',
                    'Registros técnicos da hospedagem: o site é hospedado no GitHub Pages, que pode registrar dados técnicos como endereço IP para segurança e funcionamento do serviço.',
                ],
            },
            { type: 'h2', text: 'Cookies e anúncios' },
            {
                type: 'p',
                text: 'O site pode exibir anúncios do Google AdSense. Fornecedores terceiros, incluindo o Google, usam cookies para veicular anúncios com base em visitas anteriores do usuário a este e a outros sites. O uso de cookies de publicidade permite que o Google e os parceiros dele exibam anúncios com base nas suas visitas a este site e a outros sites na internet.',
            },
            {
                type: 'p',
                text: 'Você pode desativar a publicidade personalizada nas Configurações de anúncios do Google (adssettings.google.com) e saber mais sobre como o Google usa dados em policies.google.com/technologies/ads. Também é possível bloquear ou apagar cookies nas configurações do seu navegador.',
            },
            { type: 'h2', text: 'Serviços de terceiros' },
            {
                type: 'ul',
                items: [
                    'RollerCoin: fonte dos dados públicos de perfil, rede e moedas.',
                    'Google (Sheets, Apps Script, Fonts e AdSense): planilha de mineradores, contador de acessos, ranking, fontes do site e anúncios.',
                    'CoinGecko: preços das moedas, consultados pelo próprio RK FOX duas vezes por dia, sem dados de visitantes.',
                    'GitHub Pages e redes de distribuição de conteúdo (CDN): hospedagem e bibliotecas do site.',
                ],
            },
            {
                type: 'p',
                text: 'O site também contém links de indicação para o RollerCoin e para ofertas de parceiros. Ao clicar, você passa a seguir a política de privacidade do site de destino.',
            },
            { type: 'h2', text: 'Seus direitos' },
            {
                type: 'p',
                text: `Pela Lei Geral de Proteção de Dados (LGPD), você pode pedir acesso, correção ou exclusão dos seus dados, como a retirada do seu nick do Ranking. Envie o pedido para ${SITE.email}.`,
            },
            { type: 'h2', text: 'Alterações' },
            {
                type: 'p',
                text: 'Esta política pode mudar quando o site ganhar novos recursos. A data da última atualização fica sempre no topo da página.',
            },
        ],
    },
];

// ---------------------------------------------------------------------------
// Guias (artigos)
// ---------------------------------------------------------------------------
export const guidesIndex = {
    path: '/guias',
    title: 'Guias de RollerCoin em português | RK FOX',
    description:
        'Guias em português para entender o RollerCoin: como o bônus multiplica o poder, como os ganhos por bloco são calculados e como decidir trocas e saídas de mineradores.',
    heading: 'Guias de RollerCoin',
    blocks: [
        {
            type: 'p',
            text: 'Textos curtos que explicam a lógica por trás das ferramentas do RK FOX. A ideia é você entender o que cada número significa e conseguir decidir sozinho, mesmo sem calculadora por perto.',
        },
    ],
};

export const guides = [
    {
        slug: 'bonus-e-poder-total',
        path: '/guias/bonus-e-poder-total',
        date: '2026-12-13',
        title: 'Como o bônus multiplica o seu poder no RollerCoin | RK FOX',
        description:
            'Entenda a diferença entre poder base, bônus e poder total no RollerCoin e por que um minerador com bônus alto pode valer mais do que o próprio poder.',
        heading: 'Como o bônus multiplica o seu poder no RollerCoin',
        summary: 'Poder base, bônus e poder total: por que um minerador pequeno pode pesar muito na conta.',
        blocks: [
            {
                type: 'p',
                text: 'Quem começa no RollerCoin costuma olhar só o poder de cada minerador. Só que o número que de fato define quanto você minera é o poder total, e ele depende de duas partes: o poder base e o bônus. Entender essa conta muda a forma de escolher, comprar e vender máquinas.',
            },
            { type: 'h2', text: 'As três medidas' },
            {
                type: 'ul',
                items: [
                    'Poder base: a soma do poder de todos os mineradores da sala.',
                    'Bônus: a soma dos percentuais de bônus dos mineradores e dos sets completos, entre outras fontes.',
                    'Poder total: o poder base multiplicado por (1 + bônus). É esse valor que as ferramentas do RK FOX usam para calcular ganhos.',
                ],
            },
            { type: 'h2', text: 'Um exemplo com números' },
            {
                type: 'p',
                text: 'Uma conta com 10 PH/s de poder base e 150% de bônus tem 10 × 2,5 = 25 PH/s de poder total. Agora imagine tirar da sala um minerador de 1 PH/s que dá 5% de bônus. Sobram 9 PH/s de poder base e 145% de bônus, o que dá 9 × 2,45 = 22,05 PH/s. A conta perdeu 2,95 PH/s de poder total, quase o triplo do poder da máquina que saiu.',
            },
            {
                type: 'p',
                text: 'O motivo é que o bônus de um minerador não vale só para ele: vale para a sala inteira. Quanto maior o seu poder base, mais cada ponto percentual de bônus pesa. Por isso, em contas grandes, máquinas fracas com bônus alto costumam ser as últimas a sair.',
            },
            { type: 'h2', text: 'O que isso muda nas suas decisões' },
            {
                type: 'ul',
                items: [
                    'Compare trocas pelo ganho de poder total, não pelo poder do minerador novo.',
                    'Desconfie de vender máquinas com bônus alto só porque o poder delas é baixo.',
                    'Lembre que quebrar um set tira o bônus do conjunto inteiro, não só o da peça vendida.',
                ],
            },
            {
                type: 'p',
                text: 'O Planejador de Salas faz essa conta para cada minerador da sua sala e mostra qual pesa menos. A Calculadora de Eficiência faz a mesma conta para uma troca específica e diz quanto você paga por cada EH/s ganho.',
            },
            {
                type: 'links',
                items: [
                    { label: 'Abrir o Planejador de Salas', to: '/whale' },
                    { label: 'Abrir a Calculadora de Eficiência', to: '/efficiency' },
                ],
            },
        ],
    },
    {
        slug: 'como-calcular-ganhos',
        path: '/guias/como-calcular-ganhos',
        date: '2026-12-13',
        title: 'Como calcular quanto você ganha por bloco, dia e mês no RollerCoin | RK FOX',
        description:
            'A conta por trás dos ganhos no RollerCoin: sua parte no bloco, o poder da rede, a duração do bloco e o tempo até o saque mínimo.',
        heading: 'Como calcular quanto você ganha por bloco, dia e mês',
        summary: 'A fórmula da sua parte no bloco e como chegar ao ganho diário, mensal e ao prazo de saque.',
        blocks: [
            {
                type: 'p',
                text: 'No RollerCoin, cada moeda tem a própria mineração: um bloco com uma recompensa fixa, uma duração e um grupo de jogadores dividindo essa recompensa. A sua parte depende de quanto do poder daquele grupo é seu. Com três números dá para estimar quanto você ganha.',
            },
            { type: 'h2', text: 'A sua parte em cada bloco' },
            {
                type: 'p',
                text: 'A conta usada pela Calculadora de Farm é: sua parte = seu poder ÷ (poder da rede + seu poder) × recompensa do bloco. Se a rede de uma moeda tem 2.475 PH/s e você coloca 25 PH/s nela, a sua fatia é 25 ÷ 2.500 = 1% de cada bloco. Os números deste exemplo são ilustrativos.',
            },
            { type: 'h2', text: 'Do bloco para o dia e o mês' },
            {
                type: 'p',
                text: 'Um dia tem 86.400 segundos. Dividindo pela duração do bloco, você sabe quantos blocos acontecem por dia: com blocos de 10 minutos, são 144. O ganho diário é a sua parte por bloco vezes esse número, e o mensal é o diário vezes 30.',
            },
            { type: 'h2', text: 'Quanto tempo até o saque' },
            {
                type: 'p',
                text: 'Cada moeda tem um valor mínimo para saque. Dividindo esse mínimo pelo seu ganho diário, você tem uma ideia de quantos dias leva para poder retirar. Isso ajuda a escolher entre uma moeda que rende um pouco mais e outra que chega ao saque bem antes.',
            },
            { type: 'h2', text: 'A sua liga define com quem você divide o bloco' },
            {
                type: 'p',
                text: 'O poder da rede que entra na conta não é o do jogo inteiro: é o da sua liga. A Calculadora de Farm busca, para a liga do seu perfil, o poder da rede, a recompensa e a duração do bloco de cada moeda. Ou seja, você só disputa cada bloco com os jogadores que estão na mesma liga e minerando a mesma moeda.',
            },
            {
                type: 'p',
                text: 'A liga também decide quais moedas você pode minerar. Na lista que a calculadora usa hoje, a Bronze 1 começa com poucas moedas e cada divisão acima libera outras. A partir da Diamante a lista muda de novo, e o RLT deixa de aparecer. Por isso duas pessoas com o mesmo poder, em ligas diferentes, podem ter ganhos bem diferentes.',
            },
            {
                type: 'p',
                text: 'Quando o seu poder passa do teto da sua divisão, você muda de liga, e todos esses números mudam juntos: rede, recompensas e moedas. O guia de ligas explica como isso funciona e quando vale a pena segurar o poder abaixo do teto.',
            },
            { type: 'links', items: [{ label: 'Ler o guia de ligas', to: '/guias/ligas-do-rollercoin' }] },
            { type: 'h2', text: 'Por que o resultado muda todo dia' },
            {
                type: 'ul',
                items: [
                    'O poder da rede de cada moeda sobe e desce conforme os jogadores mudam a distribuição.',
                    'O preço das moedas varia, então o valor em dólar e real também.',
                    'As moedas disponíveis e a rede com quem você divide dependem da sua liga.',
                ],
            },
            {
                type: 'p',
                text: 'Por isso vale refazer a conta com frequência. A Calculadora de Farm busca os dados do dia da consulta e faz tudo de uma vez, para todas as moedas da sua liga.',
            },
            { type: 'links', items: [{ label: 'Abrir a Calculadora de Farm', to: '/farm' }] },
        ],
    },
    {
        slug: 'vale-a-pena-trocar-minerador',
        path: '/guias/vale-a-pena-trocar-minerador',
        date: '2026-12-13',
        title: 'Vale a pena trocar de minerador? Como medir o custo por poder | RK FOX',
        description:
            'Um jeito simples de decidir trocas de mineradores no RollerCoin: calcule o ganho real de poder total e quanto RLT você paga por cada EH/s.',
        heading: 'Vale a pena trocar de minerador? Como medir o custo por poder',
        summary: 'Custo líquido, ganho real de poder e custo por EH/s para comparar trocas entre si.',
        blocks: [
            {
                type: 'p',
                text: 'Toda troca de minerador tem dois lados: o que você paga e o que você ganha de poder total. Olhar só o preço ou só o poder da máquina nova leva a decisões ruins. O jeito mais justo de comparar trocas é calcular o custo por unidade de poder ganho.',
            },
            { type: 'h2', text: 'Passo 1: o custo líquido' },
            {
                type: 'p',
                text: 'Custo líquido é o preço do minerador que entra menos o que você recebe vendendo o que sai. Se você compra uma máquina por 30 RLT e vende outra por 12 RLT, o custo líquido é 18 RLT.',
            },
            { type: 'h2', text: 'Passo 2: o ganho real' },
            {
                type: 'p',
                text: 'Recalcule o poder total da conta sem a máquina que sai e com a que entra, sempre com o bônus: poder base × (1 + bônus). O ganho real é a diferença entre esse total e o atual. Como o bônus de cada máquina vale para a sala toda, o ganho real pode ser bem maior ou bem menor do que a diferença de poder entre as duas máquinas.',
            },
            { type: 'h2', text: 'Passo 3: o custo por EH/s' },
            {
                type: 'p',
                text: 'Divida o custo líquido pelo ganho real em EH/s. O resultado diz quanto RLT você paga por cada EH/s acrescentado. Quanto menor, melhor. Com esse número você compara trocas de tamanhos diferentes na mesma régua.',
            },
            {
                type: 'p',
                text: 'Na Calculadora de Eficiência, o RK FOX usa estas faixas de referência: até 1,30 RLT por EH/s é excelente, até 2,10 é ok e acima disso é caro. Elas servem para comparar opções, não são uma regra do jogo, e podem mudar com o mercado.',
            },
            { type: 'h2', text: 'Cuidado com a mudança de liga' },
            DESTAQUE_LIGA,
            {
                type: 'p',
                text: 'Um exemplo com números inventados, só para mostrar o efeito. Numa certa moeda, imagine que a rede da Ouro 3 some 1.000 EH/s e a da Platina 1 some 4.000 EH/s, com a mesma recompensa por bloco. Com 19,9 EH/s na Ouro 3, a sua parte é cerca de 2% de cada bloco (19,9 ÷ 1.019,9). Se uma troca leva você a 20,5 EH/s e você passa para a Platina 1, a sua parte cai para cerca de 0,5% (20,5 ÷ 4.020,5). O poder subiu 3%, e o ganho naquela moeda caiu para perto de um quarto.',
            },
            {
                type: 'p',
                text: 'Na vida real a recompensa do bloco e as moedas também podem mudar de uma liga para outra, então o resultado pode ser melhor ou pior que o do exemplo. Para comparar, rode a Calculadora de Farm com o seu perfil e depois com o perfil público de um jogador que já está na base da liga seguinte. Se não compensar, use o teto de liga do Organizador de Sala para montar a melhor sala sem passar do limite.',
            },
            {
                type: 'links',
                items: [
                    { label: 'Abrir a Calculadora de Farm', to: '/farm' },
                    { label: 'Abrir o Organizador de Sala', to: '/organizer' },
                    { label: 'Ler o guia de ligas', to: '/guias/ligas-do-rollercoin' },
                ],
            },
            { type: 'h2', text: 'Erros comuns' },
            {
                type: 'ul',
                items: [
                    'Vender uma máquina com bônus alto para comprar outra com mais poder e menos bônus, e acabar com menos poder total.',
                    'Esquecer que a máquina vendida fazia parte de um set e perder o bônus do conjunto.',
                    'Comparar trocas pelo preço total, e não pelo custo de cada EH/s ganho.',
                    'Passar do teto da liga sem conferir se a liga seguinte paga mais.',
                ],
            },
            { type: 'links', items: [{ label: 'Abrir a Calculadora de Eficiência', to: '/efficiency' }] },
        ],
    },
    {
        slug: 'ligas-do-rollercoin',
        path: '/guias/ligas-do-rollercoin',
        date: '2026-12-13',
        title: 'Ligas do RollerCoin: tetos de poder, recompensas e quando subir | RK FOX',
        description:
            'Como as ligas do RollerCoin funcionam: divisões por poder, tetos de cada liga, divisão das recompensas e por que subir de liga pode diminuir o seu farm.',
        heading: 'Ligas do RollerCoin: tetos, recompensas e quando vale subir',
        summary: 'Divisões por poder, o teto de cada uma e por que subir de liga nem sempre aumenta o ganho.',
        blocks: [
            {
                type: 'p',
                text: 'No RollerCoin, os jogadores são separados em ligas de acordo com o poder total. Cada liga tem a própria mineração: as próprias moedas, o próprio poder de rede e as próprias recompensas. Entender em que liga você está, e quanto falta para o teto dela, muda a forma de planejar compras e trocas.',
            },
            { type: 'h2', text: 'As ligas e as divisões' },
            {
                type: 'p',
                text: 'Há sete ligas, da mais baixa para a mais alta: Bronze, Prata, Ouro, Platina, Diamante, Titan e Esmeralda, cada uma com três divisões (I, II e III). Acima da Esmeralda fica a Lenda. Cada divisão tem um teto de poder: passando dele, você sobe para a divisão seguinte.',
            },
            { type: 'h2', text: 'Tetos de poder de cada divisão' },
            { type: 'p', text: 'Estes são os tetos que o RK FOX usa hoje no Organizador de Sala. Os números usam vírgula decimal: 24,999 PH/s é quase 25 PH/s.' },
            { type: 'ul', items: leagueCapLines() },
            {
                type: 'p',
                text: 'O RollerCoin pode mudar esses limites. Se o número do jogo for diferente, vale o do jogo, e a tabela daqui será atualizada.',
            },
            { type: 'h2', text: 'Como as recompensas são divididas' },
            {
                type: 'p',
                text: 'Cada moeda tem blocos com uma recompensa fixa. Dentro de uma liga, essa recompensa é dividida entre os jogadores daquela liga que estão minerando a moeda, na proporção do poder de cada um. A Calculadora de Farm faz exatamente essa conta: busca o poder da rede, a recompensa e a duração do bloco da sua liga e calcula a sua parte.',
            },
            {
                type: 'p',
                text: 'As moedas também mudam com a liga. Na lista que a calculadora usa hoje, a Bronze 1 tem poucas moedas e cada divisão acima libera mais algumas. A partir da Diamante a lista muda, e o RLT deixa de aparecer.',
            },
            { type: 'h2', text: 'Subir de liga pode diminuir o seu ganho' },
            DESTAQUE_LIGA,
            {
                type: 'p',
                text: 'Quem acabou de subir fica na base da nova liga, com pouco poder perto dos outros jogadores dela. Quem está logo abaixo do teto fica no topo da liga anterior, entre jogadores mais fracos. Dependendo da rede e da recompensa de cada liga, o topo da liga de baixo pode render mais do que a base da liga de cima. Na prática, muitos jogadores seguram o poder um pouco abaixo do teto até terem poder suficiente para chegar bem na liga seguinte.',
            },
            {
                type: 'p',
                text: 'Exemplo com números inventados: numa moeda em que a rede da Ouro 3 soma 1.000 EH/s e a da Platina 1 soma 4.000 EH/s, com a mesma recompensa por bloco, quem tem 19,9 EH/s na Ouro 3 fica com cerca de 2% de cada bloco. Com 20,5 EH/s na Platina 1, a parte cai para cerca de 0,5%.',
            },
            { type: 'h2', text: 'Como usar as ferramentas para decidir' },
            {
                type: 'ol',
                items: [
                    'Rode a Calculadora de Farm com o seu perfil para ver quanto você ganha hoje na sua liga.',
                    'Rode a mesma calculadora com o perfil público de um jogador que está na base da liga seguinte, para ver as moedas e a rede de lá.',
                    'Compare o ganho por dia nas moedas que você costuma minerar.',
                    'Se a liga de cima não compensar ainda, use o teto de liga do Organizador de Sala para montar a melhor sala sem passar do limite.',
                    'Antes de cada troca, confira na Calculadora de Eficiência se o poder ganho vale o custo.',
                ],
            },
            {
                type: 'links',
                items: [
                    { label: 'Abrir a Calculadora de Farm', to: '/farm' },
                    { label: 'Abrir o Organizador de Sala', to: '/organizer' },
                    { label: 'Abrir a Calculadora de Eficiência', to: '/efficiency' },
                ],
            },
            {
                type: 'faq',
                items: [
                    {
                        q: 'Em quanto tempo eu mudo de liga depois de passar do teto?',
                        a: 'Isso depende das regras do RollerCoin, que podem mudar. Confira no próprio jogo quando a sua liga é atualizada.',
                    },
                    {
                        q: 'Se o meu poder cair, eu volto para a liga de baixo?',
                        a: 'A liga acompanha o poder total, então uma queda grande pode levar você de volta. Confira no jogo como e quando isso acontece.',
                    },
                    {
                        q: 'Por que o Organizador de Sala sugere um teto?',
                        a: 'Quando você carrega o perfil, o Organizador lê a sua liga e sugere o teto dela. Assim a otimização monta a melhor sala sem passar do limite, para você não subir de liga sem querer.',
                    },
                ],
            },
        ],
    },
    {
        slug: 'qual-minerador-tirar-da-sala',
        path: '/guias/qual-minerador-tirar-da-sala',
        date: '2026-12-13',
        title: 'Qual minerador tirar da sala quando ela está cheia | RK FOX',
        description:
            'Como escolher qual minerador remover da sua sala no RollerCoin: impacto no poder total, sets, máquinas repetidas e negociabilidade.',
        heading: 'Qual minerador tirar da sala quando ela está cheia',
        summary: 'Impacto no poder total, sets, repetidos e negociabilidade: o que olhar antes de tirar uma máquina.',
        blocks: [
            {
                type: 'p',
                text: 'Com a sala cheia, cada minerador novo exige tirar outro. A escolha errada pode custar mais poder do que a máquina nova acrescenta. Estes são os pontos que vale olhar antes de decidir.',
            },
            { type: 'h2', text: '1. O impacto no poder total' },
            {
                type: 'p',
                text: 'Para cada máquina, pergunte quanto poder total a conta perderia sem ela. Esse impacto junta o poder da máquina e o bônus que ela dá para a sala inteira. A candidata ideal para sair é a de menor impacto.',
            },
            { type: 'h2', text: '2. Sets completos' },
            {
                type: 'p',
                text: 'Se a máquina faz parte de um set completo, tirá-la quebra o conjunto e leva junto o bônus de set. Uma peça fraca de um set pode ter impacto bem maior do que parece.',
            },
            { type: 'h2', text: '3. Repetidos e negociabilidade' },
            {
                type: 'p',
                text: 'Máquinas que podem ser vendidas no marketplace viram RLT quando saem. As que não podem só servem para ficar na sala, ir para o inventário ou ser usadas em eventos de queima. Na hora de abrir espaço, considere esse destino: tirar uma máquina negociável e vendê-la pode pagar parte da troca.',
            },
            { type: 'h2', text: '4. Tamanho' },
            {
                type: 'p',
                text: 'Mineradores de 2 células ocupam o espaço de dois de 1 célula. Compare o impacto por célula ocupada quando a troca envolve tamanhos diferentes.',
            },
            { type: 'h2', text: 'Como fazer isso rápido' },
            {
                type: 'p',
                text: 'O Planejador de Salas calcula o impacto de cada máquina da sua sala, já considerando bônus e sets, e mostra as 10 de menor impacto. O Organizador de Sala permite testar a montagem inteira, com o inventário, antes de mexer na conta.',
            },
            {
                type: 'links',
                items: [
                    { label: 'Abrir o Planejador de Salas', to: '/whale' },
                    { label: 'Abrir o Organizador de Sala', to: '/organizer' },
                ],
            },
        ],
    },
];

export const newsIndex = {
    path: '/novidades',
    title: 'Novidades do RollerCoin explicadas | RK FOX',
    description:
        'As novidades do blog oficial do RollerCoin explicadas em português, com o que muda para o jogador.',
    heading: 'Novidades do RollerCoin',
    blocks: [
        {
            type: 'p',
            text: 'Resumos em português das novidades publicadas no blog oficial do RollerCoin, com o que cada mudança significa na prática. Cada texto traz o link da publicação original.',
        },
    ],
};

export const notFound = {
    path: '/404',
    title: 'Página não encontrada | RK FOX',
    description: SITE.defaultDescription,
    heading: 'Página não encontrada',
    blocks: [
        { type: 'p', text: 'O endereço que você abriu não existe ou mudou de lugar.' },
        { type: 'links', items: [{ label: 'Voltar para o início', to: '/' }, { label: 'Ver os guias', to: '/guias' }] },
    ],
};

// ---------------------------------------------------------------------------
// Vitrine de hamsters (os dados de cada hamster ficam em content/hamsters.json)
// ---------------------------------------------------------------------------
export const hamstersIndex = {
    path: '/hamsters',
    title: 'Vitrine de Hamsters do RollerCoin: atributos, habilidades e sets | RK FOX',
    description:
        'Todos os hamsters de expedição do RollerCoin em português: Vida, Força e Sorte, habilidades explicadas, Habilidade Suprema, Construtor de Habilidades e sets.',
    heading: 'Vitrine de Hamsters do RollerCoin',
};

export const hamsterMeta = (h) => ({
    path: `/hamsters/${h.slug}`,
    title: `${h.nome}: atributos, habilidades e set | Hamsters RollerCoin | RK FOX`,
    description: `${h.nome}, hamster de ${h.geracao}ª geração do RollerCoin. Vida ${h.vida}, Força ${h.forca}, Sorte ${h.sorte}. ${h.resumo}`.slice(0, 300),
});

// Normaliza um caminho ("/farm/" -> "/farm").
export const normalizePath = (p) => {
    if (!p) return '/';
    const clean = p.replace(/\/+$/, '');
    return clean === '' ? '/' : clean;
};

// Título e descrição de uma rota (usado para atualizar o <head> no navegador).
export const findMeta = (path, news = [], hamsters = []) => {
    const p = normalizePath(path);
    if (p === '/') return home;
    if (p === '/room-organizer') return tools.find((t) => t.path === '/organizer');
    const all = [...tools, ...pages, guidesIndex, ...guides, newsIndex];
    const hit = all.find((x) => x.path === p);
    if (hit) return hit;
    if (p === hamstersIndex.path) return hamstersIndex;
    const h = hamsters.find((x) => `/hamsters/${x.slug}` === p);
    if (h) return hamsterMeta(h);
    const n = news.find((x) => `/novidades/${x.slug}` === p);
    if (n) return { title: `${n.title} | RK FOX`, description: n.description };
    return null;
};
