import React, { useEffect, useRef } from 'react';
import { Globe2, ChevronDown } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';
import { localePath, locales } from '../../i18n/routing';

export default function LanguageSwitcher({ className = '' }) {
  const { locale, t, categories } = useLanguage();
  const { pathname, search } = useLocation();
  const details = useRef(null);
  const category = new URLSearchParams(search).get('category');
  const query = pathname === '/products' && categories.some(item => item.id === category)
    ? `?category=${encodeURIComponent(category)}` : '';

  useEffect(() => {
    const menu = details.current;
    const dismiss = event => {
      if (!menu.contains(event.target)) menu.open = false;
    };
    const escape = event => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        menu.querySelector('summary').focus();
      }
    };
    document.addEventListener('pointerdown', dismiss);
    menu.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      menu.removeEventListener('keydown', escape);
    };
  }, []);

  useEffect(() => {
    details.current.open = false;
  }, [pathname, search]);

  return (
    <details ref={details} className={`relative z-40 shrink-0 text-start ${className}`}>
      <summary aria-label={`${t('language')} · ${locale.name}`} className="flex cursor-pointer list-none items-center gap-1.5 rounded px-2 py-2 text-xs font-bold focus-visible:outline focus-visible:outline-2 [&::-webkit-details-marker]:hidden">
        <Globe2 aria-hidden="true" className="h-4 w-4" />
        <span lang={locale.tag}>{locale.name}</span>
        <ChevronDown aria-hidden="true" className="h-3 w-3" />
      </summary>
      <ul className="absolute end-0 min-w-44 rounded-xl border border-border-soft bg-white p-1 text-slate-900 shadow-xl">
        {locales.map(item => (
          <li key={item.code}>
            <a href={localePath(item.code, pathname) + query} lang={item.tag} dir={item.dir || 'ltr'}
              aria-current={item.code === locale.code ? 'page' : undefined}
              className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 aria-[current=page]:font-bold">
              {item.name}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
