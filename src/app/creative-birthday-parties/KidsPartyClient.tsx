"use client";

import { useEffect, useRef } from "react";
import { studioEmailLink } from "@/lib/studio-contact";
import { approvedMarkup } from "./approved-markup";

const packages = {
  little: { name: "Little Painters", price: 22 },
  use: { name: "Paint & Use", price: 25 },
  keepsakes: { name: "Big Keepsakes", price: 28 },
} as const;
type PackageKey = keyof typeof packages;

export default function KidsPartyClient() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = root.current;
    if (!container) return;
    const select = container.querySelector<HTMLSelectElement>("#package")!;
    const guests = container.querySelector<HTMLInputElement>("#guests")!;
    const form = container.querySelector<HTMLFormElement>("#party-form")!;
    const response = container.querySelector<HTMLDivElement>("#form-status")!;
    const getPackage = (): PackageKey => select.value in packages ? select.value as PackageKey : "little";

    function updateEstimate() {
      const item = packages[getPackage()];
      const count = Number(guests.value);
      const valid = Number.isSafeInteger(count) && count >= 1 && count <= 100;
      container!.querySelector("#estimate-label")!.textContent = valid
        ? `${item.name} · ${count} ${count === 1 ? "child" : "children"}`
        : item.name;
      const total = container!.querySelector("#estimate-price")!;
      const detail = container!.querySelector("#estimate-note")!;
      if (!valid) {
        total.textContent = "Enter the number of children";
        detail.textContent = "Minimum charge for 10 children · 2-hour party";
      } else if (count > 12) {
        total.textContent = "Personalised quote";
        detail.textContent = "Larger groups: space, staffing and price confirmed on enquiry.";
      } else {
        total.textContent = `€${Math.max(10, count) * item.price} including VAT`;
        detail.textContent = count < 10
          ? "Minimum charge for 10 children · 2-hour party"
          : "One piece per child · 2-hour party";
      }
      response.hidden = true;
    }

    const choices = Array.from(container.querySelectorAll<HTMLAnchorElement>("[data-package]"));
    function choose(event: Event) {
      const key = (event.currentTarget as HTMLAnchorElement).dataset.package;
      if (key && key in packages) select.value = key;
      updateEstimate();
    }

    function submit(event: Event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const count = Number(guests.value);
      if (!Number.isSafeInteger(count) || count < 1 || count > 100) return;
      const data = new FormData(form);
      const item = packages[getPackage()];
      const date = String(data.get("date") || "");
      const displayDate = /^\d{4}-\d{2}-\d{2}$/.test(date)
        ? new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "Europe/Malta" }).format(new Date(date + "T12:00:00Z"))
        : date;
      const price = count > 12
        ? `Please quote for ${count} children (standard package €${item.price} per child, minimum charge for 10)`
        : `€${Math.max(10, count) * item.price} including VAT${count < 10 ? " (minimum charge for 10 children)" : ""}`;
      const body = [
        "Hello Crafteris Studio,", "", "I would like to enquire about a children's birthday party.", "",
        `Package: ${item.name}`, `Preferred date: ${displayDate}`, `Number of children: ${count}`,
        `Children's ages: ${String(data.get("ages") || "").trim()}`,
        "Duration: 2 hours including painting and a short cake break",
        `Listed package price: ${price}`, "",
        `Name: ${String(data.get("name") || "").trim()}`,
        `Email: ${String(data.get("email") || "").trim()}`, "",
        `Other details: ${String(data.get("notes") || "").trim() || "None provided"}`, "",
        "Please confirm availability, pottery choices, supervision, collection and the final booking details.",
      ].join("\n");
      const emailLink = studioEmailLink(`Kids' birthday party enquiry - ${item.name}`, body);
      response.replaceChildren();
      response.append("Your enquiry is ready in your email app. Send it there to contact the studio. If it did not open, ");
      const fallback = document.createElement("a");
      fallback.href = emailLink;
      fallback.textContent = "open the prepared email";
      response.append(fallback, ". No date is reserved until the studio confirms it.");
      response.hidden = false;
      window.location.assign(emailLink);
    }

    select.addEventListener("change", updateEstimate);
    guests.addEventListener("input", updateEstimate);
    choices.forEach(anchor => anchor.addEventListener("click", choose));
    form.addEventListener("submit", submit);
    return () => {
      select.removeEventListener("change", updateEstimate);
      guests.removeEventListener("input", updateEstimate);
      choices.forEach(anchor => anchor.removeEventListener("click", choose));
      form.removeEventListener("submit", submit);
    };
  }, []);

  return <div ref={root} className="kidsPartyPage" dangerouslySetInnerHTML={{ __html: approvedMarkup }} />;
}
