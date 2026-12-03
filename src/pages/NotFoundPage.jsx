import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Home, Package } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { usePageSeo } from '../hooks/usePageSeo';

export default function NotFoundPage() {
  const { lang, t } = useLanguage();
  usePageSeo({ notFound: true });
  return (
    <div className="w-full min-h-[70vh] bg-canvas flex items-center justify-center p-6" data-component="not-found-page">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-border-soft shadow-card text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>
        
        <div>
          <span className="text-4xl font-extrabold text-primary font-mono">404</span>
          <h1 className="text-xl font-bold text-primary mt-1">{t('notFound', 'Page Not Found')}</h1>
          {lang === 'en' && <p className="text-xs text-muted mt-2">
            The medical catalog page or regulatory specification document you requested could not be located.
          </p>}
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
          <Link
            to="/"
            className="w-full py-2.5 rounded-xl bg-primary text-white text-xs font-bold flex items-center justify-center gap-2 hover:bg-primary-light transition-colors"
          >
            <Home className="w-4 h-4" />
            {t('navHome')}
          </Link>
          <Link
            to="/products"
            className="w-full py-2.5 rounded-xl border border-border text-primary text-xs font-bold flex items-center justify-center gap-2 hover:bg-canvas transition-colors"
          >
            <Package className="w-4 h-4" />
            {t('heroCtaBrowse')}
          </Link>
        </div>
      </div>
    </div>
  );
}
