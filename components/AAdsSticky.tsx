import React from 'react';
import { t } from './i18n';

// Anúncio fixo no rodapé da tela, da rede A-ADS (bloco 2467299, tamanho Adaptive).
// O código original da A-ADS fecha o anúncio com uma caixa de seleção escondida e CSS;
// aqui o botão de fechar faz o mesmo com o estado do React.
// A altura fica fixa (60 px no celular, 90 px no computador) para o anúncio não ocupar
// muito da tela e para o espaço de baixo da página ser reservado (ver Layout).
export const AADS_ALTURA = 'h-[60px] md:h-[90px]';

export const AAdsSticky: React.FC<{ onClose: () => void }> = ({ onClose }) => (
    <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, margin: 'auto', zIndex: 99999, textAlign: 'center', fontSize: 0 }}>
        <button
            type="button"
            onClick={onClose}
            aria-label={t('Fechar anúncio')}
            title={t('Fechar anúncio')}
            style={{ position: 'absolute', top: '50%', transform: 'translateY(-50%)', right: 24, borderRadius: 4, background: 'rgba(248, 248, 249, 0.70)', padding: 4, zIndex: 99999, cursor: 'pointer', border: 0, lineHeight: 0 }}
        >
            <svg fill="#000000" height="16px" width="16px" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 490 490" aria-hidden="true">
                <polygon points="456.851,0 245,212.564 33.149,0 0.708,32.337 212.669,245.004 0.708,457.678 33.149,490 245,277.443 456.851,490 489.292,457.678 277.331,245.004 489.292,32.337 " />
            </svg>
        </button>
        <div style={{ width: '100%', margin: 'auto', position: 'relative', zIndex: 99998 }}>
            <iframe
                data-aa="2467299"
                src="//acceptable.a-ads.com/2467299/?size=Adaptive"
                title={t('Anúncio')}
                className={`${AADS_ALTURA} block`}
                style={{ border: 0, padding: 0, width: '70%', overflow: 'hidden', margin: 'auto' }}
            />
        </div>
    </div>
);
