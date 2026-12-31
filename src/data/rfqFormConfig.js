// Shared field configuration and submission builders for every public inquiry form.
// Both the homepage RFQ section and the RFQ modal use this single source of truth.

export const CERTIFICATION_OPTIONS = [
  'CE',
  'ISO 13485',
  'IEC 60601',
  'Other'
];

// Used by the Country / Region input. The field also accepts free text,
// so buyers can type a country or territory that is not listed.
export const COUNTRY_OPTIONS = [
  'Afghanistan', 'Albania', 'Algeria', 'Andorra', 'Angola', 'Argentina', 'Armenia',
  'Australia', 'Austria', 'Azerbaijan', 'Bahrain', 'Bangladesh', 'Barbados', 'Belarus',
  'Belgium', 'Belize', 'Benin', 'Bhutan', 'Bolivia', 'Bosnia and Herzegovina', 'Botswana',
  'Brazil', 'Brunei', 'Bulgaria', 'Burkina Faso', 'Burundi', 'Cambodia', 'Cameroon',
  'Canada', 'Cape Verde', 'Chad', 'Chile', 'China', 'Colombia', 'Comoros', 'Congo',
  'Costa Rica', "Côte d'Ivoire", 'Croatia', 'Cyprus', 'Czech Republic', 'Denmark',
  'Djibouti', 'Dominican Republic', 'Ecuador', 'Egypt', 'El Salvador', 'Equatorial Guinea',
  'Eritrea', 'Estonia', 'Eswatini', 'Ethiopia', 'Fiji', 'Finland', 'France', 'Gabon',
  'Gambia', 'Georgia', 'Germany', 'Ghana', 'Greece', 'Guatemala', 'Guinea', 'Guinea-Bissau',
  'Guyana', 'Haiti', 'Honduras', 'Hungary', 'Iceland', 'India', 'Indonesia', 'Iraq',
  'Ireland', 'Israel', 'Italy', 'Jamaica', 'Japan', 'Jordan', 'Kazakhstan', 'Kenya',
  'Kuwait', 'Kyrgyzstan', 'Laos', 'Latvia', 'Lebanon', 'Lesotho', 'Liberia', 'Libya',
  'Lithuania', 'Luxembourg', 'Madagascar', 'Malawi', 'Malaysia', 'Maldives', 'Mali',
  'Malta', 'Mauritania', 'Mauritius', 'Mexico', 'Moldova', 'Mongolia', 'Montenegro',
  'Morocco', 'Mozambique', 'Myanmar', 'Namibia', 'Nepal', 'Netherlands', 'New Zealand',
  'Nicaragua', 'Niger', 'Nigeria', 'North Macedonia', 'Norway', 'Oman', 'Pakistan',
  'Panama', 'Papua New Guinea', 'Paraguay', 'Peru', 'Philippines', 'Poland', 'Portugal',
  'Qatar', 'Romania', 'Rwanda', 'Saudi Arabia', 'Senegal', 'Serbia', 'Sierra Leone',
  'Singapore', 'Slovakia', 'Slovenia', 'Somalia', 'South Africa', 'South Korea',
  'South Sudan', 'Spain', 'Sri Lanka', 'Sudan', 'Suriname', 'Sweden', 'Switzerland',
  'Tanzania', 'Thailand', 'Togo', 'Tunisia', 'Turkey', 'Uganda', 'Ukraine',
  'United Arab Emirates', 'United Kingdom', 'United States', 'Uruguay', 'Uzbekistan',
  'Venezuela', 'Vietnam', 'Yemen', 'Zambia', 'Zimbabwe'
];

export const OTHER_PRODUCT_ID = 'others';

export const EMPTY_INQUIRY_VALUES = {
  fullName: '',
  email: '',
  phone: '',
  company: '',
  country: '',
  quantity: '',
  certifications: [],
  productIds: [],
  otherProducts: '',
  details: '',
  consent: false
};

export function createInquiryId(now = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `RFQ-${year}${month}-${suffix}`;
}

function selectedProductNames(values, categories = []) {
  return (values.productIds || [])
    .map((id) => {
      if (id === OTHER_PRODUCT_ID) {
        const detail = (values.otherProducts || '').trim();
        return detail ? `Others: ${detail}` : 'Others';
      }
      const category = categories.find((item) => item.id === id);
      return category?.name || id;
    })
    .filter(Boolean);
}

// Payload sent to /api/send-rfq.ashx. Optional fields are omitted entirely
// when the buyer leaves them blank. No default volume, category or certification.
export function buildInquiryPayload({ id, values, categories = [], initialProduct = null }) {
  const productNames = selectedProductNames(values, categories);
  const payload = {
    Inquiry_ID: id,
    Buyer_Name: values.fullName.trim(),
    Buyer_Email: values.email.trim(),
    Buyer_Phone: values.phone.trim(),
    Specific_Requirements: values.details.trim()
  };

  const company = values.company.trim();
  const country = values.country.trim();
  const quantity = values.quantity.trim();

  if (company) payload.Company_Name = company;
  if (country) payload.Country = country;
  if (quantity) payload.Estimated_Volume = quantity;
  if (initialProduct?.name) payload.Product_Name = initialProduct.name;
  if (productNames.length) payload.Interested_Categories = productNames.join(', ');
  if (values.certifications?.length) {
    payload.Required_Certifications = values.certifications.join(', ');
  }

  return payload;
}

// Record stored by /api/website-inquiries.ashx and read by the admin panel.
// Optional keys are omitted when empty so the admin never displays placeholders.
export function buildInquiryRecord({ id, createdAt, values, categories = [], initialProduct = null, sourceNote = 'Website RFQ Form' }) {
  const productNames = selectedProductNames(values, categories);
  const record = {
    id,
    createdAt,
    buyerName: values.fullName.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    message: values.details.trim(),
    status: 'New',
    priority: 'High',
    notes: `Submitted via ${sourceNote}`,
    source: 'website_form',
    consentGiven: true
  };

  const company = values.company.trim();
  const country = values.country.trim();
  const quantity = values.quantity.trim();
  const productName = [initialProduct?.name, productNames.join(', ')].filter(Boolean).join(', ');

  if (company) record.companyName = company;
  if (country) record.country = country;
  if (quantity) record.quantity = quantity;
  if (productName) record.productName = productName;
  if (values.productIds?.length) record.category = values.productIds[0];
  if (values.certifications?.length) {
    record.requiredCertifications = values.certifications.join(', ');
  }

  return record;
}
