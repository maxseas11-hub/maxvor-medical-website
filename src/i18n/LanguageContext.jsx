import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { getSiteData, fetchServerSiteData } from '../data/siteStore';
import { FEATURED_PRODUCTS } from '../data/products';
import { BLOG_ARTICLES } from '../data/articles';

import { detectLocale } from './routing.js';
import { localizedRecord, translate } from './localization.js';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [siteData, setSiteData] = useState(() => getSiteData());

  const [locale] = useState(() => detectLocale(window.location.pathname));
  const lang = locale.code;

  useEffect(() => {
    document.documentElement.lang = locale.tag;
    document.documentElement.dir = locale.dir || 'ltr';
  }, [locale]);

  // Initial fetch from Windows Server IIS backend
  useEffect(() => {
    fetchServerSiteData().then(data => {
      if (data) setSiteData(data);
    });
  }, []);

  // Subscribe to CMS store updates in real-time
  useEffect(() => {
    const handleDataUpdate = (e) => {
      if (e.detail) {
        setSiteData(e.detail);
      } else {
        setSiteData(getSiteData());
      }
    };

    window.addEventListener('maxvor_site_data_updated', handleDataUpdate);
    return () => window.removeEventListener('maxvor_site_data_updated', handleDataUpdate);
  }, []);

  const t = (key, fallback = '') => translate(lang, key, fallback);
  const { categories, products, articles } = useMemo(() => {
    const categories = (siteData.categoriesEn || []).map(category => localizedRecord(lang, 'categories', category));
    const products = (siteData.productsEn || []).filter(p => p.isActive !== false).map(product => {
      const record = localizedRecord(lang, 'products', product);
      const category = categories.find(item => item.id === product.categoryId);
      return lang !== 'en' && category ? { ...record, categoryName: category.shortName } : record;
    });
    const articles = (siteData.articlesEn || []).filter(a => a.isPublished !== false)
      .map(article => localizedRecord(lang, 'articles', article));
    return { categories, products, articles };
  }, [siteData, lang]);
  const navigation = siteData.navigation || [];
  const pageContent = siteData.pageContent || {};
  const seo = siteData.seo || {};

  const keywordTags = [
    { id: '1', label: 'Handheld Ultrasound Android' },
    { id: '2', label: 'Latex Free Cohesive Bandage' },
    { id: '3', label: 'POCUS Clinical SOP' },
    { id: '4', label: 'ISO 13485 Medical Device' },
    { id: '5', label: 'Cryotherapy Cold Compression' },
    { id: '6', label: 'Color Doppler USB-C Probe' },
  ];

  const getProductById = (id) => {
    if (!id) return null;
    const cleanId = String(id).toLowerCase().trim().replace(/^\/products\//, '').replace(/\/$/, '');
    const allProds = [
      ...(siteData.productsEn || []),
      ...FEATURED_PRODUCTS
    ];

    const product = allProds.find(p =>
      p && (
        p.id === id || 
        p.slug === id || 
        p.id === cleanId ||
        p.slug === cleanId ||
        p.id?.toLowerCase() === cleanId || 
        p.slug?.toLowerCase() === cleanId || 
        p.model?.toLowerCase() === cleanId
      )
    );
    return product?.isActive === false ? null : localizedRecord(lang, 'products', product);
  };

  const getCategoryById = (id) => {
    const allCatsEn = siteData.categoriesEn || [];
    return categories.find(c => c.id === id) || 
           allCatsEn.find(c => c.id === id);
  };

  const getArticleById = (id) => {
    if (!id) return null;
    const cleanId = String(id).toLowerCase().trim().replace(/^\/blog\//, '').replace(/\/$/, '');
    const allArts = [
      ...(siteData.articlesEn || []),
      ...BLOG_ARTICLES
    ];

    const article = allArts.find(a =>
      a && (
        a.id === id || 
        a.slug === id || 
        a.id === cleanId ||
        a.slug === cleanId ||
        a.id?.toLowerCase() === cleanId || 
        a.slug?.toLowerCase() === cleanId
      )
    );
    return article?.isPublished === false ? null : localizedRecord(lang, 'articles', article);
  };

  return (
    <LanguageContext.Provider value={{
      lang,
      locale,
      t,
      categories,
      products,
      articles,
      navigation,
      pageContent,
      seo,
      keywordTags,
      siteData,
      getProductById,
      getCategoryById,
      getArticleById
    }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
