/**
 * WhatsApp Helper Module for Gifted Educational Consultants
 * Handles direct WhatsApp URL generation, unique Reference Order ID generation,
 * and structured order request message encoding.
 */

export interface WhatsAppOrderParams {
  serviceTitle: string;
  serviceCategory?: string;
  clientName: string;
  phone: string;
  stateOrInstitution?: string;
  details?: string;
  referenceOrder: string;
}

/**
 * Helper to build direct WhatsApp links with proper Nigerian country code conversion (234...)
 * Ensures phone number 08134625695 converts to https://wa.me/2348134625695
 */
export function getWhatsAppUrl(phone: string = '08134625695', message: string = ''): string {
  const targetPhone = phone && phone.trim() ? phone.trim() : '08134625695';
  let cleaned = targetPhone.replace(/[^0-9]/g, '');
  
  if (!cleaned || cleaned.length < 5) {
    cleaned = '2348134625695';
  } else if (cleaned.startsWith('0')) {
    cleaned = '234' + cleaned.substring(1);
  } else if (!cleaned.startsWith('234')) {
    cleaned = '234' + cleaned;
  }
  
  const encodedMsg = encodeURIComponent(message || 'Hello Gifted Educational Consultants, I would like to inquire about admission screening and educational services.');
  return `https://wa.me/${cleaned}?text=${encodedMsg}`;
}

/**
 * Generates a unique Reference Order ID in the format:
 * GEC-YYYYMMDD-001, GEC-YYYYMMDD-002, GEC-YYYYMMDD-003, etc.
 */
export function generateUniqueOrderReference(existingOrders: { referenceNumber?: string }[] = []): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const datePrefix = `GEC-${year}${month}${day}-`;

  // Filter existing orders created on the same day
  const todayOrders = existingOrders.filter(
    (o) => o && o.referenceNumber && o.referenceNumber.startsWith(datePrefix)
  );

  let sequenceNum = todayOrders.length + 1;
  let candidate = `${datePrefix}${String(sequenceNum).padStart(3, '0')}`;

  // Ensure strict uniqueness if candidate collision exists
  const existingRefs = new Set(existingOrders.map((o) => o.referenceNumber));
  while (existingRefs.has(candidate)) {
    sequenceNum++;
    candidate = `${datePrefix}${String(sequenceNum).padStart(3, '0')}`;
  }

  return candidate;
}

/**
 * Resolves a clean, professional category name for a service
 */
export function getServiceCategory(title: string = '', tag?: string): string {
  if (tag && tag.trim()) return tag.trim();
  const lower = title.toLowerCase();
  if (lower.includes('jamb') || lower.includes('caps')) return 'JAMB & CAPS Operations';
  if (lower.includes('past question') || lower.includes('solution')) return 'Study Materials & Past Questions';
  if (lower.includes('origin') || lower.includes('birth') || lower.includes('affidavit') || lower.includes('nin')) return 'Official Verification & Documentation';
  if (lower.includes('post-utme') || lower.includes('screening') || lower.includes('admission')) return 'Post-UTME & Admissions';
  if (lower.includes('fee') || lower.includes('acceptance') || lower.includes('registration')) return 'University Clearance & Fees';
  return 'Official Academic Service';
}

/**
 * Generates the exact structured WhatsApp message format requested:
 *
 * 🔥 *GIFTED EDUCATIONAL CONSULTANTS*
 * ━━━━━━━━━━━━━━━━━━━━━━
 * 📋 *EDUCATIONAL SERVICE ORDER REQUEST*
 * 
 * 📌 *Service:* [Selected Service]
 * 🏷️ *Category:* [Service Category]
 * 
 * 👤 *Client Name:* [Client Name]
 * 📞 *Phone / WhatsApp:* [Phone Number]
 * 🏛️ *State / Institution:* [State/Institution]
 * 
 * 📝 *Order Details:* [Registration/Service Details]
 * 🆔 *Reference Order:* [Automatically Generated Unique Order ID]
 * 
 * ━━━━━━━━━━━━━━━━━━━━━━
 * 💳 *PAYMENT INFORMATION*
 * 
 * 💰 *Service Price:* Kindly confirm the price for this service.
 * 
 * 🏦 *Account Details:* Kindly provide the account number/payment details for payment.
 * 
 * ━━━━━━━━━━━━━━━━━━━━━━
 * _Sent via Gifted Educational Consultants Portal_
 */
export function buildWhatsAppOrderMessage(params: WhatsAppOrderParams): string {
  const service = params.serviceTitle?.trim() || 'Educational Consultation Service';
  const category = params.serviceCategory?.trim() || getServiceCategory(service);
  const name = params.clientName?.trim() || 'Client';
  const phone = params.phone?.trim() || 'N/A';
  const stateInst = params.stateOrInstitution?.trim() || 'Not Specified';
  const details = params.details?.trim() || 'Standard registration and processing request';
  const ref = params.referenceOrder?.trim() || generateUniqueOrderReference();

  return `🔥 *GIFTED EDUCATIONAL CONSULTANTS*
━━━━━━━━━━━━━━━━━━━━━━
📋 *EDUCATIONAL SERVICE ORDER REQUEST*

📌 *Service:* ${service}
🏷️ *Category:* ${category}

👤 *Client Name:* ${name}
📞 *Phone / WhatsApp:* ${phone}
🏛️ *State / Institution:* ${stateInst}

📝 *Order Details:* ${details}
🆔 *Reference Order:* ${ref}
━━━━━━━━━━━━━━━━━━━━━━
💳 *PAYMENT INFORMATION*
💰 *Service Price:* Kindly confirm the price for this service.
🏦 *Account Details:* Kindly provide the account number/payment details for payment.
━━━━━━━━━━━━━━━━━━━━━━
_Sent via Gifted Educational Consultants Portal_`;
}

