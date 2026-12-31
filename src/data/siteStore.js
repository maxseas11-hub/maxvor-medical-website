// Comprehensive Dynamic Site Store for MAXVOR CMS
// Supports Reactive Editing, English Products, Categories, Navigation, Page Content, and SEO Sitemaps

import { FEATURED_PRODUCTS } from './products';
import { CATEGORIES } from './categories';
import { BLOG_ARTICLES } from './articles';

const STORAGE_KEY = 'maxvor_cms_site_data_v11';

// Deep string sanitizer to purge all legacy B2B and wholesale wording from stored data
export function sanitizeB2B(val) {
  if (typeof val === 'string') {
    return val
      .replace(/Connecting global buyers with reliable medical products, flexible sourcing solutions, and efficient B2B supply support\./gi, 'Connecting global buyers with reliable medical products, flexible sourcing solutions, and efficient supply support.')
      .replace(/Streamlining B2B procurement for overseas healthcare distributors, hospital tenders, and clinic networks with direct source pricing, export documentation, and reliable fulfillment\./gi, 'Connecting global buyers with reliable medical products, flexible sourcing solutions, and efficient supply support.')
      .replace(/Authorized diagnostic instruments, point-of-care imaging probes, and clinical supplies available for B2B wholesale and global healthcare procurement\./gi, 'Explore a comprehensive portfolio of diagnostic instruments, imaging probes, and clinical supplies for diverse healthcare needs worldwide.')
      .replace(/Inquire for\s+B2B Pricing/gi, 'Inquire for Pricing')
      .replace(/Explore our complete list of B2B procurement questions or filter by specific category above to narrow your inquiry\./gi, 'Browse our FAQs for helpful information about our products, services, and support.')
      .replace(/Dedicated B2B Desk/gi, 'Dedicated Support Desk')
      .replace(/Direct B2B Factory Supply & Verified Specifications/gi, '')
      .replace(/MAXVOR is a dedicated B2B medical equipment and clinical supply chain hub based in China, delivering certified diagnostic instruments and hospital supplies to overseas distributors and tenders\./gi, 'MAXVOR is a medical products supplier based in China, offering a diverse portfolio of diagnostic instruments, medical equipment, and clinical supplies to healthcare professionals and medical institutions worldwide.')
      .replace(/\bB2B\b/g, 'Direct')
      .replace(/\bWholesale Product Catalog\b/gi, 'Official Product Catalog')
      .replace(/\bCatalogue de Vente en Gros B2B\b/gi, 'Catalogue Officiel des Produits')
      .replace(/B2B Sourcing/gi, 'Direct Sourcing')
      .replace(/B2B Export/gi, 'Global Export')
      .replace(/B2B Procurement/gi, 'Medical Procurement')
      .replace(/B2B Logistics/gi, 'Global Logistics')
      .replace(/B2B Wholesale/gi, 'Direct Supply')
      .replace(/B2B Pricing/gi, 'Pricing')
      .replace(/B2B Support/gi, 'Customer Support')
      .replace(/Assistance B2B/gi, 'Support Client')
      .replace(/Tarif Grossiste B2B/gi, 'Devis & Tarifs')
      .replace(/2026-b2b-handheld-ultrasound-procurement-and-tender-guide/gi, '2026-handheld-ultrasound-procurement-guide');
  }
  if (Array.isArray(val)) {
    return val.map(item => sanitizeB2B(item));
  }
  if (val && typeof val === 'object') {
    const res = {};
    for (const k of Object.keys(val)) {
      res[k] = sanitizeB2B(val[k]);
    }
    return res;
  }
  return val;
}

export const DEFAULT_NAVIGATION = [
  { id: 'nav-home', labelEn: 'Home', labelFr: 'Accueil', path: '/', isVisible: true, hasMegaMenu: false },
  { id: 'nav-products', labelEn: 'Products', labelFr: 'Produits', path: '/products', isVisible: true, hasMegaMenu: true },
  { id: 'nav-certifications', labelEn: 'Certifications', labelFr: 'Certifications', path: '/certifications', isVisible: true, hasMegaMenu: false },
  { 
    id: 'nav-resources', 
    labelEn: 'Resources', 
    labelFr: 'Ressources', 
    path: '/resources/faq',
    isVisible: true, 
    hasDropdown: true,
    dropdownItems: [
      {
        id: 'dropdown-faq',
        labelEn: 'FAQ (Frequently Asked Questions)',
        labelFr: 'FAQ (Foire Aux Questions)',
        descEn: 'Common questions on orders, specifications, sample requests & shipping',
        descFr: 'Questions fréquentes sur l’approvisionnement, MOQ, échantillons et logistique',
        path: '/resources/faq',
        icon: 'HelpCircle'
      },
      {
        id: 'dropdown-blog',
        labelEn: 'Clinical Articles & SOPs',
        labelFr: 'Articles Cliniques & Protocoles',
        descEn: 'Point-of-care ultrasound operating manuals and clinical dressing guides',
        descFr: 'Guides cliniques pour échographes portables et protocoles de pansements',
        path: '/blog',
        icon: 'FileText'
      },
      {
        id: 'dropdown-cert',
        labelEn: 'Quality & Certifications',
        labelFr: 'Qualité & Certifications',
        descEn: 'ISO 13485 standards, CE Declarations of Conformity and compliance files',
        descFr: 'Normes ISO 13485, Déclarations de Conformité CE et dossiers techniques',
        path: '/certifications',
        icon: 'ShieldCheck'
      },
    ]
  },
  { id: 'nav-blog', labelEn: 'Blogs', labelFr: 'Blogs', path: '/blog', isVisible: true, hasMegaMenu: false },
  { id: 'nav-about', labelEn: 'About Us', labelFr: 'À Propos', path: '/about', isVisible: true, hasMegaMenu: false },
  { id: 'nav-contact', labelEn: 'Contact', labelFr: 'Contact', path: '/contact', isVisible: true, hasMegaMenu: false },
];

export const DEFAULT_SEO_SETTINGS = {
  global: {
    siteTitleEn: 'MAXVOR | Authorized Medical Equipment & Diagnostic Systems Hub',
    siteTitleFr: 'MAXVOR | Équipements Médicaux Autorisés & Systèmes de Diagnostic',
    metaDescEn: 'Authorized export hub for handheld point-of-care ultrasound diagnostic probes, medical cohesive bandages, and emergency hospital consumables with ISO 13485 standards.',
    metaDescFr: 'Hub d’exportation autorisé pour sondes d’échographie portables de diagnostic, bandages cohésifs médicaux et consommables hospitaliers selon normes ISO 13485.',
    metaKeywordsEn: 'MAXVOR, point-of-care ultrasound, handheld ultrasound probe, convex probe, linear probe, cohesive elastic bandage, kinesiology tape, hospital medical supplies, medical diagnostic supplies',
    metaKeywordsFr: 'MAXVOR, échographe portable, sonde échographique portable, sonde convexe, sonde linéaire, bande cohésive, bande kinésiologie, consommables hospitaliers, appel d offres médical',
    canonicalUrl: 'https://maxvor.com',
    robotsIndexing: true
  },
  pages: {
    home: {
      name: 'Homepage (/)',
      titleEn: 'MAXVOR | Medical Equipment & Diagnostic Systems',
      titleFr: 'MAXVOR | Équipements Médicaux & Systèmes de Diagnostic',
      descEn: 'Empowering overseas healthcare distributors, hospital tenders, and clinic networks with authentic point-of-care ultrasound and hospital consumables.',
      descFr: 'Équipements médicaux de haute qualité, sondes d’échographie et consommables hospitaliers certifiés.',
      keywordsEn: 'MAXVOR, medical equipment exporter, point of care ultrasound, hospital consumables wholesale, medical device supplier, ultrasound probe distributor',
      keywordsFr: 'MAXVOR, exportateur équipement médical, échographie point of care, grossiste consommables hospitaliers, fournisseur matériel médical'
    },
    products: {
      name: 'Products Catalog (/products)',
      titleEn: 'Authorized Medical Products Catalog | MAXVOR',
      titleFr: 'Catalogue des Produits Médicaux Autorisés | MAXVOR',
      descEn: 'Browse 21 authorized point-of-care ultrasound diagnostic systems, cohesive bandages, and emergency clinical supplies with transparent MOQs.',
      descFr: 'Consultez 21 systèmes d’échographie portables autorisés, bandages cohésifs et consommables cliniques avec quantités minimales transparentes.',
      keywordsEn: 'medical catalog, ultrasound probe catalog, cohesive bandages wholesale, kinesiology tape manufacturer, hospital consumables list',
      keywordsFr: 'catalogue médical, catalogue sondes échographie, bandages cohésifs gros, fabricant bandes kinésiologie, consommables hôpital'
    },
    certifications: {
      name: 'Quality & Regulatory Compliance (/certifications)',
      titleEn: 'Regulatory & Quality Compliance | ISO 13485 & CE | MAXVOR',
      titleFr: 'Conformité Réglementaire & Qualité | ISO 13485 & CE | MAXVOR',
      descEn: 'Full export documentation packages including Declaration of Conformity (DoC), ISO 13485 quality systems, and technical dossiers.',
      descFr: 'Dossiers complets d’exportation comprenant Déclaration de Conformité (DoC), système de gestion ISO 13485 et dossiers techniques.',
      keywordsEn: 'medical device compliance, ISO 13485 certification, CE DoC documentation, hospital tender compliance, export technical dossier',
      keywordsFr: 'conformité dispositifs médicaux, certification ISO 13485, documentation CE DoC, conformité appels d offres, dossier technique export'
    },
    about: {
      name: 'About MAXVOR (/about)',
      titleEn: 'About MAXVOR | Integrated Medical Supply Chain & Diagnostic Hub',
      titleFr: 'À Propos de MAXVOR | Chaîne d’Approvisionnement Médical Intégrée',
      descEn: 'Learn about MAXVOR’s mission to supply reliable, standardized diagnostic devices and clinical consumables to global healthcare providers.',
      descFr: 'Découvrez la mission de MAXVOR : fournir des dispositifs de diagnostic fiables et consommables cliniques aux professionnels de santé.',
      keywordsEn: 'about MAXVOR, medical supply chain company, hospital procurement partner, medical export hub, global healthcare supply',
      keywordsFr: 'à propos de MAXVOR, entreprise approvisionnement médical, partenaire achats hospitaliers, hub export médical'
    },
    contact: {
      name: 'Contact & RFQ (/contact)',
      titleEn: 'Contact Us | Request Quotation | MAXVOR',
      titleFr: 'Contactez-Nous | Demande de Devis | MAXVOR',
      descEn: 'Connect with MAXVOR global procurement specialists for official proforma invoices, CIF port quotations, and catalog requests.',
      descFr: 'Contactez les spécialistes MAXVOR pour factures proforma, cotations CIF portuaires et demandes de catalogues officiels.',
      keywordsEn: 'contact MAXVOR, medical RFQ quotation, proforma invoice request, medical distributor inquiry, hospital tender support',
      keywordsFr: 'contact MAXVOR, devis médical RFQ, demande facture proforma, demande distributeur médical, assistance appel d offres'
    },
    blog: {
      name: 'Clinical Knowledge & SOPs (/blog)',
      titleEn: 'Clinical Articles & Procurement Guides | MAXVOR Knowledge Base',
      titleFr: 'Articles Cliniques & Guides d’Approvisionnement | MAXVOR',
      descEn: 'In-depth clinical SOPs, point-of-care ultrasound operating manuals, and clinical hospital procurement insights.',
      descFr: 'SOPs cliniques approfondies, manuels d’utilisation pour échographie portable et guides d’approvisionnement hospitalier.',
      keywordsEn: 'ultrasound clinical SOP, POCUS manual, medical procurement guide, cohesive bandage application, clinical case studies',
      keywordsFr: 'SOP clinique échographie, manuel POCUS, guide achats médicaux, application bandage cohésif, études de cas cliniques'
    },
    faq: {
      name: 'FAQ & Resources (/resources/faq)',
      titleEn: 'Frequently Asked Questions (FAQ) | Product Sourcing | MAXVOR',
      titleFr: 'Foire Aux Questions (FAQ) | Approvisionnement Médical | MAXVOR',
      descEn: 'Find clear answers regarding MAXVOR multi-category medical supplies, MOQs, sample orders, ISO 13485 compliance, and international shipping.',
      descFr: 'Consultez les réponses sur le sourcing médical MAXVOR, les quantités minimales (MOQ), les échantillons, la conformité ISO 13485 et la logistique.',
      keywordsEn: 'medical FAQ, medical supplies procurement FAQ, ultrasound MOQ, cohesive bandage wholesale questions, hospital tender documentation',
      keywordsFr: 'FAQ matériel médical, questions approvisionnement médical, MOQ échographe, achat bandage cohésif, dossier appel d offres'
    }
  }
};

export const DEFAULT_PAGE_CONTENT = {
  hero: {
    badgeEn: 'Authorized Medical Equipment & Diagnostic Systems Hub',
    badgeFr: 'Hub d’Équipements Médicaux & Systèmes de Diagnostic Autorisés',
    titleEn: 'Professional Point-of-Care Ultrasound & Clinical Supplies',
    titleFr: 'Systèmes d’Échographie Portables & Fournitures Cliniques',
    subtitleEn: 'Connecting global buyers with reliable medical products, flexible sourcing solutions, and efficient supply support.',
    subtitleFr: 'Connecter les acheteurs internationaux avec des produits médicaux fiables, des solutions d’approvisionnement flexibles et un support logistique efficace.',
    feature1En: 'Direct Manufacturer Quality & Pricing',
    feature1Fr: 'Tarification Grossiste Directe d’Usine',
    feature2En: 'ISO Standard Manufacturing Quality',
    feature2Fr: 'Gestion de la Qualité selon Norme ISO 13485',
    feature3En: 'Comprehensive Export Documentation Support',
    feature3Fr: 'Support Complet pour la Documentation Réglementaire & Export',
    feature4En: 'Full Lot Inspection & Global Dispatch',
    feature4Fr: 'Dossiers d’Exportation & Inspection par Lot',
    cleanroomImage: '/assets/images/hero-cleanroom.png'
  },
  contact: {
    email: 'sales@maxvor.com',
    hoursEn: 'Monday - Saturday, 8:00 AM - 10:00 PM (UTC+8)',
    hoursFr: 'Du lundi au samedi, 8h00 - 22h00 (UTC+8)',
    responseRate: '< 12 Hours'
  }
};

// Normalize products ensuring id, slug, category, gallery, and SEO fields are consistently populated
function normalizeProducts(list) {
  if (!Array.isArray(list)) return [];
  return list.map((p, index) => {
    let gallery = Array.isArray(p.gallery) && p.gallery.length > 0 ? p.gallery : (p.image ? [p.image] : []);
    let defaultCatImg = '/assets/images/cat-ultrasound-matrix.png';
    if (p.categoryId === 'bandages-and-wound-care' || p.category === 'bandages-and-wound-care') {
      defaultCatImg = '/assets/images/cat-bandages-matrix.png';
    } else if (p.categoryId === 'endoscopy-systems' || p.category === 'endoscopy-systems') {
      defaultCatImg = '/assets/images/cat-endoscopy-matrix.png';
    }

    let mainImg = p.image || gallery[0] || defaultCatImg;
    if (mainImg && !mainImg.startsWith('/') && !mainImg.startsWith('http') && !mainImg.startsWith('data:')) {
      mainImg = '/' + mainImg;
    }

    return {
      ...p,
      id: p.id || p.slug,
      slug: p.slug || p.id,
      category: p.category || (p.categoryId === 'ultrasound-systems' ? 'point-of-care-ultrasound' : (p.categoryId === 'endoscopy-systems' ? 'endoscopy-systems' : 'bandages-wound-care')),
      image: mainImg,
      gallery: gallery.length > 0 ? gallery : [mainImg],
      seoTitle: p.seoTitle || p.seoTitleEn || (p.name ? `${p.name} | MAXVOR` : ''),
      seoKeywords: p.seoKeywords || p.seoKeywordsEn || '',
      seoDescription: p.seoDescription || p.seoDescriptionEn || p.shortDesc || '',
      isActive: p.isActive !== false,
      sortOrder: Number.isFinite(Number(p.sortOrder)) ? Number(p.sortOrder) : index + 1
    };
  });
}

// Normalize navigation ensuring proper ordering and presence of Resources & FAQ
function normalizeNavigation(list) {
  if (!Array.isArray(list) || list.length === 0) return DEFAULT_NAVIGATION;
  let nav = [...list];
  const hasResources = nav.some(item => item.id === 'nav-resources' || item.path === '/resources/faq' || item.path === '/resources' || item.path === '/faq');
  
  if (!hasResources) {
    const resourcesItem = DEFAULT_NAVIGATION.find(item => item.id === 'nav-resources') || {
      id: 'nav-resources',
      labelEn: 'Resources',
      labelFr: 'Ressources',
      path: '/resources/faq',
      isVisible: true,
      hasDropdown: true
    };
    const certIdx = nav.findIndex(item => item.path === '/certifications' || item.id === 'nav-certifications');
    if (certIdx !== -1) {
      nav.splice(certIdx + 1, 0, resourcesItem);
    } else {
      const blogIdx = nav.findIndex(item => item.path === '/blog' || item.id === 'nav-blog');
      if (blogIdx !== -1) {
        nav.splice(blogIdx, 0, resourcesItem);
      } else {
        nav.push(resourcesItem);
      }
    }
  }

  // Normalize the canonical Resources URL even when the server still has legacy /faq data
  return nav.map(item => {
    const normalized = {
      ...item,
      path: item.id === 'nav-resources' || item.path === '/faq' ? '/resources/faq' : item.path,
      dropdownItems: Array.isArray(item.dropdownItems)
        ? item.dropdownItems.map(dropdownItem => (
            dropdownItem.id === 'dropdown-faq' || dropdownItem.path === '/faq'
              ? { ...dropdownItem, path: '/resources/faq' }
              : dropdownItem
          ))
        : item.dropdownItems
    };
    if (normalized.path === '/blog' || normalized.id === 'nav-blog') {
      return { ...normalized, labelEn: 'Blogs', labelFr: 'Blogs' };
    }
    return normalized;
  });
}

// Normalize articles ensuring id, slug, and publish status
function normalizeArticles(list) {
  if (!Array.isArray(list)) return [];
  return list.map(a => ({
    ...a,
    id: a.id || a.slug,
    slug: a.slug || a.id,
    isPublished: a.isPublished !== false
  }));
}

// Find stored data across all storage versions to ensure user modifications are never lost
function findStoredData() {
  const keysToTry = [
    STORAGE_KEY,
    'maxvor_cms_site_data_v10',
    'maxvor_cms_site_data_v9',
    'maxvor_cms_site_data_v8',
    'maxvor_cms_site_data_v7',
    'maxvor_cms_site_data_v6',
    'maxvor_cms_site_data_v5',
    'maxvor_cms_site_data_v4',
    'maxvor_cms_site_data_v3',
    'maxvor_cms_site_data_v2',
    'maxvor_cms_site_data_v1',
    'maxvor_cms_site_data',
    'maxvor_site_data',
    'site_data'
  ];
  for (const k of keysToTry) {
    try {
      const raw = localStorage.getItem(k);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return sanitizeB2B(parsed);
      }
    } catch {}
  }
  return null;
}

// Intelligently merge stored products with codebase products so newly added products are automatically synchronized
// and user-edited images/galleries from the admin panel are 100% preserved
function mergeProductsWithCode(storedList, codeList) {
  if (!Array.isArray(storedList) || storedList.length === 0) return normalizeProducts(codeList);
  const storedMap = new Map();
  storedList.forEach(p => {
    if (!p) return;
    if (p.id) storedMap.set(String(p.id).toLowerCase(), p);
    if (p.slug) storedMap.set(String(p.slug).toLowerCase(), p);
    if (p.model) storedMap.set(String(p.model).toLowerCase(), p);
    if (p.name) storedMap.set(String(p.name).toLowerCase().trim(), p);
  });

  const result = [];
  const processedKeys = new Set();

  codeList.forEach(codeItem => {
    const key = (codeItem.id || codeItem.slug || '').toLowerCase();
    const modelKey = (codeItem.model || '').toLowerCase();
    const nameKey = (codeItem.name || '').toLowerCase().trim();

    const matchedStored = (key && storedMap.get(key)) || (modelKey && storedMap.get(modelKey)) || (nameKey && storedMap.get(nameKey));

    if (matchedStored) {
      // Existing CMS records are authoritative for images. Do not append the
      // code gallery: an image removed in Admin must stay removed after deploy.
      const hasStoredGallery = Object.prototype.hasOwnProperty.call(matchedStored, 'gallery');
      const storedGallery = Array.isArray(matchedStored.gallery) ? matchedStored.gallery : [];

      let finalImg = matchedStored.image;
      if (!finalImg || finalImg.includes('placeholder')) {
        finalImg = codeItem.image || storedGallery[0];
      }
      if (finalImg && !finalImg.startsWith('/') && !finalImg.startsWith('http') && !finalImg.startsWith('data:')) {
        finalImg = '/' + finalImg;
      }

      const finalGallery = hasStoredGallery
        ? storedGallery
        : (finalImg ? [finalImg] : []);

      result.push({
        ...codeItem,
        ...matchedStored,
        image: finalImg,
        gallery: finalGallery.length > 0 ? finalGallery : [finalImg || '/assets/images/placeholder.svg'],
        name: matchedStored.name || codeItem.name,
        detailedSpecs: matchedStored.detailedSpecs || codeItem.detailedSpecs,
        keyFeatures: matchedStored.keyFeatures || codeItem.keyFeatures,
        shortDesc: matchedStored.shortDesc || codeItem.shortDesc,
        categoryId: codeItem.categoryId || matchedStored.categoryId
      });
      if (matchedStored.id) processedKeys.add(String(matchedStored.id).toLowerCase());
      if (matchedStored.slug) processedKeys.add(String(matchedStored.slug).toLowerCase());
    } else {
      result.push(codeItem);
    }
    if (key) processedKeys.add(key);
  });

  // Retain any custom products added dynamically by user in admin UI
  storedList.forEach(p => {
    if (!p) return;
    const k = (p.id || p.slug || '').toLowerCase();
    if (k && !processedKeys.has(k)) {
      result.push(p);
      processedKeys.add(k);
    }
  });

  return normalizeProducts(result).sort((a, b) => (a.sortOrder ?? Number.MAX_SAFE_INTEGER) - (b.sortOrder ?? Number.MAX_SAFE_INTEGER));
}

// Intelligently merge categories
function mergeCategoriesWithCode(storedList, codeList) {
  if (!Array.isArray(storedList) || storedList.length === 0) return codeList;
  const storedMap = new Map();
  storedList.forEach(c => {
    if (c && c.id) storedMap.set(String(c.id).toLowerCase(), c);
  });

  const result = [];
  const processedKeys = new Set();

  codeList.forEach(codeCat => {
    const key = String(codeCat.id).toLowerCase();
    if (storedMap.has(key)) {
      result.push({
        ...codeCat,
        ...storedMap.get(key)
      });
    } else {
      result.push(codeCat);
    }
    processedKeys.add(key);
  });

  storedList.forEach(c => {
    if (c && c.id && !processedKeys.has(String(c.id).toLowerCase())) {
      result.push(c);
      processedKeys.add(String(c.id).toLowerCase());
    }
  });

  return result;
}

// Intelligently merge stored articles with codebase articles so newly added articles are automatically synchronized
function mergeArticlesWithCode(storedList, codeList) {
  if (!Array.isArray(storedList) || storedList.length === 0) return normalizeArticles(codeList);
  const storedMap = new Map();
  storedList.forEach(a => {
    if (!a) return;
    const key = a.id || a.slug;
    if (key) storedMap.set(String(key).toLowerCase(), a);
  });

  const result = [];
  const processedKeys = new Set();

  codeList.forEach(codeItem => {
    const key = (codeItem.id || codeItem.slug || '').toLowerCase();
    if (storedMap.has(key)) {
      result.push({
        ...codeItem,
        ...storedMap.get(key)
      });
    } else {
      result.push(codeItem);
    }
    if (key) processedKeys.add(key);
  });

  storedList.forEach(a => {
    if (!a) return;
    const key = (a.id || a.slug || '').toLowerCase();
    if (key && !processedKeys.has(key)) {
      result.push(a);
      processedKeys.add(key);
    }
  });

  return normalizeArticles(result);
}

// Initialize or load site store with guaranteed backwards compatibility and code synchronization
export function getSiteData() {
  try {
    const parsed = findStoredData();
    if (!parsed) {
      const initial = stripLegacyFrenchData({
        productsEn: normalizeProducts(FEATURED_PRODUCTS),
        categoriesEn: CATEGORIES,
        articlesEn: normalizeArticles(BLOG_ARTICLES),
        navigation: normalizeNavigation(DEFAULT_NAVIGATION),
        seo: DEFAULT_SEO_SETTINGS,
        pageContent: DEFAULT_PAGE_CONTENT,
        lastUpdated: new Date().toISOString()
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }

    const englishStoredData = stripLegacyFrenchData(parsed);
    const merged = sanitizeB2B({
      ...englishStoredData,
      productsEn: mergeProductsWithCode(englishStoredData.productsEn, FEATURED_PRODUCTS),
      categoriesEn: mergeCategoriesWithCode(parsed.categoriesEn, CATEGORIES),
      articlesEn: mergeArticlesWithCode(parsed.articlesEn, BLOG_ARTICLES),
      navigation: normalizeNavigation(parsed.navigation || DEFAULT_NAVIGATION),
      seo: parsed.seo || DEFAULT_SEO_SETTINGS,
      pageContent: parsed.pageContent || DEFAULT_PAGE_CONTENT,
      lastUpdated: parsed.lastUpdated || new Date().toISOString()
    });
    
    // Auto-save merged state to latest key
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    return merged;
  } catch (e) {
    console.error('Failed to load site data', e);
    return {
      productsEn: normalizeProducts(FEATURED_PRODUCTS),
      categoriesEn: CATEGORIES,
      articlesEn: normalizeArticles(BLOG_ARTICLES),
      navigation: normalizeNavigation(DEFAULT_NAVIGATION),
      seo: DEFAULT_SEO_SETTINGS,
      pageContent: DEFAULT_PAGE_CONTENT,
      lastUpdated: new Date().toISOString()
    };
  }
}

function stripLegacyFrenchData(data) {
  if (Array.isArray(data)) return data.map(item => stripLegacyFrenchData(item));
  if (!data || typeof data !== 'object') return data;

  const result = {};
  Object.entries(data).forEach(([key, value]) => {
    // Remove retired French catalog/locale fields while preserving all English
    // content and unrelated admin/business data.
    if (key === 'productsFr' || key === 'categoriesFr' || key === 'articlesFr' || key.endsWith('Fr')) return;
    result[key] = stripLegacyFrenchData(value);
  });
  return result;
}

export function saveSiteData(data) {
  try {
    const updated = {
      ...stripLegacyFrenchData(data),
      lastUpdated: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    // Dispatch a custom event so other components update reactively in real time
    window.dispatchEvent(new CustomEvent('maxvor_site_data_updated', { detail: updated }));

    // Asynchronously synchronize and persist to the Windows Server IIS backend
    try {
      fetch('/api/site-data.ashx', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8'
        },
        body: JSON.stringify(updated)
      }).catch(err => {
        // Silently handle offline/local mock mode
        console.warn('Server sync skipped in offline/preview mode:', err.message);
      });
    } catch {}

    return updated;
  } catch (e) {
    console.error('Failed to save site data', e);
    return data;
  }
}

// Fetch live server-persisted database from IIS backend on app start
export async function fetchServerSiteData() {
  try {
    const res = await fetch('/api/site-data.ashx');
    if (res.ok) {
      const serverData = await res.json();
      if (serverData && typeof serverData === 'object') {
        const serverDataEnglish = stripLegacyFrenchData(serverData);
        const mergedServerData = sanitizeB2B({
          ...serverDataEnglish,
          productsEn: mergeProductsWithCode(serverDataEnglish.productsEn, FEATURED_PRODUCTS),
          categoriesEn: mergeCategoriesWithCode(serverData.categoriesEn, CATEGORIES),
          articlesEn: mergeArticlesWithCode(serverData.articlesEn, BLOG_ARTICLES),
          navigation: normalizeNavigation(serverData.navigation || DEFAULT_NAVIGATION),
          seo: serverData.seo || DEFAULT_SEO_SETTINGS,
          pageContent: serverData.pageContent || DEFAULT_PAGE_CONTENT,
          lastUpdated: new Date().toISOString()
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedServerData));
        window.dispatchEvent(new CustomEvent('maxvor_site_data_updated', { detail: mergedServerData }));
        
        // Auto-persist merged 73 products back to Windows Server IIS so backend JSON stays up to date
        try {
          fetch('/api/site-data.ashx', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
            body: JSON.stringify(mergedServerData)
          }).catch(() => {});
        } catch {}

        return mergedServerData;
      }
    }
  } catch (e) {
    // Normal in offline/local mock preview
  }
  return getSiteData();
}

// Upload image file directly to server's /assets/uploads/ directory
export async function uploadImageToServer(file) {
  if (!file) return null;
  
  try {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch('/api/upload.ashx', {
      method: 'POST',
      body: formData
    });

    if (res.ok) {
      const json = await res.json();
      if (json.success && json.url) {
        return json.url;
      }
    }
  } catch (e) {
    console.warn('Server upload endpoint unreachable, falling back to base64 DataURL');
  }

  // Fallback to local Base64 DataURL
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.readAsDataURL(file);
  });
}

// Upload multiple image files to server's /assets/uploads/ directory
export async function uploadMultipleImagesToServer(files) {
  if (!files || files.length === 0) return [];
  
  const fileArray = Array.from(files);
  const uploadedUrls = [];

  for (let i = 0; i < fileArray.length; i++) {
    const url = await uploadImageToServer(fileArray[i]);
    if (url) uploadedUrls.push(url);
  }

  return uploadedUrls;
}

export function resetSiteDataToDefault() {
  const defaultData = {
    productsEn: FEATURED_PRODUCTS,
    categoriesEn: CATEGORIES,
    articlesEn: BLOG_ARTICLES,
    navigation: DEFAULT_NAVIGATION,
    seo: DEFAULT_SEO_SETTINGS,
    pageContent: DEFAULT_PAGE_CONTENT,
    lastUpdated: new Date().toISOString()
  };
  return saveSiteData(defaultData);
}

// Generate dynamic sitemap.xml
export function generateSitemapXml(siteData = null) {
  const data = siteData || getSiteData();
  const domain = data.seo?.global?.canonicalUrl || 'https://maxvor.com';
  const today = new Date().toISOString().slice(0, 10);

  const staticUrls = [
    { loc: `${domain}/`, priority: '1.0', changefreq: 'daily' },
    { loc: `${domain}/products`, priority: '0.9', changefreq: 'daily' },
    { loc: `${domain}/resources/faq`, priority: '0.85', changefreq: 'weekly' },
    { loc: `${domain}/blog`, priority: '0.9', changefreq: 'daily' },
    { loc: `${domain}/certifications`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${domain}/about`, priority: '0.7', changefreq: 'monthly' },
    { loc: `${domain}/contact`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${domain}/privacy-policy`, priority: '0.3', changefreq: 'yearly' },
    { loc: `${domain}/terms`, priority: '0.3', changefreq: 'yearly' },
  ];

  const productUrls = (data.productsEn || [])
    .filter(p => p.isActive !== false)
    .map(p => ({
      loc: `${domain}/products/${p.slug || p.id}`,
      priority: '0.85',
      changefreq: 'weekly'
    }));

  const articleUrls = (data.articlesEn || [])
    .filter(a => a.isPublished !== false)
    .map(a => ({
      loc: `${domain}/blog/${a.slug || a.id}`,
      priority: '0.75',
      changefreq: 'monthly'
    }));

  const allUrls = [...staticUrls, ...productUrls, ...articleUrls];

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  allUrls.forEach(u => {
    xml += `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>\n`;
  });
  xml += '</urlset>';

  return xml;
}

// Generate dynamic robots.txt
export function generateRobotsTxt(siteData = null) {
  const data = siteData || getSiteData();
  const domain = data.seo?.global?.canonicalUrl || 'https://maxvor.com';
  return `# robots.txt for MAXVOR Medical Export Portal
User-agent: *
Disallow: /admin
Disallow: /api/
Allow: /
Allow: /products
Allow: /resources/faq
Allow: /blog
Allow: /certifications
Allow: /about
Allow: /contact

Sitemap: ${domain}/sitemap.xml
`;
}
