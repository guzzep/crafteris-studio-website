import type { Metadata } from "next";
import HomeClient from "./HomeClient";
import { metadata as siteMetadata } from "./layout";
const homeTitle = "Crafteris Studio Malta | Pottery, Glass & Mosaic";

export const metadata: Metadata = {
  title: { absolute: homeTitle },
  alternates: { canonical: "/" },
  openGraph: { ...siteMetadata.openGraph, title: homeTitle },
  twitter: { ...siteMetadata.twitter, title: homeTitle },
};

const website = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Crafteris Studio",
  url: "https://crafteris.studio/",
};
const business = {
  "@context": "https://schema.org", "@type": "LocalBusiness",
  "@id": "https://crafteris.studio/#studio", name: "Crafteris Studio – Home to GlassXpressions",
  url: "https://crafteris.studio", telephone: "+356 7798 1366", email: "info@crafteris.com",
  address: { "@type": "PostalAddress", streetAddress: "314, Fleur de Lys Road", addressLocality: "Birkirkara", postalCode: "BKR 9067", addressCountry: "MT" },
  areaServed: { "@type": "Country", name: "Malta" },
  description: "Creative studio in Birkirkara for pottery painting, pottery classes, glass and mosaic workshops, studio memberships, ceramic firing and creative team building."
};
export default function HomePage() { return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify([website, business]).replace(/</g, "\\u003c")}} /><HomeClient /></>; }
