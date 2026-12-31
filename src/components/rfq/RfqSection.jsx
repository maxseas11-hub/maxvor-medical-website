import React from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import RfqForm from './RfqForm';

export default function RfqSection() {
  const { lang } = useLanguage();

  return (
    <section
      id="rfq-section"
      className="py-12 md:py-20 bg-canvas rounded-3xl border border-border-soft p-6 sm:p-12 shadow-card"
      data-component="rfq-interactive-section"
    >
      <div className="max-w-4xl mx-auto space-y-8">

        <div className="text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-secondary px-3.5 py-1 rounded-full bg-secondary/10 border border-secondary/20 inline-block">
            {lang === 'fr' ? 'SUPPORT AUX ACHATS' : 'PURCHASING SUPPORT'}
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">
            {lang === 'fr' ? 'Vous Recherchez des Produits Médicaux Spécifiques ?' : 'Looking for Specific Medical Products?'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
            {lang === 'fr'
              ? 'Que vous recherchiez un produit, une marque ou un modèle particulier, MAXVOR est là pour vous aider. Dites-nous ce dont vous avez besoin. Nous assurons l’assistance au sourcing, les demandes techniques et les cotations pour achats unitaires ou commandes groupées.'
              : 'Whether you\'re looking for a particular product, brand, or model, MAXVOR is here to help. Tell us what you need. We provide product inquiries, sourcing assistance, and quotations for individual purchases and larger orders.'}
          </p>
        </div>

        <RfqForm sourceNote="Website RFQ Section" />

      </div>
    </section>
  );
}
