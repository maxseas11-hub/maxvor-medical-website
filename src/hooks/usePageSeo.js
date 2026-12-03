import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { hasTranslation, translate } from '../i18n/localization.js';
import { localePath, locales, localizedPages, pageAlternates, pageCopyKeys } from '../i18n/routing.js';

/**
 * Custom hook to dynamically apply SEO metadata to document head
 * Supports:
 * - Specific pageKey (e.g. 'home', 'products', 'certifications', 'about', 'contact', 'blog')
 * - Custom overrides (title, description, keywords, canonical, image, productData, articleData)
 */
export function usePageSeo({
  pageKey = null,
  title = null,
  description = null,
  keywords = null,
  canonical = null,
  image = null,
  productData = null,
  articleData = null,
  notFound = false,
  type = 'website'
} = {}) {
  const { siteData, lang } = useLanguage();
  const { pathname } = useLocation();

  useEffect(() => {
    const seo = siteData?.seo || {};
    const globalSeo = seo.global || {};
    const pagesSeo = seo.pages || {};
    const baseUrl = (globalSeo.canonicalUrl || 'https://maxvor.com').replace(/\/+$/, '');

    let finalTitle = '';
    let finalDesc = '';
    let finalKeywords = '';
    let finalCanonical = `${baseUrl}/`;
    let finalImage = image || '/assets/images/cat-ultrasound-square.png';

    // 1. If Product Data is provided
    if (productData) {
      finalTitle = productData.seoTitleEn || productData.seoTitle || (productData.name ? `${productData.name} | MAXVOR` : '');
      finalDesc = productData.seoDescriptionEn || productData.seoDescription || productData.shortDesc || productData.description || '';
      finalKeywords = productData.seoKeywordsEn || productData.seoKeywords || '';
      finalCanonical = `${baseUrl}/products/${productData.slug || productData.id}`;
      finalImage = productData.image || finalImage;
    }
    // 2. If Article Data is provided
    else if (articleData) {
      finalTitle = articleData.seoTitle?.trim() || (articleData.title ? `${articleData.title} | MAXVOR` : 'MAXVOR');
      finalDesc = articleData.seoMetaDesc?.trim() || articleData.excerpt || articleData.summary || articleData.seoDescription || '';
      finalKeywords = articleData.keywords || articleData.tags?.join(', ') || '';
      finalCanonical = `${baseUrl}/blog/${articleData.slug || articleData.id}`;
      finalImage = articleData.coverImage || articleData.image || finalImage;
    }
    // 3. If Page Key is provided (e.g. 'home', 'products', 'certifications', 'about', 'contact', 'blog')
    else if (pageKey) {
      const p = pagesSeo[pageKey] || {};
      finalTitle = p.titleEn || globalSeo.siteTitleEn || 'MAXVOR';
      finalDesc = p.descEn || globalSeo.metaDescEn || '';
      finalKeywords = p.keywordsEn || globalSeo.metaKeywordsEn || '';
      if (pageKey !== 'home') finalCanonical = `${baseUrl}/${pageKey}`;
    }
    // 4. Fallback to Global Defaults
    else {
      finalTitle = globalSeo.siteTitleEn || 'MAXVOR';
      finalDesc = globalSeo.metaDescEn || '';
      finalKeywords = globalSeo.metaKeywordsEn || '';
    }

    // Direct manual overrides
    if (title) finalTitle = title;
    if (description) finalDesc = description;
    if (keywords) finalKeywords = keywords;
    if (canonical) finalCanonical = canonical;

    let equivalentPath = localizedPages[pageKey];
    let availableLocales = locales;
    const record = productData || articleData;
    if (record) {
      equivalentPath = `/${productData ? 'products' : 'blog'}/${record.slug || record.id}`;
      availableLocales = locales.filter(({ code }) => hasTranslation(code, productData ? 'products' : 'articles', record.id));
    }
    const translated = lang !== 'en' && equivalentPath && availableLocales.some(({ code }) => code === lang);
    const paginated = pageKey === 'blog' && pathname.startsWith('/blog/page/');
    if (translated) {
      finalCanonical = `${baseUrl}${localePath(lang, equivalentPath)}`;
      if (record) {
        finalTitle = `${productData?.name || articleData?.title} | MAXVOR`;
        finalDesc = productData?.shortDesc || articleData?.summary || '';
      } else {
        const [nameKey, descriptionKey] = pageCopyKeys[pageKey];
        finalTitle = `${translate(lang, nameKey)} | MAXVOR`;
        finalDesc = translate(lang, descriptionKey);
      }
    }
    const unindexed = notFound || (lang !== 'en' && (!translated || paginated));
    if (notFound) {
      finalTitle = `${translate(lang, 'notFound', 'Page Not Found')} | MAXVOR`;
      finalCanonical = `${baseUrl}${localePath(lang, pathname)}`;
    }

    // Apply Document Title
    if (finalTitle) {
      document.title = finalTitle;
    }

    // Helper to set or create meta tag
    const setMetaTag = (attributeName, attributeValue, contentValue) => {
      let el = document.querySelector(`meta[${attributeName}="${attributeValue}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attributeName, attributeValue);
        document.head.appendChild(el);
      }
      el.setAttribute('content', contentValue || '');
    };

    // Apply Meta Description & Keywords
    setMetaTag('name', 'description', finalDesc);
    setMetaTag('name', 'keywords', finalKeywords);

    // Apply Robots
    if (unindexed) {
      setMetaTag('name', 'robots', 'noindex, follow');
    } else if (globalSeo.robotsIndexing !== false) {
      setMetaTag('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    } else {
      setMetaTag('name', 'robots', 'noindex, nofollow');
    }

    // Apply OpenGraph Tags
    setMetaTag('property', 'og:title', finalTitle);
    setMetaTag('property', 'og:description', finalDesc);
    setMetaTag('property', 'og:url', finalCanonical);
    setMetaTag('property', 'og:type', productData ? 'product' : (articleData ? 'article' : type));
    setMetaTag('property', 'og:site_name', 'MAXVOR Medical');
    if (finalImage) {
      const fullImgUrl = finalImage.startsWith('http') ? finalImage : `${baseUrl}${finalImage}`;
      setMetaTag('property', 'og:image', fullImgUrl);
    }

    // Apply Canonical Link
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', finalCanonical);
    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(link => link.remove());
    if (!unindexed && !paginated && equivalentPath && availableLocales.length > 1 && globalSeo.robotsIndexing !== false) {
      for (const [tag, path] of pageAlternates(equivalentPath, availableLocales)) {
        const link = document.createElement('link');
        link.rel = 'alternate';
        link.hreflang = tag;
        link.href = `${baseUrl}${path}`;
        document.head.appendChild(link);
      }
    }

  }, [siteData, lang, pathname, pageKey, title, description, keywords, canonical, image, productData, articleData, notFound, type]);
}
