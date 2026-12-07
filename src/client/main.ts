/**
 * Invitation page logic: loads event details, submits RSVP responses, and
 * shows the result inline without leaving the page.
 */

interface EventInfo {
  title: string;
  date: string;
  time: string;
  location: string;
}

interface RsvpResponse {
  ok: boolean;
  status?: "accepted" | "denied";
  message: string;
}

const form = document.getElementById("rsvp-form") as HTMLFormElement;
const nameInput = document.getElementById("name") as HTMLInputElement;
const phoneInput = document.getElementById("phone") as HTMLInputElement;
const result = document.getElementById("result") as HTMLDivElement;
const buttons = Array.from(
  form.querySelectorAll<HTMLButtonElement>("button[type=submit]")
);

// Track which button was pressed so we know the chosen status on submit.
let pendingStatus: "accepted" | "denied" = "accepted";
for (const btn of buttons) {
  btn.addEventListener("click", () => {
    pendingStatus = btn.dataset.status === "denied" ? "denied" : "accepted";
  });
}

function showResult(message: string, kind: "ok" | "info" | "error"): void {
  result.textContent = message;
  result.className = `result result--${kind}`;
  result.hidden = false;
}

function setSubmitting(submitting: boolean): void {
  for (const btn of buttons) btn.disabled = submitting;
}

function validate(): boolean {
  let valid = true;
  for (const el of [nameInput, phoneInput]) {
    const empty = el.value.trim() === "";
    el.classList.toggle("invalid", empty);
    if (empty) valid = false;
  }
  return valid;
}

async function loadEvent(): Promise<void> {
  try {
    const res = await fetch("/api/event");
    if (!res.ok) return;
    const data = (await res.json()) as EventInfo;
    document.getElementById("event-title")!.textContent = data.title;
    document.getElementById("event-date")!.textContent = data.date;
    document.getElementById("event-time")!.textContent = data.time;
    document.getElementById("event-location")!.textContent = data.location;
    document.title = `${data.title} — Confirmação de Presença`;
  } catch {
    /* leave placeholders if the request fails */
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (!validate()) {
    showResult("Preencha o nome completo e o telefone.", "error");
    return; // stay on the form
  }

  setSubmitting(true);
  try {
    const res = await fetch("/api/rsvp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: nameInput.value,
        phone: phoneInput.value,
        status: pendingStatus,
      }),
    });
    const data = (await res.json()) as RsvpResponse;

    if (data.ok) {
      showResult(data.message, data.status === "accepted" ? "ok" : "info");
    } else {
      showResult(data.message, "error");
    }
  } catch {
    showResult(
      "Não foi possível enviar sua resposta. Tente novamente.",
      "error"
    );
  } finally {
    setSubmitting(false);
  }
});

void loadEvent();
