import React from 'react';
import { X, FileText } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import RfqForm from '../rfq/RfqForm';

export default function RfqModal({ isOpen, onClose, initialProduct = null, initialCategory = null }) {
  const { t, lang } = useLanguage();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-border-soft overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">

        {/* Modal Header */}
        <div className="px-6 py-5 bg-canvas-alt border-b border-border-soft flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-secondary/10 text-secondary">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-primary">
                {t('rfqModalTitle')}
              </h3>
              <p className="text-xs text-muted">
                {lang === 'fr' ? 'Équipe Exportation China • Réponse officielle sous 12h' : 'MAXVOR Export Desk • Direct Response within 12h'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-muted hover:text-primary hover:bg-slate-200 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 max-h-[80vh] overflow-y-auto">
          <RfqForm
            initialProduct={initialProduct}
            initialCategory={initialCategory}
            sourceNote="Website RFQ Modal"
            onCloseSuccess={onClose}
          />
        </div>

      </div>
    </div>
  );
}
