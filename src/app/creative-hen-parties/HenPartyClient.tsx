"use client";

import { useEffect, useRef } from "react";
import { bindPartyEnquiryForm } from "@/lib/party-enquiry";
import { approvedMarkup } from "./approved-markup";

const packages = {
  pottery: { name: "Prosecco & Pottery", duration: "2½ hours", total: 350 },
  tea: { name: "Tea set for the bride", duration: "3 hours", total: 500 },
  dinner: { name: "Dinner set for the couple", duration: "3 hours", total: 550 },
} as const;
type PackageKey = keyof typeof packages;

export default function HenPartyClient() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = root.current;
    if (!container) return;
    const select = container.querySelector<HTMLSelectElement>("#package")!;
    const guests = container.querySelector<HTMLInputElement>("#guests")!;
    const form = container.querySelector<HTMLFormElement>("#enquiry-form")!;
    const response = container.querySelector<HTMLParagraphElement>("#form-response")!;
    const getPackage = (): PackageKey => select.value in packages ? select.value as PackageKey : "pottery";

    function updateQuote() {
      const count = Number(guests.value) || 10;
      const key = getPackage();
      const item = packages[key];
      container!.querySelector("#chosen-package")!.textContent = `${item.name} · ${count} guests`;
      const total = container!.querySelector("#quote-total")!;
      const detail = container!.querySelector("#quote-details")!;
      if (!Number.isSafeInteger(count) || count < 10) {
        total.textContent = "Minimum 10 guests";
        detail.textContent = "Tell us your plans and we’ll confirm a suitable package";
      } else if (key === "pottery") {
        total.textContent = `€${(count * 35).toLocaleString("en-MT")} including VAT`;
        detail.textContent = "2½ hours · €25 pottery allowance per guest";
      } else if (count === 10) {
        total.textContent = `€${item.total} including VAT`;
        detail.textContent = `3 hours · One shared four-place ${key === "tea" ? "tea" : "dinner"} set`;
      } else {
        total.textContent = "Personalised quote";
        detail.textContent = `Standard package: €${item.total} for 10 guests · 3 hours`;
      }
      response.hidden = true;
    }

    const choices = Array.from(container.querySelectorAll<HTMLAnchorElement>(".choose-package"));
    function choose(event: Event) {
      const anchor = event.currentTarget as HTMLAnchorElement;
      const key = anchor.dataset.package;
      if (key && key in packages) select.value = key;
      updateQuote();
    }

    const unbindEnquiry = bindPartyEnquiryForm({ form, response, getEnquiry: (data) => {
      const key = getPackage();
      const item = packages[key];
      const count = Number(guests.value);
      if (!Number.isSafeInteger(count) || count < 10) return null;
      const date = String(data.get("date") || "");
      const displayDate = /^\d{4}-\d{2}-\d{2}$/.test(date)
        ? new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "Europe/Malta" }).format(new Date(date + "T12:00:00Z"))
        : date;
      const price = key === "pottery" ? `€${35 * count} including VAT, before pottery upgrades` : count === 10 ? `€${item.total} including VAT for 10 guests` : `Please quote for ${count} guests (standard package €${item.total} for 10)`;
      const body = [
        "Hello Crafteris Studio,", "", "I would like to enquire about a hen party.", "",
        `Package: ${item.name}`, `Preferred date: ${displayDate}`, `Guests: ${count}`,
        `Duration: ${item.duration}`, `Listed package price: ${price}`, "",
        `Name: ${String(data.get("name") || "").trim()}`,
        `Email: ${String(data.get("email") || "").trim()}`, "",
        `Other details: ${String(data.get("notes") || "").trim() || "None provided"}`, "",
        "Please confirm availability, pottery selection and the final booking details.",
      ].join("\n");
      return {
        names: String(data.get("name") || ""),
        email: String(data.get("email") || ""),
        reason: "Hen party",
        group_size: count,
        message: body,
      };
    }});

    select.addEventListener("change", updateQuote);
    guests.addEventListener("input", updateQuote);
    choices.forEach(anchor => anchor.addEventListener("click", choose));
    return () => {
      select.removeEventListener("change", updateQuote);
      guests.removeEventListener("input", updateQuote);
      choices.forEach(anchor => anchor.removeEventListener("click", choose));
      unbindEnquiry();
    };
  }, []);

  return <div ref={root} className="henPartyPage" dangerouslySetInnerHTML={{ __html: approvedMarkup }} />;
}
