/** wa.me link with a prefilled message. Only our own template goes in the URL, never student data. */
export function waLink(e164: string, text: string): string {
  return `https://wa.me/${e164.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
}

export const greeting = (topic?: string) =>
  topic
    ? `السلام عليكم، أبغى أستفسر عن خدمة «${topic}». وصلتكم من موقع نُقطة.`
    : 'السلام عليكم، عندي مشروع وأبغى أستفسر. وصلتكم من موقع نُقطة.';
