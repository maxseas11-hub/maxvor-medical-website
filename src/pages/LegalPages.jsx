import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, FileText, ArrowLeft } from 'lucide-react';
import { usePageSeo } from '../hooks/usePageSeo';

const LAST_UPDATED = 'December 31, 2026';

function LegalLayout({ icon, eyebrow, title, children }) {
  return (
    <section className="py-12 md:py-16 bg-canvas">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-3xl border border-border-soft shadow-card p-6 sm:p-10 md:p-12 space-y-8">
          <div className="space-y-3 border-b border-border-soft pb-6">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-secondary bg-secondary/10 border border-secondary/20 px-3.5 py-1 rounded-full">
              {icon}
              {eyebrow}
            </span>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight">{title}</h1>
            <p className="text-xs text-slate-500">Last updated: {LAST_UPDATED}</p>
          </div>

          <div className="space-y-7 text-sm text-slate-600 leading-relaxed">
            {children}
          </div>

          <div className="pt-4 border-t border-border-soft flex flex-wrap items-center justify-between gap-4 text-xs">
            <Link to="/" className="inline-flex items-center gap-1.5 font-semibold text-secondary hover:underline">
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Home
            </Link>
            <span className="text-slate-500">
              Questions? Email <a href="mailto:sales@maxvor.com" className="text-secondary font-semibold hover:underline">sales@maxvor.com</a>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Section({ heading, children }) {
  return (
    <div className="space-y-2">
      <h2 className="text-base sm:text-lg font-bold text-slate-900">{heading}</h2>
      {children}
    </div>
  );
}

export function PrivacyPolicyPage() {
  usePageSeo({
    title: 'Privacy Policy | MAXVOR Medical',
    description: 'How MAXVOR collects, uses, stores and protects personal information submitted through our website, inquiry forms and quotation requests.',
    canonical: 'https://maxvor.com/privacy-policy'
  });

  return (
    <LegalLayout icon={<ShieldCheck className="w-3.5 h-3.5" />} eyebrow="Privacy" title="Privacy Policy">
      <p>
        MAXVOR (“we”, “us” or “our”) respects your privacy. This Privacy Policy explains what information we collect when you visit maxvor.com, submit an inquiry or request a quotation, and how we use and protect that information.
      </p>

      <Section heading="1. Information We Collect">
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Contact details you provide, such as your name, email address, WhatsApp or phone number, company, hospital, clinic or organization, and country or region.</li>
          <li>Inquiry details you submit, including products of interest, required certifications, quantities, specifications, models and any other information you choose to share.</li>
          <li>Consent confirmation and basic technical information such as browser type, device type, referring page and general usage data collected through analytics tools.</li>
        </ul>
      </Section>

      <Section heading="2. How We Use Your Information">
        <ul className="list-disc pl-5 space-y-1.5">
          <li>To respond to your inquiry and prepare quotations or product information.</li>
          <li>To communicate with you about your request by email, WhatsApp or phone.</li>
          <li>To maintain internal records of inquiries and improve our products, website and customer service.</li>
          <li>To comply with applicable legal, regulatory or accounting obligations.</li>
        </ul>
      </Section>

      <Section heading="3. Legal Basis and Consent">
        <p>
          We process inquiry information based on your consent and our legitimate interest in responding to business requests. By ticking the consent box on our inquiry form and submitting it, you confirm that you agree to this Privacy Policy and to being contacted about your request.
        </p>
      </Section>

      <Section heading="4. Sharing of Information">
        <p>
          We do not sell your personal information. We may share information only with service providers that help us operate our website, email, hosting and analytics, or when required by law. Such providers are expected to protect the information and use it only for the services they provide to us.
        </p>
      </Section>

      <Section heading="5. Cookies and Analytics">
        <p>
          Our website may use cookies and similar technologies, including Google Tag Manager and analytics, to understand how visitors use the site and improve performance. You can manage cookies through your browser settings.
        </p>
      </Section>

      <Section heading="6. Data Retention and Security">
        <p>
          We retain inquiry information for as long as needed to respond to your request, maintain business records and meet legal obligations. We use reasonable administrative and technical safeguards to protect information stored on our servers. No method of transmission or storage is completely secure.
        </p>
      </Section>

      <Section heading="7. Your Rights">
        <p>
          You may request access to, correction of, or deletion of the personal information you submitted by contacting us at <a href="mailto:sales@maxvor.com" className="text-secondary font-semibold hover:underline">sales@maxvor.com</a>. We will respond within a reasonable period, subject to applicable law.
        </p>
      </Section>

      <Section heading="8. Contact Us">
        <p>
          For privacy questions or requests, contact MAXVOR at <a href="mailto:sales@maxvor.com" className="text-secondary font-semibold hover:underline">sales@maxvor.com</a>.
        </p>
      </Section>
    </LegalLayout>
  );
}

export function TermsPage() {
  usePageSeo({
    title: 'Terms of Use | MAXVOR Medical',
    description: 'Terms governing use of the MAXVOR Medical website, product information, inquiries and quotation requests.',
    canonical: 'https://maxvor.com/terms'
  });

  return (
    <LegalLayout icon={<FileText className="w-3.5 h-3.5" />} eyebrow="Legal" title="Terms of Use">
      <p>
        These Terms of Use govern your access to and use of maxvor.com and any inquiry, quotation or communication you submit through this website. By using this website, you agree to these terms.
      </p>

      <Section heading="1. Website Content">
        <p>
          Product descriptions, specifications, images and other content on this website are provided for general information. We aim to keep information accurate and up to date, but we do not guarantee that every description, image or specification is complete or error-free. Product availability and technical details may change without notice.
        </p>
      </Section>

      <Section heading="2. Inquiries and Quotations">
        <p>
          Submitting an inquiry does not create a binding order or contract. Any quotation we provide is subject to confirmation of specifications, quantity, price, lead time, shipping terms and availability. Orders are binding only when confirmed in writing by both parties.
        </p>
      </Section>

      <Section heading="3. Acceptable Use">
        <p>
          You agree not to misuse this website, including by submitting false or misleading information, attempting to interfere with site security or availability, scraping content at scale, or using the site for unlawful purposes.
        </p>
      </Section>

      <Section heading="4. Intellectual Property">
        <p>
          The MAXVOR name, logo, website design, text, images and other content on this site are owned by or licensed to MAXVOR and may not be copied, reproduced or used for commercial purposes without prior written permission.
        </p>
      </Section>

      <Section heading="5. Third-Party Links">
        <p>
          This website may contain links to third-party websites or services. We are not responsible for their content, privacy practices or availability.
        </p>
      </Section>

      <Section heading="6. Limitation of Liability">
        <p>
          To the extent permitted by law, MAXVOR is not liable for any indirect or incidental loss arising from use of this website or from reliance on general information published on it. Nothing in these terms limits liability that cannot be limited by applicable law.
        </p>
      </Section>

      <Section heading="7. Changes to These Terms">
        <p>
          We may update these Terms of Use from time to time. The updated version will be posted on this page with a revised “Last updated” date. Continued use of the website after changes are posted constitutes acceptance of the updated terms.
        </p>
      </Section>

      <Section heading="8. Contact">
        <p>
          For questions about these terms, contact us at <a href="mailto:sales@maxvor.com" className="text-secondary font-semibold hover:underline">sales@maxvor.com</a>.
        </p>
      </Section>
    </LegalLayout>
  );
}
