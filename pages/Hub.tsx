import React, { useEffect, useRef } from 'react';
import { Link, t } from '../components/i18n';
import {
    Calculator,
    Wallet,
    TrendingUp,
    Search,
    ExternalLink,
    Zap,
    LayoutList,
    Calendar,
    Trophy,
    ArrowRight,
    ArrowLeftRight,
    Paintbrush,
    Music,
    FileImage,
    Flame,
    Grid,
    Youtube,
    Send,
    CreditCard,
    Video,
    Wrench,
    Gift,
    Gamepad2,
    Bitcoin,
    LayoutGrid,
    Sparkles,
    PawPrint
} from 'lucide-react';

export const Hub: React.FC = () => {
    const hasRun = useRef(false);

    useEffect(() => {
        if (hasRun.current) return;
        hasRun.current = true;

        const script_google = 'https://script.google.com/macros/s/AKfycbyiwGM4G3QVt0DQTPCKvpR0QglskRcnxCDmS_CfC4Ho-A5pUAvP5eAa0ehw27B-BMDM/exec';

        const updateCounterA2 = () => {
            fetch(script_google, {
                method: 'POST',
                mode: 'no-cors'
            }).catch(e => console.error("Error updating counter:", e));
        };

        updateCounterA2();
    }, []);

    return (
        <div className="space-y-10 font-sans">

            {/* SECTION: SOCIAL MEDIA */}
            <div className="space-y-4">
                <h3 className="font-display font-black text-slate-800 dark:text-white uppercase flex items-center gap-2 text-lg">
                    <Zap className="text-blue-500 fill-blue-500" size={20} /> {t('Mídias Sociais')}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <a href="https://www.youtube.com/@RKFox" target="_blank" className="flex items-center gap-4 bg-blue-500 hover:bg-blue-600 text-white p-4 rounded-xl shadow-sm transition-all hover:-translate-y-0.5 group">
                        <div className="p-2 bg-white/20 rounded-full group-hover:scale-110 transition-transform">
                            <Youtube size={24} fill="red" strokeWidth={1.5} />
                        </div>
                        <span className="font-bold text-lg">{t('YouTube')}</span>
                    </a>
                    <a href="https://t.me/+alVozn_qNRAxZmNh" target="_blank" className="flex items-center gap-4 bg-sky-500 hover:bg-sky-600 text-white p-4 rounded-xl shadow-sm transition-all hover:-translate-y-0.5 group">
                        <div className="p-2 bg-white/20 rounded-full group-hover:scale-110 transition-transform">
                            <Send size={24} fill="blue" strokeWidth={1.5} />
                        </div>
                        <span className="font-bold text-lg">{t('Telegram')}</span>
                    </a>
                </div>
            </div>

            {/* SECTION: GUIAS E NOVIDADES */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Link to="/guias" className="flex items-center justify-between p-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-500 transition-colors shadow-sm">
                    <div>
                        <p className="font-display font-black text-slate-800 dark:text-white uppercase">{t('Guias')}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{t('Como o bônus, os ganhos e as trocas funcionam')}</p>
                    </div>
                    <ArrowRight className="text-blue-500" size={20} />
                </Link>
                <Link to="/novidades" className="flex items-center justify-between p-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-500 transition-colors shadow-sm">
                    <div>
                        <p className="font-display font-black text-slate-800 dark:text-white uppercase">{t('Novidades')}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{t('O blog do RollerCoin explicado em português')}</p>
                    </div>
                    <ArrowRight className="text-blue-500" size={20} />
                </Link>
            </div>

            {/* SECTION: UTILITIES */}
            <div className="space-y-6">

                {/* Cards: as 8 ferramentas e links no mesmo formato */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Link to="/organizer" className="block">
                        <div className="bg-white dark:bg-dark-800 rounded-2xl p-6 shadow-sm border-2 border-emerald-500/40 dark:border-emerald-500/30 flex flex-col h-full relative hover:shadow-md hover:-translate-y-0.5 transition-all">
                            <div className="flex items-start justify-between mb-4">
                                <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg flex items-center justify-center">
                                    <Sparkles size={20} />
                                </div>
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 shadow-xs animate-pulse">
                                    {t('BETA')}
                                </span>
                            </div>
                            <h4 className="font-display font-bold text-lg text-slate-800 dark:text-white mb-2">{t('Organizador de Sala')}</h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 flex-grow leading-relaxed">
                                {t('Importe seu inventário, organize suas salas, simule trocas e veja o Poder Real e bônus atualizados em tempo real!')}
                            </p>
                            <span className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-lg text-center transition-colors flex items-center justify-center gap-2">
                                {t('Acessar')} <Grid size={14} />
                            </span>
                        </div>
                    </Link>

                    <Link to="/efficiency" className="block">
                        <div className="bg-white dark:bg-dark-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col h-full relative hover:shadow-md hover:-translate-y-0.5 transition-all">
                            <div className="w-10 h-10 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg flex items-center justify-center mb-4">
                                <Zap size={20} />
                            </div>
                            <h4 className="font-display font-bold text-lg text-slate-800 dark:text-white mb-2">{t('Calculadora de Eficiência')}</h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 flex-grow leading-relaxed">
                                {t('Otimize seus ganhos analisando a eficiência energética e retorno de seus mineradores.')}
                            </p>
                            <span className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-sm rounded-lg text-center transition-colors flex items-center justify-center gap-2">
                                {t('Acessar')} <ExternalLink size={14} />
                            </span>
                        </div>
                    </Link>

                    <Link to="/whale" className="block">
                        <div className="bg-white dark:bg-dark-800 rounded-2xl p-6 shadow-sm border-2 border-orange-400/50 dark:border-orange-500/30 flex flex-col h-full relative hover:shadow-md hover:-translate-y-0.5 transition-all">
                            <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 text-orange-600 rounded-lg flex items-center justify-center mb-4">
                                <LayoutGrid size={20} />
                            </div>
                            <h4 className="font-display font-bold text-lg text-slate-800 dark:text-white mb-2">{t('Planejador de Salas')}</h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 flex-grow leading-relaxed">
                                {t('Organize seus racks e maximize o bônus de sua sala de mineração estrategicamente.')}
                            </p>
                            <span className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm rounded-lg text-center transition-colors flex items-center justify-center gap-2">
                                {t('Acessar')} <Grid size={14} />
                            </span>
                        </div>
                    </Link>

                    <Link to="/farm" className="block">
                        <div className="bg-white dark:bg-dark-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col h-full relative hover:shadow-md hover:-translate-y-0.5 transition-all">
                            <div className="w-10 h-10 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg flex items-center justify-center mb-4">
                                <Calculator size={20} />
                            </div>
                            <h4 className="font-display font-bold text-lg text-slate-800 dark:text-white mb-2">{t('Calculadora de Farm')}</h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 flex-grow leading-relaxed">
                                {t('Calcule a rentabilidade, distribuição de poder e estimativa de ganhos da sua mineração.')}
                            </p>
                            <span className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-lg text-center transition-colors flex items-center justify-center gap-2">
                                {t('Acessar')} <ExternalLink size={14} />
                            </span>
                        </div>
                    </Link>

                    <Link to="/hamsters" className="block">
                        <div className="bg-white dark:bg-dark-800 rounded-2xl p-6 shadow-sm border-2 border-amber-400/50 dark:border-amber-500/30 flex flex-col h-full relative hover:shadow-md hover:-translate-y-0.5 transition-all">
                            <div className="flex items-start justify-between mb-4">
                                <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-lg flex items-center justify-center">
                                    <PawPrint size={20} />
                                </div>
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 shadow-xs">
                                    {t('NOVO')}
                                </span>
                            </div>
                            <h4 className="font-display font-bold text-lg text-slate-800 dark:text-white mb-2">{t('Vitrine de Hamsters')}</h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 flex-grow leading-relaxed">
                                {t('Todos os hamsters com atributos, habilidades explicadas em português e os sets de cada um.')}
                            </p>
                            <span className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm rounded-lg text-center transition-colors flex items-center justify-center gap-2">
                                {t('Ver todos')} <PawPrint size={14} />
                            </span>
                        </div>
                    </Link>

                    <Link to="/burn" className="block">
                        <div className="bg-white dark:bg-dark-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col h-full relative hover:shadow-md hover:-translate-y-0.5 transition-all">
                            <div className="w-10 h-10 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg flex items-center justify-center mb-4">
                                <Flame size={20} />
                            </div>
                            <h4 className="font-display font-bold text-lg text-slate-800 dark:text-white mb-2">{t('Planejador de Queima')}</h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 flex-grow leading-relaxed">
                                {t('Veja quantos pontos de evento cada minerador da sala e do inventário vale e monte a seleção com mais pontos.')}
                            </p>
                            <span className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm rounded-lg text-center transition-colors flex items-center justify-center gap-2">
                                {t('Acessar')} <Flame size={14} />
                            </span>
                        </div>
                    </Link>

                    <Link to="/ranking" className="block">
                        <div className="bg-white dark:bg-dark-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col h-full relative hover:shadow-md hover:-translate-y-0.5 transition-all">
                            <div className="w-10 h-10 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg flex items-center justify-center mb-4">
                                <Trophy size={20} />
                            </div>
                            <h4 className="font-display font-bold text-lg text-slate-800 dark:text-white mb-2">{t('Ranking da Comunidade')}</h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 flex-grow leading-relaxed">
                                {t('Acompanhe o poder total e a evolução no mês dos membros da comunidade RK FOX, com histórico em gráfico.')}
                            </p>
                            <span className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-lg text-center transition-colors flex items-center justify-center gap-2">
                                {t('Acessar')} <Trophy size={14} />
                            </span>
                        </div>
                    </Link>

                    <a href="https://rollercoin.com/?r=kyluudij" target="_blank" rel="noreferrer" className="block">
                        <div className="bg-white dark:bg-dark-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col h-full relative hover:shadow-md hover:-translate-y-0.5 transition-all">
                            <div className="w-10 h-10 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg flex items-center justify-center mb-4">
                                <Gamepad2 size={20} />
                            </div>
                            <h4 className="font-display font-bold text-lg text-slate-800 dark:text-white mb-2">{t('Jogar RollerCoin')}</h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 flex-grow leading-relaxed">
                                {t('Ainda não joga? Crie sua conta no RollerCoin pelo link da comunidade e comece a minerar.')}
                            </p>
                            <span className="w-full py-2.5 bg-slate-700 hover:bg-slate-800 text-white font-bold text-sm rounded-lg text-center transition-colors flex items-center justify-center gap-2">
                                {t('Abrir o jogo')} <ExternalLink size={14} />
                            </span>
                        </div>
                    </a>
                </div>
            </div>

            {/* SECTION: SPLIT TASKS & CRYPTO */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                {/* Task Timewall */}
                <div className="space-y-4">
                    <h3 className="font-display font-black text-slate-800 dark:text-white uppercase flex items-center gap-2 text-lg">
                        <CreditCard className="text-blue-500" size={20} /> {t('Task Timewall')}
                    </h3>
                    <div className="space-y-3">
                        <Link to="https://youtu.be/TpdYh4UKzhE" target="_blank" rel="noreferrer">
                            <div className="bg-white dark:bg-dark-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between group hover:border-red-500 transition-colors cursor-pointer">
                                <div className="flex items-center gap-3">
                                    <Youtube size={20} className="text-red-600" />
                                    <span className="font-bold text-sm text-slate-700 dark:text-white">{t('Vídeo Tutorial')}</span>
                                </div>
                                <ExternalLink size={16} className="text-slate-400 group-hover:text-red-500" />
                            </div>
                        </Link>
                    </div>
                    <div className="space-y-3">
                        <Link to="https://mpago.li/2u71oNR" target="_blank" rel="noreferrer">
                            <div className="bg-white dark:bg-dark-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between group hover:border-green-500 transition-colors cursor-pointer">
                                <div className="flex items-center gap-3">
                                    <CreditCard size={20} className="text-green-600" />
                                    <span className="font-bold text-sm text-slate-700 dark:text-white">{t('Cartão Grátis + R$20 Bônus')}</span>
                                </div>
                                <Gift size={16} className="text-slate-400 group-hover:text-green-500" />
                            </div>
                        </Link>
                    </div>
                </div>


                {/* Cripto & Exchanges */}
                <div className="space-y-4">
                    <h3 className="font-display font-black text-slate-800 dark:text-white uppercase flex items-center gap-2 text-lg">
                        <Bitcoin className="text-blue-500" size={20} /> {t('Cripto & Exchanges')}
                    </h3>
                    <div className="space-y-3">
                        <a href="https://sideshift.ai/a/RKFox" target="_blank" rel="noreferrer" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-between transition-colors shadow-sm">
                            <span>{t('SideShift')}</span>
                            <ArrowLeftRight size={18} />
                        </a>
                        <a href="https://ff.io/?ref=rkfox" target="_blank" rel="noreferrer" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-between transition-colors shadow-sm">
                            <span>{t('Fixed Float')}</span>
                            <Zap size={18} fill="currentColor" />
                        </a>
                        <a href="https://quantfury.com/portuge/" target="_blank" rel="noreferrer" className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-4 px-4 rounded-xl flex flex-col items-center justify-center transition-colors shadow-sm border border-slate-700">
                            <span className="text-[10px] text-slate-400 uppercase tracking-widest mb-1">{t('Quantfury Ref')}</span>
                            <span className="text-yellow-500 text-lg tracking-wider">{t('FN8G3J54')}</span>
                        </a>
                    </div>
                </div>

            </div>

            {/* Promo Banner */}
            <div className="bg-blue-600 rounded-xl p-6 md:p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg shadow-blue-500/20">
                <div className="text-center md:text-left">
                    <h3 className="font-display font-black text-2xl md:text-3xl mb-2">{t('Precisa de arte, mídia ou música?')}</h3>
                    <p className="text-blue-100 font-medium">{t('Serviços profissionais para criadores e marcas.')}</p>
                </div>
                <a href="https://linktr.ee/GUERDEART" target="_blank" rel="noreferrer" className="w-full sm:w-auto text-center bg-white text-blue-600 font-bold py-3 px-6 rounded-lg hover:bg-blue-50 transition-colors shadow-sm sm:whitespace-nowrap">
                    {t('Portfólio e Contato GUERDE')}
                </a>
            </div>

        </div >
    );
};
