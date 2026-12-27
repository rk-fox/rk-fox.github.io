import React, { useEffect, useState } from 'react';
import { t } from './i18n';

// Áreas de anúncio nas laterais da página, só em telas largas.
//
// O conteúdo do site tem no máximo 1152 px de largura (max-w-6xl no Layout). Com uma
// coluna de 160 px e folga de cada lado, as laterais só cabem sem encostar no conteúdo
// a partir de 1536 px de largura. Exigimos também 760 px de altura, para a coluna de
// 600 px não descer até a faixa fixa do rodapé.
//
// As colunas ficam em position: fixed, fora do fluxo da página, então não empurram nada
// (sem CLS). Em telas menores, inclusive celulares, elas nem são montadas: nenhum
// anúncio escondido é carregado.
//
// Para ligar uma lateral, troque o null por um componente do anúncio (um iframe ou o
// código da rede). A unidade padrão é 160 x 600 px.
const LATERAL_ESQUERDA: React.ReactNode = null;
const LATERAL_DIREITA: React.ReactNode = null;

const CONSULTA = '(min-width: 1536px) and (min-height: 760px)';

const useTelaLarga = () => {
    const [larga, setLarga] = useState(false);
    useEffect(() => {
        const mq = window.matchMedia(CONSULTA);
        const atualizar = () => setLarga(mq.matches);
        atualizar();
        mq.addEventListener('change', atualizar);
        return () => mq.removeEventListener('change', atualizar);
    }, []);
    return larga;
};

const Coluna: React.FC<{ lado: 'left' | 'right'; children: React.ReactNode }> = ({ lado, children }) => (
    <aside
        aria-label={t('Anúncio')}
        className="fixed top-28 z-40 w-[160px] h-[600px] overflow-hidden"
        style={{ [lado]: 'max(16px, calc((100vw - 1152px) / 2 - 160px - 32px))' }}
    >
        {children}
    </aside>
);

export const SideRails: React.FC = () => {
    const larga = useTelaLarga();
    if (!larga || (!LATERAL_ESQUERDA && !LATERAL_DIREITA)) return null;
    return (
        <>
            {LATERAL_ESQUERDA && <Coluna lado="left">{LATERAL_ESQUERDA}</Coluna>}
            {LATERAL_DIREITA && <Coluna lado="right">{LATERAL_DIREITA}</Coluna>}
        </>
    );
};
