import "server-only";

type TransactionalEmail = {
  to: string[];
  subject: string;
  html: string;
  text: string;
};

/**
 * Transactional mail is sent through Resend. Supabase Auth continues to use
 * the same Resend account through the Custom SMTP settings configured in
 * Supabase; the application must receive the API key separately as a
 * server-only environment variable.
 */
export async function sendTransactionalEmail(input: TransactionalEmail) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("Transactional email skipped: RESEND_API_KEY is not configured.");
    return false;
  }

  const recipients = [...new Set(input.to.map((value) => value.trim().toLowerCase()).filter(Boolean))];
  if (!recipients.length) return false;

  const fromEmail = process.env.RESEND_FROM_EMAIL || "no-reply@vaishnavicollections.co.in";
  const fromName = process.env.RESEND_FROM_NAME || "Vaishnavi Collections";

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `${fromName} <${fromEmail}>`,
        to: recipients,
        subject: input.subject,
        html: input.html,
        text: input.text,
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      const details = await response.text();
      console.error("Resend transactional email failed:", response.status, details);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Resend transactional email request failed:", error);
    return false;
  }
}
