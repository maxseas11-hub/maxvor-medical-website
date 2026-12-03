import React from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { usePageSeo } from '../hooks/usePageSeo';
import { pageCopyKeys } from '../i18n/routing.js';
import RfqSection from '../components/rfq/RfqSection';

const container = 'mx-auto w-full max-w-[1240px] px-5 sm:px-10';
const primary = 'inline-flex items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white hover:bg-primary-light';
const secondary = 'inline-flex items-center justify-center rounded-xl border border-primary/25 bg-white px-5 py-3 text-sm font-bold text-primary hover:border-primary';

function BuyerFaq({ t }) {
  return (
    <div className="space-y-3">
      {[
        ['faqQuoteQuestion', 'contactPageSubtitle'],
        ['faqSampleQuestion', 'faqSampleAnswer'],
        ['faqDocsQuestion', 'certPageSubtitle'],
      ].map(([question, answer]) => (
        <details key={question} className="rounded-xl border border-border-soft bg-white p-4 sm:p-5">
          <summary className="cursor-pointer font-semibold text-primary">{t(question)}</summary>
          <p className="mt-3 max-w-3xl leading-relaxed text-slate-700">{t(answer)}</p>
        </details>
      ))}
    </div>
  );
}

function CategoryCards({ categories, t }) {
  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold text-primary">{t('homeCategoriesHeading')}</h2>
      <p className="text-slate-700">{t('homeCategoriesSubheading')}</p>
      <div className="grid gap-4 sm:grid-cols-3">
        {categories.map(category => (
          <Link key={category.id} to={`/products?category=${encodeURIComponent(category.id)}`}
            className="group overflow-hidden rounded-2xl border border-border-soft bg-white hover:border-secondary">
            <img src={category.image} alt="" loading="lazy" className="h-36 w-full object-cover" />
            <div className="p-4">
              <h3 className="font-bold text-primary group-hover:text-secondary">{category.name}</h3>
              {category.tagline && <p className="mt-2 text-sm text-slate-700">{category.tagline}</p>}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function LocalizedBlog({ articles, t, locale }) {
  const { pageNumber } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const needle = query.trim().toLocaleLowerCase(locale.tag);
  const matches = articles.filter(article => [article.title, article.summary, article.primaryKeyword]
    .some(value => String(value || '').toLocaleLowerCase(locale.tag).includes(needle)));
  const pageSize = 10;
  const total = Math.max(1, Math.ceil(matches.length / pageSize));
  const page = Math.min(total, Math.max(1, Number.parseInt(pageNumber || params.get('page'), 10) || 1));
  return (
    <section className="space-y-5">
      <form action="" onSubmit={event => event.preventDefault()}>
        <label className="block font-semibold text-primary" htmlFor="localized-article-search">{t('blogSearch')}</label>
        <input id="localized-article-search" type="search" value={query}
          onChange={event => {
            const next = event.target.value ? { q: event.target.value } : {};
            if (!pageNumber) setParams(next, { replace: true });
            else navigate({ pathname: '/blog', search: new URLSearchParams(next).toString() }, { replace: true });
          }}
          className="mt-2 w-full max-w-lg rounded-xl border border-border-soft bg-white px-4 py-3" />
      </form>
      {matches.length === 0 && <p role="status">{t('noArticlesFound')}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {matches.slice((page - 1) * pageSize, page * pageSize).map(article => (
          <article key={article.id} className="flex flex-col items-start gap-3 rounded-2xl border border-border-soft bg-white p-5">
            {article.contentLocale === 'en' && <span className="text-xs font-semibold text-slate-600">{t('sourceNotice')}</span>}
            <div lang={article.contentLocale === 'en' ? 'en' : undefined} dir={article.contentLocale === 'en' ? 'ltr' : undefined} className="space-y-2">
              <h2 className="font-bold text-primary">{article.title}</h2>
              <p className="text-sm text-slate-700">{article.summary || article.excerpt}</p>
            </div>
            <Link className="mt-auto text-sm font-bold text-primary underline" to={`/blog/${article.slug || article.id}`}>{t('blogReadArticle')}</Link>
          </article>
        ))}
      </div>
      {total > 1 && (
        <nav aria-label={t('blogPageTitle')} className="flex flex-wrap gap-2">
          {Array.from({ length: total }, (_, index) => index + 1).map(number => (
            <Link key={number} to={{ pathname: number === 1 ? '/blog' : `/blog/page/${number}`, search: query ? new URLSearchParams({ q: query }).toString() : '' }}
              aria-current={number === page ? 'page' : undefined} className="rounded-lg border border-border-soft bg-white px-4 py-2 aria-[current=page]:bg-primary aria-[current=page]:text-white">
              {number}
            </Link>
          ))}
        </nav>
      )}
    </section>
  );
}

export default function LocalizedPage({ page, onOpenRfq }) {
  const { t, categories, articles, locale } = useLanguage();
  const [title, description] = pageCopyKeys[page];
  usePageSeo({ pageKey: page });

  return (
    <div className="bg-canvas min-h-[60vh]">
      <header className={page === 'home' ? 'bg-white' : 'border-b border-border-soft bg-white'}>
        <div className={`${container} grid items-center gap-10 py-10 sm:py-16 ${page === 'home' ? 'lg:grid-cols-2' : ''}`}>
          <div className="max-w-3xl space-y-4">
            <h1 className="text-3xl font-extrabold leading-tight text-primary sm:text-5xl">{t(title)}</h1>
            <p className="text-base leading-relaxed text-slate-700 sm:text-lg">{t(description)}</p>
            {page === 'home' && (
              <div className="flex flex-wrap gap-3 pt-2">
                <Link to="/products" className={primary}>{t('heroCtaBrowse')}</Link>
                <button type="button" className={secondary} onClick={() => onOpenRfq()}>{t('navRequestRfq')}</button>
              </div>
            )}
          </div>
          {page === 'home' && <img src="/assets/images/hero-banner-clean-bg.jpg" alt="" fetchpriority="high" className="aspect-[16/9] w-full rounded-2xl object-cover" />}
        </div>
      </header>
      <div className={`${container} space-y-10 py-10 sm:py-14`}>
        {(page === 'home' || page === 'about') && <CategoryCards categories={categories} t={t} />}
        {page === 'about' && (
          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-primary">{t('aboutMissionTitle')}</h2>
            <p className="max-w-3xl text-slate-700">{t('aboutMissionText')}</p>
            <Link to="/contact" className={primary}>{t('navContact')}</Link>
          </section>
        )}
        {(page === 'home' || page === 'faq') && (
          <section className="space-y-4">
            {page === 'home' && <h2 className="text-2xl font-bold text-primary">{t('navFaq')}</h2>}
            <BuyerFaq t={t} />
            {page === 'faq' && <Link to="/contact" className={primary}>{t('navContact')}</Link>}
          </section>
        )}
        {page === 'certifications' && (
          <section className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              {['ISO 13485', 'CE / DoC', 'IEC 60601'].map(code => (
                <div key={code} className="rounded-2xl border border-border-soft bg-white p-5">
                  <h2 className="mb-3 font-bold text-primary" dir="ltr">{code}</h2>
                  <button type="button" className={secondary} onClick={() => onOpenRfq()}>{t('requestQuoteBtn')}</button>
                </div>
              ))}
            </div>
            <a href="/certifications" lang="en" className="inline-block text-sm font-bold text-primary underline">{t('openEnglish')}</a>
          </section>
        )}
        {page === 'blog' && <LocalizedBlog articles={articles} t={t} locale={locale} />}
        {(page === 'home' || page === 'contact') && <RfqSection />}
        {page === 'contact' && <a className="font-bold text-primary underline" href="mailto:sales@maxvor.com"><bdi>sales@maxvor.com</bdi></a>}
      </div>
    </div>
  );
}
