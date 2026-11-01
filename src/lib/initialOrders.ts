import { ServiceOrder } from '../types.js';

export const initialOrders: ServiceOrder[] = [
  {
    id: 'ord-1001',
    serviceId: 'serv-1',
    serviceName: 'JAMB Change of Course & Institution Processing',
    serviceCategory: 'JAMB & CAPS Operations',
    customerName: 'Oluwaseun Adeyemi',
    customerEmail: 'seun.adeyemi@gmail.com',
    customerPhone: '08123456789',
    whatsappNumber: '08123456789',
    stateOrInstitution: 'Kwara State / UNILORIN',
    details: 'Want to change from UNILAG Pharmacy (Score 222) to UNILORIN Biochemistry / Pharmacology.',
    amount: 0,
    formattedAmount: 'Price on Request',
    status: 'completed',
    createdAt: '2026-08-22T11:00:00Z',
    referenceNumber: 'GEC-20260822-001',
    whatsappMessage: `🔥 *GIFTED EDUCATIONAL CONSULTANTS*
━━━━━━━━━━━━━━━━━━━━━━
📋 *EDUCATIONAL SERVICE ORDER REQUEST*

📌 *Service:* JAMB Change of Course & Institution Processing
🏷️ *Category:* JAMB & CAPS Operations

👤 *Client Name:* Oluwaseun Adeyemi
📞 *Phone / WhatsApp:* 08123456789
🏛️ *State / Institution:* Kwara State / UNILORIN

📝 *Order Details:* Want to change from UNILAG Pharmacy (Score 222) to UNILORIN Biochemistry / Pharmacology.
🆔 *Reference Order:* GEC-20260822-001
━━━━━━━━━━━━━━━━━━━━━━
💳 *PAYMENT INFORMATION*
💰 *Service Price:* Kindly confirm the price for this service.
🏦 *Account Details:* Kindly provide the account number/payment details for payment.
━━━━━━━━━━━━━━━━━━━━━━
_Sent via Gifted Educational Consultants Portal_`,
  },
  {
    id: 'ord-1002',
    serviceId: 'serv-4',
    serviceName: 'Post-UTME & JAMB Past Questions & Answers (PDF Pack)',
    serviceCategory: 'Study Materials & Past Questions',
    customerName: 'Zainab Abubakar',
    customerEmail: 'zainab.abu@gmail.com',
    customerPhone: '08098765432',
    whatsappNumber: '08098765432',
    stateOrInstitution: 'Kwara State / UNILORIN',
    details: 'UNILORIN Post-UTME Past Questions for Faculty of Clinical Sciences (General Paper & Sciences).',
    amount: 0,
    formattedAmount: 'Price on Request',
    status: 'processing',
    createdAt: '2026-08-23T09:15:00Z',
    referenceNumber: 'GEC-20260823-001',
    whatsappMessage: `🔥 *GIFTED EDUCATIONAL CONSULTANTS*
━━━━━━━━━━━━━━━━━━━━━━
📋 *EDUCATIONAL SERVICE ORDER REQUEST*

📌 *Service:* Post-UTME & JAMB Past Questions & Answers (PDF Pack)
🏷️ *Category:* Study Materials & Past Questions

👤 *Client Name:* Zainab Abubakar
📞 *Phone / WhatsApp:* 08098765432
🏛️ *State / Institution:* Kwara State / UNILORIN

📝 *Order Details:* UNILORIN Post-UTME Past Questions for Faculty of Clinical Sciences (General Paper & Sciences).
🆔 *Reference Order:* GEC-20260823-001
━━━━━━━━━━━━━━━━━━━━━━
💳 *PAYMENT INFORMATION*
💰 *Service Price:* Kindly confirm the price for this service.
🏦 *Account Details:* Kindly provide the account number/payment details for payment.
━━━━━━━━━━━━━━━━━━━━━━
_Sent via Gifted Educational Consultants Portal_`,
  },
  {
    id: 'ord-1003',
    serviceId: 'serv-2',
    serviceName: 'Verified O’Level Result Upload on JAMB CAPS',
    serviceCategory: 'JAMB & CAPS Operations',
    customerName: 'Victor Ezenwa',
    customerEmail: 'victor.ezenwa@yahoo.com',
    customerPhone: '07033445566',
    whatsappNumber: '07033445566',
    stateOrInstitution: 'Enugu State / UNN',
    details: 'Upload WAEC 2026 result slip to replace awaiting result status on JAMB profile.',
    amount: 0,
    formattedAmount: 'Price on Request',
    status: 'pending',
    studentId: 'stu-5',
    createdAt: '2026-08-23T14:40:00Z',
    referenceNumber: 'GEC-20260823-002',
    progressNote: 'Reviewing WAEC scratch card serial details and O’Level grades before submission.',
    updatedAt: '2026-08-23T16:00:00Z',
    whatsappMessage: `🔥 *GIFTED EDUCATIONAL CONSULTANTS*
━━━━━━━━━━━━━━━━━━━━━━
📋 *EDUCATIONAL SERVICE ORDER REQUEST*

📌 *Service:* Verified O’Level Result Upload on JAMB CAPS
🏷️ *Category:* JAMB & CAPS Operations

👤 *Client Name:* Victor Ezenwa
📞 *Phone / WhatsApp:* 07033445566
🏛️ *State / Institution:* Enugu State / UNN

📝 *Order Details:* Upload WAEC 2026 result slip to replace awaiting result status on JAMB profile.
🆔 *Reference Order:* GEC-20260823-002
━━━━━━━━━━━━━━━━━━━━━━
💳 *PAYMENT INFORMATION*
💰 *Service Price:* Kindly confirm the price for this service.
🏦 *Account Details:* Kindly provide the account number/payment details for payment.
━━━━━━━━━━━━━━━━━━━━━━
_Sent via Gifted Educational Consultants Portal_`,
  },
  {
    id: 'ord-1004',
    serviceId: 'serv-3',
    serviceName: 'Post-UTME Pre-Admission Screening Registration Desk',
    serviceCategory: 'Screening & Admissions',
    studentId: 'stu-ola',
    customerName: 'Ola Obanifemi',
    customerEmail: 'olaobanifemi@gmail.com',
    customerPhone: '08134625695',
    whatsappNumber: '08134625695',
    stateOrInstitution: 'Kwara State / UNILORIN',
    details: 'UNILORIN MBBS Pre-admission screening registration assistance and O’Level upload verification.',
    amount: 0,
    formattedAmount: 'Price on Request',
    status: 'processing',
    createdAt: '2026-08-24T10:00:00Z',
    referenceNumber: 'GEC-20260824-001',
    progressNote: 'WAEC results verified on portal. Application documents queued for official UNILORIN CBT portal registration.',
    updatedAt: '2026-08-25T14:30:00Z',
    whatsappMessage: `🔥 *GIFTED EDUCATIONAL CONSULTANTS*
━━━━━━━━━━━━━━━━━━━━━━
📋 *EDUCATIONAL SERVICE ORDER REQUEST*

📌 *Service:* Post-UTME Pre-Admission Screening Registration Desk
🏷️ *Category:* Screening & Admissions

👤 *Client Name:* Ola Obanifemi
📞 *Phone / WhatsApp:* 08134625695
🏛️ *State / Institution:* Kwara State / UNILORIN

📝 *Order Details:* UNILORIN MBBS Pre-admission screening registration assistance and O’Level upload verification.
🆔 *Reference Order:* GEC-20260824-001
━━━━━━━━━━━━━━━━━━━━━━
💳 *PAYMENT INFORMATION*
💰 *Service Price:* Kindly confirm the price for this service.
🏦 *Account Details:* Kindly provide the account number/payment details for payment.
━━━━━━━━━━━━━━━━━━━━━━
_Sent via Gifted Educational Consultants Portal_`,
  }
];
