import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { contactSubmissionSchema } from '@/content/schema';

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = process.env.NODE_ENV === 'production' ? 5 : 25;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || 'unknown';
  }
  return request.headers.get('x-real-ip') || 'unknown';
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

async function sendResendWithRetry(
  apiKey: string,
  idempotencyKey: string,
  payload: Record<string, unknown>,
): Promise<Response> {
  const maxAttempts = 3;
  let lastResponse: Response | null = null;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(8000),
      });

      // Retry only on 429 or 5xx per Resend production guidelines
      if (res.ok || (res.status >= 400 && res.status < 500 && res.status !== 429)) {
        return res;
      }

      lastResponse = res;
      const retryAfterSec = Number(res.headers.get('retry-after') ?? '0');
      const backoffMs =
        retryAfterSec > 0 ? Math.min(retryAfterSec * 1000, 3000) : 350 * (attempt + 1);
      if (attempt < maxAttempts - 1) {
        await new Promise((resolve) => setTimeout(resolve, backoffMs));
      }
    } catch (err) {
      if (attempt === maxAttempts - 1) throw err;
      await new Promise((resolve) => setTimeout(resolve, 350 * (attempt + 1)));
    }
  }

  return lastResponse ?? new Response(null, { status: 502 });
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = contactSubmissionSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          ok: false,
          error: firstIssue?.message ?? 'Please check your form fields and try again.',
        },
        { status: 400 },
      );
    }

    const { name, email, subject, message, website } = parsed.data;

    // Silent drop if honeypot field was filled by a bot
    if (website && website.length > 0) {
      return NextResponse.json({ ok: true, message: 'Message sent successfully.' });
    }

    // Only enforce rate limit on valid delivery attempts (never penalize typos/validation errors!)
    const ip = getClientIp(request);
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { ok: false, error: 'Too many messages sent recently. Please try again in a few minutes.' },
        { status: 429 },
      );
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'Email delivery is not configured yet. Add RESEND_API_KEY in .env.local (or Vercel Environment Variables) to activate sending.',
        },
        { status: 503 },
      );
    }

    const fromEmail =
      process.env.CONTACT_FROM_EMAIL || 'Federico Portfolio <contact@federicojw.my.id>';
    const toEmail = process.env.CONTACT_TO_EMAIL || 'federicojwwork@gmail.com';

    const normalizedName = name.toUpperCase();
    const normalizedEmail = email.toLowerCase();

    // Deterministic per-minute idempotency key prevents accidental duplicate deliveries on retries
    const minuteBucket = Math.floor(Date.now() / 60000);
    const idempotencyKey = `contact-${createHash('sha256')
      .update(`${normalizedEmail}:${subject}:${message}:${minuteBucket}`)
      .digest('hex')
      .slice(0, 24)}`;

    const safeName = escapeHtml(normalizedName);
    const safeEmail = escapeHtml(normalizedEmail);
    const safeSubject = escapeHtml(subject);
    const safeMessage = escapeHtml(message).replaceAll('\n', '<br />');

    const resendRes = await sendResendWithRetry(apiKey, idempotencyKey, {
      from: fromEmail,
      to: [toEmail],
      reply_to: normalizedEmail,
      subject: `[federicojw.my.id] ${subject}`,
      text: `Sender Name: ${normalizedName}\nEmail: ${normalizedEmail}\nSubject: ${subject}\n\nMessage:\n${message}\n\nSent via https://www.federicojw.my.id`,
      html: `
        <div style="margin:0;padding:32px 16px;background-color:#000000;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:580px;margin:0 auto;background-color:#0b0b0b;border:1px solid #262626;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="padding:24px 28px;border-bottom:1px solid #1f1f1f;">
                <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
                  <tr>
                    <td style="font-size:15px;font-weight:700;letter-spacing:-0.02em;color:#ffffff;">
                      <span style="display:inline-block;padding:3px 8px;margin-right:10px;border-radius:6px;background-color:#ffffff;color:#0b0b0b;font-size:12px;font-weight:800;letter-spacing:0.06em;">FJ</span>
                      <a href="https://www.federicojw.my.id" style="color:#ffffff !important;text-decoration:none !important;">federicojw.my.id</a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 28px 18px;">
                <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#141414;border:1px solid #262626;border-radius:12px;">
                  <tr>
                    <td style="padding:13px 16px;border-bottom:1px solid #222222;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;color:#a1a1aa;width:112px;">Sender Name</td>
                    <td style="padding:13px 16px;border-bottom:1px solid #222222;font-size:14px;font-weight:600;color:#ffffff;">${safeName}</td>
                  </tr>
                  <tr>
                    <td style="padding:13px 16px;border-bottom:1px solid #222222;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;color:#a1a1aa;width:112px;">Email</td>
                    <td style="padding:13px 16px;border-bottom:1px solid #222222;font-size:14px;color:#ffffff;">
                      <a href="mailto:${safeEmail}" style="color:#ffffff !important;text-decoration:none !important;font-weight:500;">${safeEmail}</a>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:13px 16px;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;color:#a1a1aa;width:112px;">Subject</td>
                    <td style="padding:13px 16px;font-size:14px;font-weight:600;color:#ffffff;">${safeSubject}</td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:0 28px 26px;">
                <div style="padding:18px 20px;background-color:#141414;border:1px solid #262626;border-radius:12px;">
                  <div style="margin:0 0 10px;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.08em;color:#a1a1aa;">Message</div>
                  <div style="font-size:15px;line-height:1.7;color:#ffffff;">
                    ${safeMessage}
                  </div>
                </div>
                <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:22px;">
                  <tr>
                    <td style="border-radius:999px;background-color:#ffffff;">
                      <a href="mailto:${safeEmail}?subject=${encodeURIComponent(`Re: ${subject}`)}" style="display:inline-block;padding:11px 22px;font-size:13px;font-weight:700;color:#0b0b0b !important;text-decoration:none !important;">
                        Reply to ${safeName} &rarr;
                      </a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 28px;border-top:1px solid #1f1f1f;font-size:11px;color:#8e8e93;">
                Delivered via <a href="https://www.federicojw.my.id" style="color:#d4d4d8 !important;text-decoration:none !important;font-weight:600;">federicojw.my.id</a> contact form &middot; Reply directly to respond to ${safeName}.
              </td>
            </tr>
          </table>
        </div>
      `,
    });

    if (!resendRes.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Could not deliver the message right now. Please try again shortly.',
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      ok: true,
      message: 'Message delivered! I will get back to you soon.',
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Unexpected error while sending your message. Please try again.' },
      { status: 500 },
    );
  }
}
