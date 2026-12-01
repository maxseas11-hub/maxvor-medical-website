export const locales = [
  { code: 'en', tag: 'en', name: 'English' },
  { code: 'es', tag: 'es', name: 'Español' },
  { code: 'pt', tag: 'pt-BR', name: 'Português (Brasil)' },
  { code: 'ar', tag: 'ar', name: 'العربية', dir: 'rtl' },
  { code: 'ru', tag: 'ru', name: 'Русский' },
  { code: 'de', tag: 'de', name: 'Deutsch' },
  { code: 'ja', tag: 'ja', name: '日本語' },
  { code: 'ko', tag: 'ko', name: '한국어' },
];

export const sourceLocale = locales[0];
export const translatedLocales = locales.slice(1);
export const localizedPages = {
  home: '/', products: '/products', contact: '/contact', about: '/about',
  faq: '/faq', certifications: '/certifications', blog: '/blog',
};
export const pageCopyKeys = {
  home: ['heroTitle', 'heroSubtitle'],
  products: ['productsTitle', 'productsSubtitle'],
  about: ['aboutPageTitle', 'aboutPageSubtitle'],
  contact: ['contactPageTitle', 'contactPageSubtitle'],
  faq: ['navFaq', 'faqIntro'],
  certifications: ['certPageTitle', 'certPageSubtitle'],
  blog: ['blogPageTitle', 'blogPageSubtitle'],
};

export function detectLocale(pathname) {
  return locales.find(locale => locale.code === pathname.split('/')[1]) || sourceLocale;
}

export function localePath(code, path = '/') {
  if (code === 'en') return path;
  return path === '/' ? `/${code}` : `/${code}${path}`;
}

export function pageAlternates(path, availableLocales = locales) {
  return [
    ...availableLocales.map(({ code, tag }) => [tag, localePath(code, path)]),
    ['x-default', path],
  ];
}
