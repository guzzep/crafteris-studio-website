import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { pageSeo } from "@/lib/seo";
import KidsPartyClient from "./KidsPartyClient";
import "./kids-parties.css";

export const metadata = pageSeo(
  "/creative-birthday-parties",
  "Kids' Pottery Birthday Parties in Malta",
  "Celebrate a children's birthday at Crafteris Studio in Birkirkara. Three pottery-painting party packages from €22 per child, including guidance, glazing and firing.",
  "/kids-parties/painted-little.webp",
);

export default function KidsPartiesPage() {
  return <><Header /><KidsPartyClient /><Footer /></>;
}
