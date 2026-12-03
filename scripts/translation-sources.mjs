import { readFileSync } from 'node:fs';
import { FEATURED_PRODUCTS } from '../src/data/products.js';
import { CATEGORIES } from '../src/data/categories.js';
import { BLOG_ARTICLES } from '../src/data/articles.js';

const stored = JSON.parse(readFileSync(new URL('../public/api/site-data.json', import.meta.url), 'utf8'));

function records(code, snapshot = []) {
  return [...new Map([...code, ...snapshot].map(record => [record.id, record])).values()];
}

export const sourceRecords = {
  categories: records(CATEGORIES, stored.categoriesEn),
  products: records(FEATURED_PRODUCTS, stored.productsEn),
  articles: records(BLOG_ARTICLES, stored.articlesEn),
};
