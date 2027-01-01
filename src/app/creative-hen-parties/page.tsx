import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { pageSeo } from "@/lib/seo";
import HenPartyClient from "./HenPartyClient";
import "./hen-parties.css";

export const metadata = pageSeo(
  "/creative-hen-parties",
  "Hen Parties in Malta - Pottery, Prosecco & Friends",
  "Celebrate at Crafteris Studio in Birkirkara with pottery painting, prosecco and nibbles. Packages from €35 per person, plus shared tea and dinner sets for 10 guests.",
  "/hen-parties/prosecco.webp",
);

export default function HenPartiesPage() {
  return <><Header /><HenPartyClient /><Footer /></>;
}
