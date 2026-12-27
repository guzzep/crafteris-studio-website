export const studioContact = {
  name: "Crafteris Studio – Home to GlassXpressions",
  address: "314, Fleur de Lys Road, Birkirkara, BKR 9067, Malta",
  email: "info@crafteris.com",
  phone: "+356 7798 1366",
  phoneHref: "tel:+35677981366",
} as const;
export const studioMapUrl = "https://www.google.com/maps/search/?api=1&query=35.893429%2C14.470350";

export const studioOpeningDate = "Saturday, 6 February 2027";

export function studioEmailLink(subject: string, body?: string): string {
  const message = body ? "&body=" + encodeURIComponent(body) : "";
  return `mailto:${studioContact.email}?subject=${encodeURIComponent(subject)}${message}`;
}
