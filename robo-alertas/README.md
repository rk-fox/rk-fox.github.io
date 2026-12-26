# Robô de alertas de poder

Avisa cada jogador, no Telegram, quando cai o poder dos hamsters, do Freon ou o temporário no RollerCoin.
A página do site é `/alertas` (`pages/PowerAlerts.tsx`).

## Como ligar (uma vez só)

1. **Bot:** no Telegram, abra a conversa com o **@BotFather**, mande `/newbot`, escolha o nome e o usuário (precisa terminar em `bot`) e copie o token.
   Crie um bot novo só para isto. Não use o do monitor de preços, porque qualquer jogador vai poder conversar com ele.
2. **Cloudflare:** com esta pasta já na `main`, abra **Workers & Pages > Create application > GitHub** e escolha `rk-fox/rk-fox.github.io`.
   - Nome: `alerta-poder`
   - Pasta raiz (Root directory): `robo-alertas`
   - Comando de build: vazio. Comando de deploy: `npx wrangler deploy`
   - Se quiser, em **Build watch paths** ponha `robo-alertas/*`, para só publicar quando esta pasta mudar.
3. **Segredo:** no Worker, em **Settings > Variables and Secrets**, adicione `TELEGRAM_TOKEN` como **Secret**, com o token do bot. Não mande o token em conversa nem ponha no código.

Em um ou dois minutos o robô se liga sozinho ao bot. A Cloudflare avisa que o agendador pode levar até 15 minutos para começar na primeira vez.
Para conferir, abra `https://alerta-poder.rk-foxx-159.workers.dev/info`: tem que aparecer `"ativo":true`.

Se o endereço do Worker for outro, troque `ENDERECO` em `wrangler.jsonc` e `ROBO` em `pages/PowerAlerts.tsx`.

## Regras (src/regras.js)

| Poder | Campo da API | Quando avisa |
| --- | --- | --- |
| Hamsters | `hamster_expedition_bonus_percent` | qualquer queda do bônus |
| Freon | `freon` | queda de mais de 1% dele mesmo |
| Temporário | `temp` | queda maior que o poder dos miners (`TEMPORARIO_X_MINERS`) |

- Lê cada perfil a cada 15 minutos (`INTERVALO_MIN`). Subida ou valor igual só é guardado.
- Antes de avisar, lê de novo depois de 10 segundos. Leitura com erro não conta como queda.
- Trocar de miner não gera aviso: o Freon e o temporário são comparados também em relação ao poder dos miners.
- Se o jogo não responder, o robô espaça as tentativas até 15 minutos.
- O robô não sabe se o hamster morreu ou concluiu, nem qual foi.

## Limites do plano gratuito

Até 300 jogadores: 20 leituras por minuto × 15 minutos. O que segura é o limite de 50 chamadas externas por execução.
O resto fica folgado: cerca de 1.440 execuções por dia, de 100 mil, e 30 mil gravações por dia, de 100 mil.

## Dados

Uma linha por jogador: número da conversa no Telegram, nome e identificador público do perfil, idioma e última leitura.
`/parar` (ou `/stop`) apaga a linha. Quem bloqueia o bot também sai da lista no próximo aviso.
Só a própria pessoa consegue se cadastrar, porque o alerta vai para a conversa de onde veio o pedido.

## Testes

`npm install` e `npm test`, dentro desta pasta. O jogo e o Telegram são simulados.
