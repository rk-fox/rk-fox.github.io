# Robô de alertas de poder

Avisa cada jogador, no Telegram, quando cai o poder dos hamsters, do Freon ou o temporário no RollerCoin.
Funciona sozinho: o jogador manda o nome ou o link do perfil ao bot, e o alerta liga. O site ainda não tem página para isto.

## Como ligar (uma vez só)

1. **Bot:** no Telegram, abra a conversa com o **@BotFather**, mande `/newbot`, escolha o nome e o usuário (precisa terminar em `bot`) e copie o token.
   Crie um bot novo só para isto. Não use o do monitor de preços, porque qualquer jogador vai poder conversar com ele.
2. **Cloudflare:** com esta pasta já na `main`, abra **Workers & Pages > Create application > GitHub** e escolha `rk-fox/rk-fox.github.io`.
   - Nome: `alerta-poder`
   - Pasta raiz (Root directory): `robo-alertas`
   - Comando de build: vazio. Comando de deploy: `npx wrangler deploy`
   - A primeira publicação funciona mesmo sem o token: o robô só fica parado até o passo 3.
   - Opcional, depois de criar: em **Settings > Build**, ponha `robo-alertas/*` em **Build watch paths** e desligue as prévias de outros branches, para só publicar quando esta pasta mudar na `main`.
3. **Segredo:** no Worker, em **Settings > Variables and Secrets**, adicione `TELEGRAM_TOKEN` como **Secret**, com o token do bot, e confirme em **Deploy**. Não mande o token em conversa nem ponha no código.

Em um ou dois minutos o robô se liga sozinho ao bot. A Cloudflare avisa que o agendador pode levar até 15 minutos para começar na primeira vez.
Para conferir, abra `https://alerta-poder.rk-foxx-159.workers.dev/info`: tem que aparecer `"ativo":true`.

Se o endereço do Worker for outro, troque `ENDERECO` em `wrangler.jsonc`, senão o Telegram não consegue entregar as mensagens ao robô.

## Regras (src/regras.js)

| Poder | Campo da API | Quando avisa |
| --- | --- | --- |
| Hamsters | `hamster_expedition_bonus_percent` | qualquer queda do bônus |
| Freon | `freon` | queda de 160 pontos ou mais no bônus, em % do poder dos miners (`FREON_MINIMO_PCT`) |
| Temporário | `temp` | queda maior que o poder dos miners (`TEMPORARIO_X_MINERS`) |

- Das 5h às 23h, lê cada perfil a cada 5 minutos (`INTERVALO_MIN`). Das 23h às 5h, a cada 30 (`INTERVALO_NOITE_MIN`), e às 5h todos voltam aos 5. Vale o horário de Brasília para todo mundo. Subida ou valor igual só é guardado.
- Antes de avisar, lê de novo depois de 10 segundos. Leitura com erro não conta como queda.
- Trocar de miner não gera aviso: o Freon e o temporário são comparados também em relação ao poder dos miners.
- Se o jogo não responder, o robô espaça as tentativas até 15 minutos.
- No Freon, o que interessa é o hamster que saiu. O líquido vaza aos poucos e não gera aviso, mesmo somando muitos vazamentos, porque cada leitura substitui a anterior. Se um tanque com 160% ou mais de líquido zerar de uma vez, o aviso sai do mesmo jeito: o jogo só mostra a soma.
- Quem tem o módulo Ham Efficiency baixo pode ter hamster que vale menos de 160% no Freon, e a saída dele não gera aviso. No nível 1, isso vale para todos.
- O robô não sabe se o hamster morreu ou concluiu, nem qual foi.

## Limites do plano gratuito

**Fase de testes: 10 pessoas** (`MAX_JOGADORES` em `src/regras.js`). Para abrir para mais gente, aumente esse número. Quem já está cadastrado continua.

O teto do plano gratuito é de 100 jogadores: 20 leituras por minuto × 5 minutos. Ele acompanha o intervalo: com 1 minuto cabem 20, com 10 cabem 200 e com 15 cabem 300. O que segura é o limite de 50 chamadas externas por execução.
O resto fica folgado: cerca de 1.440 execuções por dia, de 100 mil, e 30 mil gravações por dia, de 100 mil.

## Dados

Uma linha por jogador: número da conversa no Telegram, nome e identificador público do perfil, idioma e última leitura.
`/parar` (ou `/stop`) apaga a linha. Quem bloqueia o bot também sai da lista no próximo aviso.
Só a própria pessoa consegue se cadastrar, porque o alerta vai para a conversa de onde veio o pedido.

## Testes

`npm install` e `npm test`, dentro desta pasta. O jogo e o Telegram são simulados.
