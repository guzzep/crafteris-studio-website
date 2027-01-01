export type PartyEnquiry = {
  names: string;
  email: string;
  reason: string;
  group_size: number;
  message: string;
};

type SubmissionResult = { ok: true } | { ok: false; error: string };

const lastSubmissionKey = "crafteris_contact_last_submission";
const cooldownMs = 30_000;
const minimumFillMs = 3_000;

export async function submitPartyEnquiry(
  enquiry: PartyEnquiry & { website: string },
  send: typeof fetch = fetch,
): Promise<SubmissionResult> {
  try {
    const response = await send("/.netlify/functions/studio-enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...enquiry, phone: "" }),
      signal: AbortSignal.timeout(20_000),
    });
    const result = await response.json().catch(() => null);
    if (response.ok && result?.ok === true) return { ok: true };
    if (response.status === 429) {
      return { ok: false, error: "Please wait a few minutes before sending another enquiry." };
    }
    if (!response.ok && typeof result?.error === "string") {
      return { ok: false, error: result.error };
    }
    return { ok: false, error: "We couldn't confirm your enquiry was received. Please contact the studio before sending again." };
  } catch {
    return { ok: false, error: "We couldn't confirm your enquiry was received. Please contact the studio before sending again." };
  }
}

export function bindPartyEnquiryForm({
  form,
  response,
  getEnquiry,
}: {
  form: HTMLFormElement;
  response: HTMLElement;
  getEnquiry: (data: FormData) => PartyEnquiry | null;
}) {
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const startedAt = Date.now();
  let sending = false;
  let disposed = false;
  let lastSentAt = 0;

  function show(message: string, error = false) {
    response.textContent = message;
    response.hidden = false;
    response.setAttribute("role", error ? "alert" : "status");
    response.dataset.state = error ? "error" : "success";
  }

  async function submit(event: Event) {
    event.preventDefault();
    if (sending || !form.reportValidity()) return;
    if (Date.now() - startedAt < minimumFillMs) {
      show("Please wait a moment before sending your enquiry.", true);
      return;
    }
    try {
      lastSentAt = Math.max(lastSentAt, Number(window.localStorage.getItem(lastSubmissionKey)) || 0);
    } catch { /* Continue when browser storage is unavailable. */ }
    if (lastSentAt && Date.now() - lastSentAt < cooldownMs) {
      show("Please wait a few seconds before sending another enquiry.", true);
      return;
    }
    const data = new FormData(form);
    const enquiry = getEnquiry(data);
    if (!enquiry) {
      show("Please check your party details and try again.", true);
      return;
    }
    enquiry.names = enquiry.names.trim();
    enquiry.email = enquiry.email.trim().toLowerCase();
    if (!enquiry.names || enquiry.names.length > 120 || enquiry.email.length > 254 || enquiry.message.length > 3000) {
      show("Please check your contact details and keep your notes under 2,000 characters.", true);
      return;
    }

    sending = true;
    button.disabled = true;
    button.textContent = "Sending…";
    form.setAttribute("aria-busy", "true");
    response.hidden = true;
    const result = await submitPartyEnquiry({ ...enquiry, website: String(data.get("website") || "") });
    if (disposed) return;
    sending = false;
    button.disabled = false;
    button.textContent = "Send enquiry";
    form.removeAttribute("aria-busy");
    if (!result.ok) {
      show(result.error, true);
      return;
    }
    lastSentAt = Date.now();
    try { window.localStorage.setItem(lastSubmissionKey, String(lastSentAt)); } catch { /* Optional browser storage. */ }
    show("Thank you — your enquiry has been received. We’ll confirm availability and the booking details with you. No date is reserved yet.");
  }

  form.addEventListener("submit", submit);
  return () => {
    disposed = true;
    form.removeEventListener("submit", submit);
  };
}
