export const APP_NAME = 'Sticker Sheet';
export const APP_DESCRIPTION = 'Log one small thing a day while you pay off debt and build savings. Free, private and made for the UK.';

export type Contact = { name: string; about: string; phone: string; tel: string; hours: string; site: string };

// Numbers and hours read on each organisation's own site on 31 December 2026. Check them again before launch.
export const CONTACTS = {
  samaritans: { name: 'Samaritans', about: 'For anything that is hard to carry, not only a crisis.', phone: '116 123', tel: '116123', hours: 'Free, day or night, every day', site: 'https://www.samaritans.org/how-we-can-help/contact-samaritan/' },
  stepchange: { name: 'StepChange', about: 'Free debt advice by phone, or online any time.', phone: '0800 138 1111', tel: '08001381111', hours: 'Free. Monday to Friday 8am to 8pm, Saturday 9am to 2pm', site: 'https://www.stepchange.org/contact-us.aspx' },
  nationalDebtline: { name: 'National Debtline', about: 'Free debt advice for England, Wales and Scotland.', phone: '0808 808 4000', tel: '08088084000', hours: 'Free. Monday to Friday 9am to 8pm, Saturday 9:30am to 1pm', site: 'https://nationaldebtline.org/get-help/call/' },
  gamcare: { name: 'National Gambling Helpline', about: 'Run by GamCare, for anyone affected by gambling, family included.', phone: '0808 8020 133', tel: '08088020133', hours: 'Free, day or night, every day', site: 'https://www.gamcare.org.uk/' },
} satisfies Record<string, Contact>;
