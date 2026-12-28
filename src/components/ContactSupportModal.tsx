import React, { useState, useEffect } from 'react';
import { X, HelpCircle, MessageSquare, Phone, Mail, Send, CheckCircle2, ChevronDown, ChevronUp, AlertCircle, ShoppingBag, ShieldCheck, Upload, FileText, Paperclip } from 'lucide-react';
import { UserProfile, PlacedOrder } from '../types';
import { validateAndProcessFileUpload, ValidatedFileResult } from '../lib/fileUpload';

interface ContactSupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  orders?: PlacedOrder[];
  prefilledOrderId?: string;
  initialOrderId?: string;
  initialProductName?: string;
}

export const ContactSupportModal: React.FC<ContactSupportModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  orders = [],
  prefilledOrderId,
  initialOrderId,
  initialProductName,
}) => {
  const effectiveOrderId = prefilledOrderId || initialOrderId || '';
  const [selectedOrderId, setSelectedOrderId] = useState<string>(effectiveOrderId);
  const [topic, setTopic] = useState<string>('Order Status / Delivery');
  const [message, setMessage] = useState<string>('');
  const [attachment, setAttachment] = useState<ValidatedFileResult | null>(null);
  const [uploadError, setUploadError] = useState<string>('');
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [ticketId, setTicketId] = useState<string>('');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  useEffect(() => {
    if (isOpen) {
      setSelectedOrderId(effectiveOrderId);
      setIsSubmitted(false);
      if (initialProductName) {
        setMessage(`Issue regarding product: ${initialProductName}\n`);
      }
    }
  }, [isOpen, effectiveOrderId, initialProductName]);

  if (!isOpen) return null;

  const handleFileUploadChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError('');
    const result = await validateAndProcessFileUpload(file, { maxSizeMb: 5 });
    if (result.success) {
      setAttachment(result);
    } else {
      setUploadError(result.error || 'Invalid file format');
      setAttachment(null);
    }
  };

  const handleSubmitInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setTicketId('TKT-' + Math.floor(100000 + Math.random() * 900000));
    setIsSubmitted(true);
  };

  const selectedOrder = orders.find((o) => o.orderId === selectedOrderId);

  // Clean phone number for WhatsApp
  const storePhone = '919876543210';
  const whatsappText = selectedOrder
    ? `Hi Inception Support! I need help with Order ID: ${selectedOrder.orderId}${initialProductName ? ` (Product: ${initialProductName})` : ` (${selectedOrder.items.length} components, ₹${selectedOrder.grandTotal})`}. Issue: ${topic}`
    : `Hi Inception Support! I have a question regarding campus hardware components and orders.${initialProductName ? ` Product: ${initialProductName}.` : ''} Topic: ${topic}`;

  const whatsappUrl = `https://wa.me/${storePhone}?text=${encodeURIComponent(whatsappText)}`;

  const faqs = [
    {
      q: 'How does Cash on Delivery (COD) component handoff work?',
      a: 'Once you place a COD order, your college store owner receives an alert. The components are packed and delivered directly to your campus address/hostel. You pay the exact amount in cash or UPI during handoff.',
    },
    {
      q: 'Can I cancel an order after placing it?',
      a: 'Yes! You can cancel your order anytime before it is marked as "Dispatched" directly from your Profile > Component Orders tab, or by contacting the store owner via WhatsApp.',
    },
    {
      q: 'What if a component (e.g., sensor or microcontroller) is defective?',
      a: 'We offer a 7-day campus replacement guarantee for all non-damaged components. Bring the component to your college store or contact us here with your Order ID for instant exchange.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 dark:bg-black/75 backdrop-blur-sm overflow-hidden">
      <div className="relative w-full max-w-3xl max-h-[92vh] bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden my-auto text-zinc-800 dark:text-zinc-200 flex flex-col">
        
        {/* Header */}
        <div className="flex-shrink-0 flex items-center justify-between p-4 sm:p-5 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0e1118] text-zinc-900 dark:text-white">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
              <HelpCircle className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                Customer Support & Help Center
              </h2>
              <p className="text-xs text-zinc-600 dark:text-zinc-300">
                Get instant assistance with orders, hardware testing, or component returns
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 sm:p-2 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#141821] transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Contact Buttons Row */}
        <div className="flex-shrink-0 p-3 bg-zinc-100 dark:bg-[#141821] border-b border-zinc-200 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="p-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl flex items-center justify-center space-x-2 transition-all shadow-sm"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Chat on WhatsApp</span>
          </a>

          <a
            href="tel:+919876543210"
            className="p-2.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-bold rounded-xl flex items-center justify-center space-x-2 transition-all shadow-sm"
          >
            <Phone className="w-4 h-4" />
            <span>Call +91 98765 43210</span>
          </a>

          <a
            href="mailto:support@inception-hardware.in"
            className="p-2.5 bg-zinc-100 dark:bg-[#141821] hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-900 dark:text-white font-bold rounded-xl flex items-center justify-center space-x-2 transition-all shadow-sm"
          >
            <Mail className="w-4 h-4" />
            <span>Email Campus Store</span>
          </a>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-h-0 space-y-6 text-xs">
          
          {/* Form Section */}
          <div className="bg-zinc-50 dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Send Support Ticket / Inquiry</h3>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Our campus store team responds within 15 minutes.</p>
              </div>
              <span className="px-2.5 py-1 bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 font-bold rounded-full text-[10px] uppercase">
                Active Priority Support
              </span>
            </div>

            {isSubmitted ? (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 rounded-xl text-center space-y-2.5">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-zinc-900 dark:text-white text-sm">Inquiry Ready to Send ({ticketId})</h4>
                <p className="text-zinc-600 dark:text-zinc-400 text-xs">
                  Send your prepared message directly to our support team on WhatsApp for the fastest response
                  {userProfile.phone ? ` (callback: ${userProfile.phone})` : ''}.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <a
                    href={`https://wa.me/${storePhone}?text=${encodeURIComponent(
                      `[${ticketId}] ${whatsappText}\nMessage: ${message}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs inline-flex items-center gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Send on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setIsSubmitted(false);
                      setMessage('');
                    }}
                    className="px-4 py-1.5 bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white font-bold rounded-lg text-xs cursor-pointer"
                  >
                    Submit Another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitInquiry} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Select Order (Optional):</label>
                    <select
                      value={selectedOrderId}
                      onChange={(e) => setSelectedOrderId(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-200"
                    >
                      <option value="">General Query (No Order)</option>
                      {orders.map((ord) => (
                        <option key={ord.orderId} value={ord.orderId}>
                          {ord.orderId} - ₹{ord.grandTotal} ({ord.status})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Issue Topic:</label>
                    <select
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-200"
                    >
                      <option value="Order Status / Delivery">Order Status & Delivery Delay</option>
                      <option value="Order Cancellation">Request Order Cancellation</option>
                      <option value="Defective Component">Defective Component Replacement</option>
                      <option value="Technical Pinout Doubt">Pinout / Circuit Diagram Doubt</option>
                      <option value="Custom 3D Printing / PCB">Custom 3D Printing or PCB Query</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">Message / Details:</label>
                  <textarea
                    rows={3}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your issue or component requirement..."
                    className="w-full px-3 py-2 bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* Secure Attachment File Upload */}
                <div>
                  <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1 flex items-center space-x-1.5">
                    <Paperclip className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>Attach Photo / Circuit Screenshot / Bill (Optional):</span>
                  </label>
                  <div className="flex items-center space-x-3">
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={handleFileUploadChange}
                      className="block w-full text-xs text-zinc-500 dark:text-zinc-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-amber-50 dark:bg-amber-500/10 file:text-amber-700 dark:text-amber-300 hover:file:bg-blue-100 cursor-pointer"
                    />
                  </div>
                  {uploadError && (
                    <p className="text-xs text-rose-600 font-semibold mt-1">{uploadError}</p>
                  )}
                  {attachment && attachment.dataUrl && (
                    <div className="mt-2 p-2 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-xl flex items-center justify-between text-xs text-amber-700 dark:text-amber-300">
                      <div className="flex items-center space-x-2 truncate">
                        <FileText className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                        <span className="font-bold truncate">{attachment.fileName}</span>
                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400">({attachment.fileSizeKb} KB)</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAttachment(null)}
                        className="text-xs font-bold text-rose-600 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-zinc-950 font-bold rounded-xl shadow-sm flex items-center space-x-1.5 transition-all"
                  >
                    <Send className="w-4 h-4" />
                    <span>Submit Support Ticket</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Frequently Asked Questions */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>Frequently Asked Questions</span>
            </h3>

            <div className="space-y-2">
              {faqs.map((faq, idx) => {
                const isExpanded = expandedFaq === idx;
                return (
                  <div
                    key={idx}
                    className="border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-[#0e1118] overflow-hidden transition-all"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedFaq(isExpanded ? null : idx)}
                      className="w-full p-3.5 text-left font-bold text-zinc-800 dark:text-zinc-200 flex items-center justify-between bg-zinc-50 dark:bg-[#121620] hover:bg-zinc-100 dark:hover:bg-[#141821] transition-colors"
                    >
                      <span>{faq.q}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                      )}
                    </button>
                    {isExpanded && (
                      <div className="p-3.5 border-t border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 text-xs bg-white dark:bg-[#0e1118] leading-relaxed">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="flex-shrink-0 p-3 sm:p-4 bg-zinc-50 dark:bg-[#121620] border-t border-zinc-200 dark:border-zinc-800 flex justify-between items-center text-xs">
          <span className="text-zinc-500 dark:text-zinc-400">Inception Hardware Store • Campus Tech Support</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white dark:bg-[#0e1118] hover:bg-zinc-100 dark:hover:bg-[#141821] text-zinc-900 dark:text-white font-bold rounded-lg shadow-sm"
          >
            Close Support
          </button>
        </div>

      </div>
    </div>
  );
};
