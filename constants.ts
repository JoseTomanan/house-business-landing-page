export const HOUSE_ADDRESS = "McArthur Highway, Maticmatic, Sta. Barbara, Pangasinan";

export const GOOGLE_MAPS_URL = "https://maps.app.goo.gl/buNVL1cDgSbH3ELG8";

const FACEBOOK_PAGE_ID = "61590914303495";
export const FACEBOOK_URL = `https://www.facebook.com/${FACEBOOK_PAGE_ID}`;
export const MESSENGER_URL = `https://m.me/${FACEBOOK_PAGE_ID}`;

export const VIBER_NUMBER = "+63 908 811 8119";
export const WHATSAPP_NUMBER = "+63 908 811 8119";
export const MOBILE_NUMBER = "+63 908 811 8119";

export const ROOM_1_NIGHTLY_RATE = 1_100;
export const ROOM_2_NIGHTLY_RATE = 1_100;
export const ROOM_3_NIGHTLY_RATE = 1_100;
export const ROOM_4_NIGHTLY_RATE = 1_300;
export const ROOM_5_NIGHTLY_RATE = 2_200;

// Placeholder copy for the FAQs section.
export const FAQS = [
  {
    question: "Is the calendar updated?",
    answer: "Yes, it is updated in real time. If you see a night marked as unavailable, it means that night is already booked.",
  },
  {
    question: "How do I book a room?",
    answer: "Send us your room number, check-in date, and checkout date via Messenger, Viber, or WhatsApp. We will confirm availability and walk you through payment.",
  },
  {
    question: "What time can I check in and check out?",
    answer: "You can check in from 2 p.m. Please check out by noon on your departure date. Both times are local to the Philippines.",
  },
  {
    question: "Which nights should I check on the calendar?",
    answer: "Check each night you will stay. For example, if you arrive on Friday and leave on Sunday, look for Friday and Saturday nights.",
  },
  {
    question: "Can I add additional guests per room?",
    answer: "Yes, we provide extra beds for additional guests, for a charge of Php 300 per person.",
  },
] as const satisfies readonly { question: string; answer: string }[];
