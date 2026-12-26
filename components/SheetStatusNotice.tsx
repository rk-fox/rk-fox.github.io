import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { t } from './i18n';
import { loadSheetDatabase, SheetStatus } from '../utils/sheetDatabase';

// Aviso de erro quando a planilha de miners não carrega. Não há cópia reserva: a ferramenta para.
export const SheetStatusNotice: React.FC<{ status: SheetStatus }> = ({ status }) => {
    if (status !== 'error') return null;
    return (
        <div role="alert" className="p-4 rounded-xl text-sm font-bold flex flex-wrap items-center gap-3 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800">
            <AlertTriangle size={18} />
            <span className="flex-1 min-w-[200px]">{t('Erro: a planilha de miners não respondeu. A ferramenta fica bloqueada até ela carregar, para não calcular com dados desatualizados.')}</span>
            <button onClick={() => loadSheetDatabase(true)} className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs uppercase">
                {t('Tentar de novo')}
            </button>
        </div>
    );
};
