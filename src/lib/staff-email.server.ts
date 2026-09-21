// Branded emails for staff invitations and one-time sign-in codes. Server-only.
import { escapeHtml } from "./zeptomail.server";

function shell(title: string, inner: string) {
  return `<!doctype html><html><body style="margin:0;background:#f4f6fa;font-family:Arial,Helvetica,sans-serif;color:#1f2430">
<div style="max-width:600px;margin:0 auto;padding:24px">
  <div style="background:#12224a;color:#ffffff;padding:18px 20px;font-weight:bold;letter-spacing:1px;text-transform:uppercase">${escapeHtml(title)}</div>
  <div style="background:#ffffff;border:1px solid #e3e7ef;border-top:none;padding:22px 20px;font-size:15px;line-height:1.6">${inner}</div>
  <p style="color:#7a8395;font-size:12px;margin-top:16px">King Shipping Trading &amp; Marine Services · 27 Calucrick Road, Apapa 102272, Lagos, Nigeria</p>
</div></body></html>`;
}

export function staffInviteHtml(input: {
  fullName: string;
  email: string;
  roleLabel: string;
  tempPassword: string;
  signInUrl: string;
}) {
  return shell(
    "Staff workspace invitation",
    `<p style="margin:0 0 14px">Hello ${escapeHtml(input.fullName)},</p>
<p style="margin:0 0 14px">You have been invited to the King Shipping Trading staff workspace as <strong>${escapeHtml(input.roleLabel)}</strong>.</p>
<table style="border-collapse:collapse;margin:0 0 16px;font-size:15px">
  <tr><td style="padding:6px 14px 6px 0;color:#7a8395">Sign-in email</td><td style="padding:6px 0"><strong>${escapeHtml(input.email)}</strong></td></tr>
  <tr><td style="padding:6px 14px 6px 0;color:#7a8395">Temporary password</td><td style="padding:6px 0"><strong style="letter-spacing:1px">${escapeHtml(input.tempPassword)}</strong></td></tr>
</table>
<p style="margin:0 0 14px"><a href="${escapeHtml(input.signInUrl)}" style="background:#12224a;color:#ffffff;padding:12px 20px;text-decoration:none;font-weight:bold;display:inline-block">Sign in to the workspace</a></p>
<p style="margin:0 0 14px">Every sign-in is protected: after your password we email you a 6-digit code that must be entered to continue.</p>
<p style="margin:0;color:#7a8395;font-size:13px">If you were not expecting this invitation, please ignore this email.</p>`,
  );
}

export function loginCodeHtml(input: { fullName: string; code: string; minutes: number }) {
  return shell(
    "Your sign-in code",
    `<p style="margin:0 0 14px">Hello ${escapeHtml(input.fullName)},</p>
<p style="margin:0 0 14px">Use this code to finish signing in to the King Shipping Trading workspace:</p>
<p style="margin:0 0 16px;font-size:34px;font-weight:bold;letter-spacing:10px;color:#12224a">${escapeHtml(input.code)}</p>
<p style="margin:0 0 14px">The code expires in ${input.minutes} minutes and can be used once.</p>
<p style="margin:0;color:#7a8395;font-size:13px">If you did not try to sign in, change your password immediately and tell the Super Admin.</p>`,
  );
}
