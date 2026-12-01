import React, { createContext, useContext, useState, useEffect } from 'react';
import { en } from './locales/en';
import { getSiteData, fetchServerSiteData } from '../data/siteStore';
import { FEATURED_PRODUCTS } from '../data/products';
import { BLOG_ARTICLES } from '../data/articles';

const translations = {
  en
};

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [siteData, setSiteData] = useState(() => getSiteData());

  // English is the only public language. Clear the legacy French preference so
  // existing browsers cannot reopen the retired French site state.
  const [lang] = useState('en');

  useEffect(() => {
    try {
      localStorage.removeItem('maxvor_lang');
      document.documentElement.lang = 'en';
    } catch {
      // ignore localstorage errors
    }
  }, []);

  useEffect(() => {
    try {
      document.documentElement.lang = lang;
    } catch {}
  }, [lang]);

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

  const t = (key, fallback = '') => {
    const currentDict = translations[lang] || translations.en;
    if (currentDict && currentDict[key]) {
      return currentDict[key];
    }
    const enDict = translations.en;
    if (enDict && enDict[key]) {
      return enDict[key];
    }
    return fallback || key;
  };

  const categories = siteData.categoriesEn || [];
  const products = (siteData.productsEn || []).filter(p => p.isActive !== false);
  const articles = (siteData.articlesEn || []).filter(a => a.isPublished !== false);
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

    return allProds.find(p => 
      p && (
        p.id === id || 
        p.slug === id || 
        p.id === cleanId ||
        p.slug === cleanId ||
        p.id?.toLowerCase() === cleanId || 
        p.slug?.toLowerCase() === cleanId || 
        p.model?.toLowerCase() === cleanId
      )
    ) || null;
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

    return allArts.find(a => 
      a && (
        a.id === id || 
        a.slug === id || 
        a.id === cleanId ||
        a.slug === cleanId ||
        a.id?.toLowerCase() === cleanId || 
        a.slug?.toLowerCase() === cleanId
      )
    ) || null;
  };

  return (
    <LanguageContext.Provider value={{
      lang,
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
