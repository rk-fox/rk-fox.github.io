import React, { useEffect, useState } from 'react';
import { t } from './i18n';

// Espaço de anúncio no celular, no meio das páginas, entre uma seção e outra.
// Pensado para o bloco Adaptive da Bitmedia na medida de celular (300 x 250 px).
//
// Enquanto ANUNCIO_CELULAR for null, nada aparece: sem espaço em branco no site.
// Quando houver código, o espaço reserva a altura do anúncio antes de ele carregar,
// para a página não pular (sem CLS).
//
// Só é montado em telas de até 767 px de largura. No computador ficam as laterais
// (SideRails), e em telas maiores nada é carregado escondido aqui.
//
// Onde ele aparece: no meio dos guias e das novidades (num subtítulo perto da metade
// do texto) e nas páginas de ferramenta, entre a ferramenta e o texto explicativo.
// Fica fora da página inicial, das listas de guias e novidades, da vitrine de
// hamsters e das páginas fixas (sobre, contato, privacidade), porque ali ficaria
// colado em cartões e links que se toca por engano.
const ANUNCIO_CELULAR: React.ReactNode = null;
const ALTURA_PX = 250;

const CONSULTA = '(max-width: 767px)';

const useCelular = () => {
    const [celular, setCelular] = useState(false);
    useEffect(() => {
        const mq = window.matchMedia(CONSULTA);
        const atualizar = () => setCelular(mq.matches);
        atualizar();
        mq.addEventListener('change', atualizar);
        return () => mq.removeEventListener('change', atualizar);
    }, []);
    return celular;
};

export const MobileAdSlot: React.FC = () => {
    const celular = useCelular();
    if (!celular || !ANUNCIO_CELULAR) return null;
    return (
        <aside aria-label={t('Anúncio')} className="my-10 flex justify-center overflow-hidden" style={{ height: ALTURA_PX }}>
            {ANUNCIO_CELULAR}
        </aside>
    );
};

// Índice do subtítulo (h2) mais perto da metade do texto, para pôr o anúncio antes
// dele. Sem subtítulo depois do primeiro terço, devolve -1 e o anúncio fica de fora.
export const meioDoTexto = (blocks: { type: string }[]): number => {
    const meio = blocks.length / 2;
    let melhor = -1;
    blocks.forEach((b, i) => {
        if (b.type !== 'h2' || i < blocks.length / 3) return;
        if (melhor === -1 || Math.abs(i - meio) < Math.abs(melhor - meio)) melhor = i;
    });
    return melhor;
};
