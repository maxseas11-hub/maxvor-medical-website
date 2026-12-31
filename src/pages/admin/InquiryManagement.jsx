import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  Plus, 
  Mail, 
  Phone, 
  Globe, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Trash2, 
  Edit3, 
  X, 
  Send,
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import {
  exportLeadsToCsv,
  saveWebsiteInquiry,
  updateWebsiteInquiry,
  deleteWebsiteInquiry,
  formatInquiryDateTime
} from '../../data/adminInitialData';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  CERTIFICATION_OPTIONS,
  COUNTRY_OPTIONS,
  OTHER_PRODUCT_ID
} from '../../data/rfqFormConfig';

const EMPTY_MANUAL_LEAD_FORM = {
  buyerName: '',
  email: '',
  phone: '',
  companyName: '',
  country: '',
  quantity: '',
  certifications: [],
  productIds: [],
  otherProducts: '',
  message: '',
  receivedAt: ''
};

export default function InquiryManagement({ leads, onRefreshLeads, selectedLeadFromOverview }) {
  const { categories = [] } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [selectedLead, setSelectedLead] = useState(selectedLeadFromOverview || null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Manual lead form state
  const [newLeadForm, setNewLeadForm] = useState({ ...EMPTY_MANUAL_LEAD_FORM });

  const filteredLeads = leads.filter(item => {
    const matchesSearch = 
      item.buyerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.country?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.id?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
    const matchesCategory = categoryFilter === 'ALL' || item.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const handleStatusChange = async (leadId, newStatus) => {
    const current = leads.find(item => item.id === leadId);
    if (!current) return;
    const updatedRecord = await updateWebsiteInquiry({ ...current, status: newStatus });
    onRefreshLeads(leads.map(item => item.id === leadId ? updatedRecord : item));
    if (selectedLead && selectedLead.id === leadId) {
      setSelectedLead(updatedRecord);
    }
  };

  const handleDelete = async (leadId) => {
    if (window.confirm(`Are you sure you want to delete inquiry ${leadId}?`)) {
      await deleteWebsiteInquiry(leadId);
      const updated = leads.filter(item => item.id !== leadId);
      onRefreshLeads(updated);
      if (selectedLead && selectedLead.id === leadId) {
        setSelectedLead(null);
      }
    }
  };

  const toggleManualListValue = (field, value) => {
    setNewLeadForm((prev) => {
      const list = prev[field] || [];
      return {
        ...prev,
        [field]: list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
      };
    });
  };

  const handleCreateManualLead = (e) => {
    e.preventDefault();
    const newId = 'RFQ-' + new Date().getFullYear() + String(new Date().getMonth() + 1).padStart(2, '0') + '-' + Math.floor(1000 + Math.random() * 9000);
    const receivedAt = newLeadForm.receivedAt.trim();
    const otherText = newLeadForm.otherProducts.trim();

    const productNames = newLeadForm.productIds.map((id) => {
      if (id === OTHER_PRODUCT_ID) {
        return otherText ? `Others: ${otherText}` : 'Others';
      }
      const category = categories.find((item) => item.id === id);
      return category?.name || id;
    });

    const newRecord = {
      id: newId,
      createdAt: receivedAt
        ? receivedAt.replace('T', ' ')
        : new Date().toISOString().replace('T', ' ').substring(0, 19),
      buyerName: newLeadForm.buyerName.trim(),
      email: newLeadForm.email.trim(),
      phone: newLeadForm.phone.trim(),
      message: newLeadForm.message.trim(),
      status: 'New',
      notes: receivedAt
        ? 'Historical website form inquiry manually reconstructed from email notification.'
        : 'Manually logged inquiry lead',
      source: receivedAt ? 'legacy_website_form' : 'manual'
    };

    const companyName = newLeadForm.companyName.trim();
    const country = newLeadForm.country.trim();
    const quantity = newLeadForm.quantity.trim();

    if (companyName) newRecord.companyName = companyName;
    if (country) newRecord.country = country;
    if (quantity) newRecord.quantity = quantity;
    if (productNames.length) newRecord.productName = productNames.join(', ');
    if (newLeadForm.productIds.length) newRecord.category = newLeadForm.productIds[0];
    if (newLeadForm.certifications.length) {
      newRecord.requiredCertifications = newLeadForm.certifications.join(', ');
    }

    saveWebsiteInquiry(newRecord)
      .then((savedRecord) => {
        onRefreshLeads([savedRecord, ...leads]);
      })
      .catch((error) => {
        console.error('Failed to save manual website inquiry', error);
      });
    setIsAddModalOpen(false);
    setNewLeadForm({ ...EMPTY_MANUAL_LEAD_FORM });
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            RFQ Buyer Inquiries & Lead Hub
          </h2>
          <p className="text-xs text-muted mt-0.5">
            Manage inquiries, update procurement statuses, and reply directly to overseas buyers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => exportLeadsToCsv(filteredLeads)}
            className="px-4 py-2.5 rounded-xl bg-white border border-border-soft hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-2 shadow-xs transition-all cursor-pointer"
          >
            <Download className="w-4 h-4 text-secondary" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-secondary hover:bg-secondary-hover text-white text-xs font-bold flex items-center gap-2 shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Log Manual RFQ</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-border-soft shadow-xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-grow w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by buyer name, company, email, country, product, RFQ ID..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-border-soft text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-secondary focus:bg-white transition-all"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <Filter className="w-3.5 h-3.5" />
            <span>Status:</span>
          </div>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-border-soft text-xs font-medium text-slate-800 focus:outline-none focus:border-secondary"
          >
            <option value="ALL">All Statuses ({leads.length})</option>
            <option value="New">New</option>
            <option value="In Review">In Review</option>
            <option value="Replied">Replied</option>
            <option value="Contracted">Contracted</option>
            <option value="Archived">Archived</option>
          </select>

          <select 
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-border-soft text-xs font-medium text-slate-800 focus:outline-none focus:border-secondary"
          >
            <option value="ALL">All Categories</option>
            <option value="point-of-care-ultrasound">Ultrasound Probes</option>
            <option value="bandages-wound-care">Bandages & Wound Care</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-3xl border border-border-soft shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-border-soft text-muted uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4 font-semibold">RFQ ID & Date</th>
                <th className="py-3.5 px-4 font-semibold">Buyer Name & Org</th>
                <th className="py-3.5 px-4 font-semibold">Destination Country</th>
                <th className="py-3.5 px-4 font-semibold">Target Item & Qty</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-soft">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-muted">
                    No inquiry records found matching the current search filters.
                  </td>
                </tr>
              ) : (
                filteredLeads.map((item) => (
                  <tr 
                    key={item.id} 
                    className={`hover:bg-slate-50 transition-colors cursor-pointer ${selectedLead?.id === item.id ? 'bg-teal-50/50' : ''}`}
                    onClick={() => setSelectedLead(item)}
                  >
                    <td className="py-4 px-4 font-mono text-[11px]">
                      <span className="font-bold text-slate-900 block">{item.id}</span>
                      <span className="text-muted">{formatInquiryDateTime(item.createdAt, item.source)}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-bold text-slate-900 block">{item.buyerName}</span>
                      {item.companyName && <span className="text-muted block">{item.companyName}</span>}
                      <span className="text-secondary font-mono text-[11px] block">{item.email}</span>
                    </td>
                    <td className="py-4 px-4 font-medium text-slate-700">
                      {item.country}
                    </td>
                    <td className="py-4 px-4 max-w-[240px]">
                      {item.productName && <span className="font-semibold text-slate-900 block truncate">{item.productName}</span>}
                      {item.quantity && (
                        <span className="text-muted text-[11px] block">Quantity: <strong className="text-slate-800">{item.quantity}</strong></span>
                      )}
                    </td>
                    <td className="py-4 px-4" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={item.status}
                        onChange={(e) => handleStatusChange(item.id, e.target.value)}
                        className={`text-xs font-bold py-1 px-2.5 rounded-lg border focus:outline-none cursor-pointer ${
                          item.status === 'New' ? 'bg-blue-50 text-blue-800 border-blue-200' :
                          item.status === 'In Review' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                          item.status === 'Replied' ? 'bg-teal-50 text-teal-800 border-teal-200' :
                          item.status === 'Contracted' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                          'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        <option value="New">New</option>
                        <option value="In Review">In Review</option>
                        <option value="Replied">Replied</option>
                        <option value="Contracted">Contracted</option>
                        <option value="Archived">Archived</option>
                      </select>
                    </td>
                    <td className="py-4 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <a
                          href={`mailto:${item.email}?subject=MAXVOR Quotation Response (${item.id})&body=Dear ${item.buyerName},%0D%0A%0D%0AThank you for your inquiry regarding ${item.productName}. We are pleased to provide official pricing...`}
                          className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-secondary transition-colors"
                          title="Reply via Email"
                        >
                          <Mail className="w-4 h-4 text-secondary" />
                        </a>
                        <button
                          onClick={() => setSelectedLead(item)}
                          className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors"
                          title="View Full Detail"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Drawer Modal */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-border-soft space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-border-soft">
              <div>
                <span className="font-mono text-xs font-bold text-secondary uppercase tracking-wider">{selectedLead.id}</span>
                <h3 className="text-xl font-black text-slate-900 mt-1">Inquiry Lead Specification</h3>
              </div>
              <button 
                onClick={() => setSelectedLead(null)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {selectedLead.buyerName && (
                <div className="p-3.5 rounded-2xl bg-slate-50 space-y-1">
                  <span className="text-muted block">Buyer Full Name</span>
                  <span className="font-bold text-slate-900 text-sm">{selectedLead.buyerName}</span>
                </div>
              )}
              {selectedLead.email && (
                <div className="p-3.5 rounded-2xl bg-slate-50 space-y-1">
                  <span className="text-muted block">Email Address</span>
                  <a href={`mailto:${selectedLead.email}`} className="font-bold text-secondary text-sm hover:underline flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5" />
                    <span>{selectedLead.email}</span>
                  </a>
                </div>
              )}
              {selectedLead.companyName && (
                <div className="p-3.5 rounded-2xl bg-slate-50 space-y-1">
                  <span className="text-muted block">Organization / Hospital</span>
                  <span className="font-bold text-slate-900 text-sm">{selectedLead.companyName}</span>
                </div>
              )}
              {selectedLead.phone && (
                <div className="p-3.5 rounded-2xl bg-slate-50 space-y-1">
                  <span className="text-muted block">WhatsApp / Phone</span>
                  <span className="font-bold text-slate-900 text-sm">{selectedLead.phone}</span>
                </div>
              )}
              {selectedLead.country && (
                <div className="p-3.5 rounded-2xl bg-slate-50 space-y-1">
                  <span className="text-muted block">Country / Region</span>
                  <span className="font-bold text-slate-900 text-sm">{selectedLead.country}</span>
                </div>
              )}
              {selectedLead.quantity && (
                <div className="p-3.5 rounded-2xl bg-slate-50 space-y-1">
                  <span className="text-muted block">Quantity</span>
                  <span className="font-bold text-slate-900 text-sm">{selectedLead.quantity}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block">Products of Interest & Inquiry Details</span>
              <div className="p-4 rounded-2xl bg-teal-50/50 border border-teal-100 text-xs text-slate-800 space-y-2">
                {selectedLead.productName && (
                  <p className="font-bold text-sm text-teal-950">{selectedLead.productName}</p>
                )}
                {selectedLead.message && (
                  <p className="text-slate-700 leading-relaxed whitespace-pre-line">{selectedLead.message}</p>
                )}
                <div className="pt-2 border-t border-teal-200/60 flex items-center justify-between gap-3 text-[11px] text-teal-900 font-medium">
                  {selectedLead.requiredCertifications && (
                    <span>Required Certifications: <strong>{selectedLead.requiredCertifications}</strong></span>
                  )}
                  <span className="ml-auto">Received: {formatInquiryDateTime(selectedLead.createdAt, selectedLead.source)}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-border-soft">
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted font-medium">Update Status:</span>
                <select
                  value={selectedLead.status}
                  onChange={(e) => handleStatusChange(selectedLead.id, e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-border-soft text-xs font-bold focus:outline-none"
                >
                  <option value="New">New</option>
                  <option value="In Review">In Review</option>
                  <option value="Replied">Replied</option>
                  <option value="Contracted">Contracted</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>

              <a
                href={`mailto:${selectedLead.email}?subject=MAXVOR Quotation Response (${selectedLead.id})&body=Dear ${selectedLead.buyerName},%0D%0A%0D%0AThank you for contacting MAXVOR regarding ${selectedLead.productName}. We are glad to provide you with the official price list and technical specification sheet...`}
                className="px-5 py-2.5 rounded-xl bg-secondary hover:bg-secondary-hover text-white text-xs font-bold flex items-center gap-2 shadow-md transition-all cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Send Official Reply</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Log Manual RFQ Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-border-soft space-y-5 my-6 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-border-soft">
              <h3 className="text-lg font-bold text-slate-900">Log Manual Buyer Inquiry</h3>
              <button 
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateManualLead} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Name *</label>
                  <input 
                    type="text" 
                    required 
                    value={newLeadForm.buyerName}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, buyerName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-border-soft focus:outline-none focus:bg-white"
                    placeholder="Enter your full name"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={newLeadForm.email}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-border-soft focus:outline-none focus:bg-white"
                    placeholder="Enter your email address"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">WhatsApp or phone *</label>
                  <input
                    type="tel"
                    required
                    value={newLeadForm.phone}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-border-soft focus:outline-none focus:bg-white"
                    placeholder="Enter your WhatsApp number or phone"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Company</label>
                  <input 
                    type="text" 
                    value={newLeadForm.companyName}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, companyName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-border-soft focus:outline-none focus:bg-white"
                    placeholder="Company, hospital, clinic or organization"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Country</label>
                  <input 
                    type="text" 
                    list="manual-rfq-country-options"
                    value={newLeadForm.country}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, country: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-border-soft focus:outline-none focus:bg-white"
                    placeholder="Select your country or region"
                  />
                  <datalist id="manual-rfq-country-options">
                    {COUNTRY_OPTIONS.map((country) => (
                      <option key={country} value={country} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Quantity</label>
                  <input 
                    type="text" 
                    value={newLeadForm.quantity}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, quantity: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-border-soft focus:outline-none focus:bg-white"
                    placeholder="e.g. 500 rolls, 2 units"
                  />
                </div>
              </div>

              <div>
                <span className="block font-bold text-slate-700 mb-1.5">Required Certifications</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {CERTIFICATION_OPTIONS.map((cert) => {
                    const checked = newLeadForm.certifications.includes(cert);
                    return (
                      <label
                        key={cert}
                        className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border cursor-pointer transition-colors ${
                          checked
                            ? 'bg-secondary/10 border-secondary text-secondary'
                            : 'bg-slate-50 border-border-soft text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleManualListValue('certifications', cert)}
                          className="h-3.5 w-3.5 rounded border-border text-secondary focus:ring-secondary"
                        />
                        <span className="font-semibold">{cert}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block font-bold text-slate-700 mb-1.5">Products of Interest</span>
                <div className="flex flex-col gap-2">
                  {categories.map((cat) => {
                    const checked = newLeadForm.productIds.includes(cat.id);
                    return (
                      <label
                        key={cat.id}
                        className={`flex items-start gap-2.5 px-3 py-2 rounded-xl border cursor-pointer transition-colors ${
                          checked
                            ? 'bg-secondary/10 border-secondary text-secondary'
                            : 'bg-slate-50 border-border-soft text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleManualListValue('productIds', cat.id)}
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded border-border text-secondary focus:ring-secondary"
                        />
                        <span className="leading-snug font-semibold">{cat.shortName || cat.name}</span>
                      </label>
                    );
                  })}

                  <label
                    className={`flex items-start gap-2.5 px-3 py-2 rounded-xl border cursor-pointer transition-colors ${
                      newLeadForm.productIds.includes(OTHER_PRODUCT_ID)
                        ? 'bg-secondary/10 border-secondary text-secondary'
                        : 'bg-slate-50 border-border-soft text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={newLeadForm.productIds.includes(OTHER_PRODUCT_ID)}
                      onChange={() => toggleManualListValue('productIds', OTHER_PRODUCT_ID)}
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded border-border text-secondary focus:ring-secondary"
                    />
                    <span className="leading-snug font-semibold">Others</span>
                  </label>

                  {newLeadForm.productIds.includes(OTHER_PRODUCT_ID) && (
                    <input
                      type="text"
                      value={newLeadForm.otherProducts}
                      onChange={(e) => setNewLeadForm({ ...newLeadForm, otherProducts: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-border-soft focus:outline-none focus:bg-white"
                      placeholder="Please specify the other product or model"
                      aria-label="Specify other product"
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Inquiry Details *</label>
                <textarea 
                  rows={4}
                  required
                  value={newLeadForm.message}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, message: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-border-soft focus:outline-none focus:bg-white resize-y"
                  placeholder="Please tell us about the products you are interested in, including models, specifications, quantities or any questions you may have."
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Original Received Date (optional)</label>
                <input
                  type="datetime-local"
                  value={newLeadForm.receivedAt}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, receivedAt: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-border-soft focus:outline-none focus:bg-white"
                />
                <p className="text-[11px] text-muted mt-1">Use this for historical website inquiries reconstructed from an email notification.</p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border-soft">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-secondary hover:bg-secondary-hover text-white font-bold"
                >
                  Save Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
