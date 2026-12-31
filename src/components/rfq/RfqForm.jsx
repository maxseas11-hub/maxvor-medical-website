import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { saveWebsiteInquiry } from '../../data/adminInitialData';
import {
  CERTIFICATION_OPTIONS,
  COUNTRY_OPTIONS,
  EMPTY_INQUIRY_VALUES,
  OTHER_PRODUCT_ID,
  buildInquiryPayload,
  buildInquiryRecord,
  createInquiryId
} from '../../data/rfqFormConfig';

const inputClass = 'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-border-soft text-xs text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-secondary';
const labelClass = 'text-xs font-bold text-slate-700';

function initialValuesFor(initialProduct, initialCategory, categories) {
  const knownCategoryIds = new Set((categories || []).map((cat) => cat.id));
  const contextCategory = initialCategory || initialProduct?.categoryId || initialProduct?.category || '';

  return {
    ...EMPTY_INQUIRY_VALUES,
    certifications: [],
    productIds: contextCategory && knownCategoryIds.has(contextCategory) ? [contextCategory] : []
  };
}

export default function RfqForm({ initialProduct = null, initialCategory = null, sourceNote = 'Website RFQ Form', onCloseSuccess = null }) {
  const { t, categories = [], lang } = useLanguage();
  const [values, setValues] = useState(() => initialValuesFor(initialProduct, initialCategory, categories));
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [previewOnly, setPreviewOnly] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [inquiryId, setInquiryId] = useState('');

  const updateValue = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const toggleValue = (field, value) => {
    setValues((prev) => {
      const list = prev[field] || [];
      return {
        ...prev,
        [field]: list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    const fullName = values.fullName.trim();
    const email = values.email.trim();
    const phone = values.phone.trim();
    const details = values.details.trim();

    if (!fullName || !email || !phone || !details) {
      setErrorMessage('Please complete all required fields.');
      return;
    }
    if (!values.consent) {
      setErrorMessage('Please agree to the Privacy Policy and Terms of Use before submitting.');
      return;
    }

    setLoading(true);
    const nextInquiryId = createInquiryId();
    setInquiryId(nextInquiryId);

    // Local preview never sends real inquiries or emails.
    if (import.meta.env.DEV) {
      setPreviewOnly(true);
      setSubmitted(true);
      setLoading(false);
      return;
    }

    try {
      const record = buildInquiryRecord({
        id: nextInquiryId,
        createdAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
        values,
        categories,
        initialProduct,
        sourceNote
      });
      const payload = buildInquiryPayload({
        id: nextInquiryId,
        values,
        categories,
        initialProduct
      });

      await saveWebsiteInquiry(record);

      const response = await fetch('/api/send-rfq.ashx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));

      if (response.ok && result?.success) {
        setPreviewOnly(false);
        setSubmitted(true);
      } else {
        setErrorMessage(result?.error || result?.message || 'Unable to send your inquiry. Please try again or email sales@maxvor.com.');
      }
    } catch (err) {
      setErrorMessage(err?.message || 'Server connection error. Please try again or email sales@maxvor.com.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setValues(initialValuesFor(initialProduct, initialCategory, categories));
    setSubmitted(false);
    setPreviewOnly(false);
    setErrorMessage('');
    setInquiryId('');
  };

  if (submitted) {
    return (
      <div className="bg-white rounded-3xl p-8 sm:p-10 text-center border border-border-soft shadow-xs space-y-4">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-slate-900">
          {previewOnly ? 'Preview Mode: Validation Passed' : 'Inquiry Successfully Submitted!'}
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
          {previewOnly
            ? 'This is a local preview only. No inquiry was saved or emailed. On the live website, your inquiry is stored for our sales team and sent by email.'
            : t('formSuccessMsg')}
        </p>
        <div className="p-4 rounded-2xl bg-slate-50 border border-border-soft text-xs text-slate-700 max-w-sm mx-auto space-y-1">
          <div>Inquiry Reference: <strong className="text-slate-900 font-mono">{inquiryId}</strong></div>
          {!previewOnly && <div>Confirmation: <strong>{values.email}</strong></div>}
        </div>
        <button
          type="button"
          onClick={onCloseSuccess || handleReset}
          className="px-6 py-2.5 rounded-xl bg-secondary hover:bg-secondary-hover text-white text-xs font-bold transition-colors"
        >
          {onCloseSuccess ? 'Close' : 'Submit Another Inquiry'}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-10 border border-border-soft shadow-xs space-y-6" noValidate={false}>
      {initialProduct?.name && (
        <div className="rounded-xl border border-teal-100 bg-teal-50/60 px-4 py-3 text-xs text-teal-900">
          <span className="font-semibold">Product of interest:</span> {initialProduct.name}
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className={labelClass} htmlFor="rfq-name">Name <span className="text-red-500">*</span></label>
          <input
            id="rfq-name"
            type="text"
            required
            autoComplete="name"
            value={values.fullName}
            onChange={(e) => updateValue('fullName', e.target.value)}
            placeholder="Enter your full name"
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <label className={labelClass} htmlFor="rfq-email">Email <span className="text-red-500">*</span></label>
          <input
            id="rfq-email"
            type="email"
            required
            autoComplete="email"
            value={values.email}
            onChange={(e) => updateValue('email', e.target.value)}
            placeholder="Enter your email address"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className={labelClass} htmlFor="rfq-phone">WhatsApp or phone <span className="text-red-500">*</span></label>
          <input
            id="rfq-phone"
            type="tel"
            required
            autoComplete="tel"
            value={values.phone}
            onChange={(e) => updateValue('phone', e.target.value)}
            placeholder="Enter your WhatsApp number or phone"
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <label className={labelClass} htmlFor="rfq-company">Company</label>
          <input
            id="rfq-company"
            type="text"
            autoComplete="organization"
            value={values.company}
            onChange={(e) => updateValue('company', e.target.value)}
            placeholder="Company, hospital, clinic or organization"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className={labelClass} htmlFor="rfq-country">Country</label>
          <input
            id="rfq-country"
            type="text"
            list="rfq-country-options"
            autoComplete="country-name"
            value={values.country}
            onChange={(e) => updateValue('country', e.target.value)}
            placeholder="Select your country or region"
            className={inputClass}
          />
          <datalist id="rfq-country-options">
            {COUNTRY_OPTIONS.map((country) => (
              <option key={country} value={country} />
            ))}
          </datalist>
        </div>

        <div className="space-y-1.5">
          <label className={labelClass} htmlFor="rfq-quantity">Quantity</label>
          <input
            id="rfq-quantity"
            type="text"
            value={values.quantity}
            onChange={(e) => updateValue('quantity', e.target.value)}
            placeholder="e.g. 500 rolls, 2 units"
            className={inputClass}
          />
        </div>
      </div>

      <div className="space-y-2">
        <span className={labelClass}>Required Certifications</span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {CERTIFICATION_OPTIONS.map((cert) => {
            const checked = values.certifications.includes(cert);
            return (
              <label
                key={cert}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                  checked
                    ? 'bg-secondary/10 border-secondary text-secondary'
                    : 'bg-slate-50 border-border-soft text-slate-600 hover:bg-slate-100'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleValue('certifications', cert)}
                  className="h-4 w-4 rounded border-border text-secondary focus:ring-secondary"
                />
                <span>{cert}</span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <span className={labelClass}>Products of Interest</span>
        <div className="flex flex-col gap-2">
          {categories.map((cat) => {
            const checked = values.productIds.includes(cat.id);
            return (
              <label
                key={cat.id}
                className={`flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                  checked
                    ? 'bg-secondary/10 border-secondary text-secondary'
                    : 'bg-slate-50 border-border-soft text-slate-600 hover:bg-slate-100'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleValue('productIds', cat.id)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-border text-secondary focus:ring-secondary"
                />
                <span className="leading-snug font-semibold">{cat.shortName || cat.name}</span>
              </label>
            );
          })}

          <label
            className={`flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
              values.productIds.includes(OTHER_PRODUCT_ID)
                ? 'bg-secondary/10 border-secondary text-secondary'
                : 'bg-slate-50 border-border-soft text-slate-600 hover:bg-slate-100'
            }`}
          >
            <input
              type="checkbox"
              checked={values.productIds.includes(OTHER_PRODUCT_ID)}
              onChange={() => toggleValue('productIds', OTHER_PRODUCT_ID)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-border text-secondary focus:ring-secondary"
            />
            <span className="leading-snug font-semibold">Others</span>
          </label>

          {values.productIds.includes(OTHER_PRODUCT_ID) && (
            <input
              type="text"
              value={values.otherProducts}
              onChange={(e) => updateValue('otherProducts', e.target.value)}
              placeholder="Please specify the other product or model"
              aria-label="Specify other product"
              className={inputClass}
            />
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className={labelClass} htmlFor="rfq-details">Inquiry Details <span className="text-red-500">*</span></label>
        <textarea
          id="rfq-details"
          rows={4}
          required
          value={values.details}
          onChange={(e) => updateValue('details', e.target.value)}
          placeholder="Please tell us about the products you are interested in, including models, specifications, quantities or any questions you may have."
          className={`${inputClass} resize-y`}
        />
      </div>

      <div className="rounded-2xl bg-slate-50 border border-border-soft p-4 space-y-2.5">
        <p className="text-[11px] leading-relaxed text-slate-500">
          We use the information you provide only to respond to your inquiry, prepare quotations and support your request. We do not sell your personal information.
        </p>
        <label className="flex items-start gap-2.5 text-[11px] leading-relaxed text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            required
            checked={values.consent}
            onChange={(e) => updateValue('consent', e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-border text-secondary focus:ring-secondary"
          />
          <span>
            I agree to the use of my information for this inquiry and confirm that I have read the{' '}
            <Link to="/privacy-policy" className="text-secondary font-semibold underline hover:no-underline">Privacy Policy</Link>
            {' '}and agree to the{' '}
            <Link to="/terms" className="text-secondary font-semibold underline hover:no-underline">Terms of Use</Link>.
          </span>
        </label>
      </div>

      <div>
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-xl bg-secondary hover:bg-secondary-hover disabled:opacity-60 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{t('formSubmitting')}</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>{t('formSubmitBtn')}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
