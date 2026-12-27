import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Link, LanguageSwitcher, t, lp, stripLang } from './i18n';
import { Moon, Sun, Mail, Globe, MessageCircle, ChevronLeft, Youtube } from 'lucide-react';
import { Banner } from './Banner';
import { AAdsSticky, AADS_ALTURA } from './AAdsSticky';
import { SideRails } from './SideRails';

interface LayoutProps {
    children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
    const [darkMode, setDarkMode] = useState(false);
    // Anúncio fixo da A-ADS no rodapé; fechado, some até a próxima visita.
    const [aadsAberto, setAadsAberto] = useState(true);
    const location = useLocation();

    // Toggle Dark Mode
    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [darkMode]);

    const isHome = stripLang(location.pathname) === '/';

    return (
        <div className="min-h-screen flex flex-col font-sans overflow-x-hidden w-full max-w-full">
            {/* Header */}
            <header className="pt-6 pb-2 px-4 flex flex-col items-center relative w-full max-w-full">
                {/* Idioma - canto superior esquerdo */}
                {/* No celular fica numa linha própria acima do banner; no computador, no canto. */}
                <LanguageSwitcher className="self-start mb-4 md:mb-0 md:absolute md:top-6 md:left-8 z-10" />

                {/* Theme Toggle - Absolute Top Right */}
                <button
                    onClick={() => setDarkMode(!darkMode)}
                    className="absolute top-6 right-4 md:right-8 p-2 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:scale-110 transition-transform shadow-sm z-10"
                >
                    {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                </button>

                {/* Top Banner - Unified Size */}
                <Banner
                    href="https://rollercoin.com/?r=kyluudij"
                    src="https://static.rollercoin.com/static/img/ref/gen2/w320h50.png"
                    alt="Top Advertisement"
                    className="mb-6"
                    eager
                />

                {/* Logo & Navigation */}
                <div className="flex flex-col items-center gap-4 w-full max-w-full">
                    <Link to="/" className="group relative">
                        <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-blue-500 to-cyan-400 shadow-lg group-hover:scale-105 transition-transform duration-300">
                            <img
                                src="/images/logo-rkfox.png"
                                width={96}
                                height={96}
                                alt="RK FOX Logo"
                                className="w-full h-full rounded-full object-cover border-4 border-white dark:border-slate-900"
                            />
                        </div>
                    </Link>

                    <div className="text-center w-full max-w-full flex flex-col items-center">
                        <Link to="/" className="group relative block w-full max-w-lg">
                            <img className="w-full h-auto max-h-[250px] object-cover rounded-xl shadow-md" src="/images/header-cover.png" alt="RK FOX Banner" width={1539} height={627} fetchPriority="high" />
                        </Link>
                        {!isHome && (
                            <Link to="/" className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-blue-500 transition-colors mt-2">
                                <ChevronLeft size={16} /> {t('Voltar para o Início')}
                            </Link>
                        )}
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-grow w-full max-w-6xl mx-auto px-4 py-8">
                {children}
            </main>

            {/* Footer - Modeled after Image 5 */}
            <footer className="mt-auto py-12 px-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-dark-800">
                <div className="max-w-4xl mx-auto flex flex-col items-center text-center space-y-8">
                    {/* Footer Banner */}
                    <Banner
                        href="https://rollercoin.com/?r=kyluudij"
                        src="https://static.rollercoin.com/static/img/ref/gen2/w320h50.png"
                        alt="Footer Advertisement"
                    />

                    {/* Contact Info */}
                    <div className="space-y-2">
                        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                            {t('Contato Profissional')}
                        </p>
                        <a href="mailto:canalrkfox@gmail.com" className="text-xl md:text-2xl font-bold text-blue-600 hover:text-blue-700 hover:underline transition-colors">
                            canalrkfox@gmail.com
                        </a>
                    </div>

                    {/* Social Icons (Optional but fits visual) */}
                    <div className="flex gap-4">
                        <a href={lp('/')} aria-label={t('Página inicial')} className="p-3 bg-slate-100 dark:bg-slate-700 rounded-full hover:bg-blue-600 hover:text-white transition-all text-slate-600 dark:text-slate-300">
                            <Globe size={20} />
                        </a>
                        <a href="https://www.youtube.com/@RKFox" target="_blank" rel="noopener noreferrer" aria-label={t('YouTube do RK FOX')} className="p-3 bg-slate-100 dark:bg-slate-700 rounded-full hover:bg-blue-600 hover:text-white transition-all text-slate-600 dark:text-slate-300">
                            <Youtube size={20} />
                        </a>
                    </div>

                    {/* Páginas institucionais */}
                    <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-medium text-slate-500 dark:text-slate-400">
                        <Link to="/guias" className="hover:text-blue-500">{t('Guias')}</Link>
                        <Link to="/hamsters" className="hover:text-blue-500">Hamsters</Link>
                        <Link to="/sobre" className="hover:text-blue-500">{t('Sobre')}</Link>
                        <Link to="/contato" className="hover:text-blue-500">{t('Contato')}</Link>
                        <Link to="/privacidade" className="hover:text-blue-500">{t('Política de Privacidade')}</Link>
                    </nav>

                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl">
                        {t('Projeto independente feito por jogadores, sem ligação oficial com o RollerCoin.')}
                    </p>

                    <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">
                        © 2024-{new Date().getFullYear()} RK FOX - {t('Todos os direitos reservados')}
                    </p>
                </div>
            </footer>

            {/* Espaço reservado para o anúncio fixo não cobrir o fim da página. */}
            {aadsAberto && <div aria-hidden="true" className={`${AADS_ALTURA} shrink-0`} />}
            {aadsAberto && <AAdsSticky onClose={() => setAadsAberto(false)} />}
            {/* Laterais só em telas de 1536 px ou mais; vazias até ter um anúncio configurado. */}
            <SideRails />
        </div>
    );
};