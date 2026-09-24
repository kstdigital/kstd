import { KING_LOGO_PNG_BASE64 } from "./brand-logo.server";
// Invoice / receipt PDF builder. Server-only.
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export type InvoiceDocumentData = {
  kind: "invoice" | "receipt";
  invoice_number: string;
  issued_on: string | null;
  due_date: string | null;
  status: string;
  currency: string;
  amount: number;
  paid: number;
  notes: string | null;
  customer: {
    company_name: string;
    contact_name: string | null;
    email: string | null;
    phone: string | null;
    country: string | null;
  } | null;
  shipment: { reference: string; origin: string; destination: string; vessel_name: string | null } | null;
  items: { description: string; quantity: number; unit_price: number; amount: number }[];
  payments: { paid_on: string; amount: number; method: string; reference: string | null }[];
};

const COMPANY = {
  name: "KING SHIPPING TRADING & MARINE SERVICES",
  lines: ["Lagos, Nigeria", "accounts@kingshippingtradings.com", "kingshippingtradings.com"],
};

const NAVY = rgb(0.07, 0.13, 0.29);
const INK = rgb(0.12, 0.14, 0.19);
const MUTED = rgb(0.45, 0.48, 0.55);
const LINE = rgb(0.85, 0.87, 0.91);

function money(value: number, currency: string) {
  return `${currency} ${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function clean(value: string) {
  // StandardFonts are WinAnsi-only — drop anything outside it.
  return value.replace(/[^\x20-\x7E\u00A0-\u00FF]/g, " ");
}

export async function buildInvoicePdf(data: InvoiceDocumentData): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595.28, 841.89]); // A4
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const body = await pdf.embedFont(StandardFonts.Helvetica);
  const { width, height } = page.getSize();
  const left = 48;
  const right = width - 48;

  const text = (
    value: string,
    x: number,
    y: number,
    opts: { size?: number; font?: typeof body; color?: typeof INK; align?: "left" | "right" } = {},
  ) => {
    const size = opts.size ?? 10;
    const font = opts.font ?? body;
    const safe = clean(value);
    const x2 = opts.align === "right" ? x - font.widthOfTextAtSize(safe, size) : x;
    page.drawText(safe, { x: x2, y, size, font, color: opts.color ?? INK });
  };

  // header band
  page.drawRectangle({ x: 0, y: height - 96, width, height: 96, color: NAVY });
  const logo = await pdf.embedPng(Uint8Array.from(atob(KING_LOGO_PNG_BASE64), (c) => c.charCodeAt(0)));
  page.drawCircle({ x: left + 30, y: height - 48, size: 32, color: rgb(1, 1, 1) });
  page.drawImage(logo, { x: left + 4, y: height - 74, width: 52, height: 52 });
  const tx = left + 76;
  text(COMPANY.name, tx, height - 46, { size: 14, font: bold, color: rgb(1, 1, 1) });
  COMPANY.lines.forEach((line, i) => {
    text(line, tx, height - 64 - i * 12, { size: 8.5, color: rgb(0.82, 0.86, 0.94) });
  });
  text(data.kind === "receipt" ? "RECEIPT" : "INVOICE", right, height - 46, {
    size: 20,
    font: bold,
    color: rgb(0.99, 0.79, 0.22),
    align: "right",
  });
  text(`No. ${data.invoice_number}`, right, height - 66, {
    size: 10,
    color: rgb(0.9, 0.93, 0.98),
    align: "right",
  });

  let y = height - 132;

  // billed to / meta
  text("BILLED TO", left, y, { size: 8, font: bold, color: MUTED });
  text("DETAILS", right - 170, y, { size: 8, font: bold, color: MUTED });
  y -= 15;

  const customerLines = [
    data.customer?.company_name ?? "—",
    data.customer?.contact_name ?? "",
    data.customer?.email ?? "",
    data.customer?.phone ?? "",
    data.customer?.country ?? "",
  ].filter(Boolean);

  const metaLines: [string, string][] = [
    ["Issued", data.issued_on ?? "—"],
    ["Due", data.due_date ?? "—"],
    ["Status", data.status.replace(/_/g, " ")],
  ];
  if (data.shipment) {
    metaLines.push(["Shipment", data.shipment.reference]);
    metaLines.push(["Route", `${data.shipment.origin} - ${data.shipment.destination}`]);
    if (data.shipment.vessel_name) metaLines.push(["Vessel", data.shipment.vessel_name]);
  }

  const blockRows = Math.max(customerLines.length, metaLines.length);
  for (let i = 0; i < blockRows; i += 1) {
    const rowY = y - i * 13;
    const line = customerLines[i];
    if (line) {
      text(line, left, rowY, { size: 10, font: i === 0 ? bold : body, color: i === 0 ? INK : MUTED });
    }
    const meta = metaLines[i];
    if (meta) {
      text(meta[0], right - 170, rowY, { size: 9, color: MUTED });
      text(meta[1], right, rowY, { size: 9, font: bold, align: "right" });
    }
  }

  y -= blockRows * 13 + 22;

  // line items
  page.drawRectangle({ x: left, y: y - 4, width: right - left, height: 20, color: rgb(0.95, 0.96, 0.98) });
  text("DESCRIPTION", left + 8, y + 2, { size: 8, font: bold, color: MUTED });
  text("QTY", left + 268, y + 2, { size: 8, font: bold, color: MUTED });
  text("UNIT PRICE", left + 378, y + 2, { size: 8, font: bold, color: MUTED, align: "right" });
  text("AMOUNT", right - 8, y + 2, { size: 8, font: bold, color: MUTED, align: "right" });
  y -= 22;

  const rows = data.items.length
    ? data.items
    : [{ description: "Shipping and logistics services", quantity: 1, unit_price: data.amount, amount: data.amount }];

  for (const item of rows) {
    const label = clean(item.description);
    const wrapped: string[] = [];
    let current = "";
    for (const word of label.split(/\s+/)) {
      const candidate = current ? `${current} ${word}` : word;
      if (body.widthOfTextAtSize(candidate, 10) > 240) {
        if (current) wrapped.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current) wrapped.push(current);

    wrapped.forEach((line, i) => text(line, left + 8, y - i * 12, { size: 10 }));
    text(item.quantity.toLocaleString("en-US"), left + 268, y, { size: 9.5 });
    text(money(item.unit_price, data.currency), left + 378, y, { size: 9.5, align: "right" });
    text(money(item.amount, data.currency), right - 8, y, { size: 10, font: bold, align: "right" });

    y -= Math.max(wrapped.length, 1) * 12 + 8;
    page.drawLine({ start: { x: left, y: y + 4 }, end: { x: right, y: y + 4 }, thickness: 0.5, color: LINE });
    y -= 10;

    if (y < 220) break;
  }

  // totals
  const outstanding = Math.max(data.amount - data.paid, 0);
  const totals: [string, string, boolean][] = [
    ["Total", money(data.amount, data.currency), false],
    ["Paid", money(data.paid, data.currency), false],
    [data.kind === "receipt" ? "Balance" : "Amount due", money(outstanding, data.currency), true],
  ];
  y -= 6;
  for (const [label, value, strong] of totals) {
    if (strong) {
      y -= 10;
      page.drawRectangle({ x: right - 240, y: y - 7, width: 240, height: 24, color: NAVY });
      text(label, right - 230, y, { size: 10, font: bold, color: rgb(1, 1, 1) });
      text(value, right - 10, y, { size: 11, font: bold, color: rgb(0.99, 0.79, 0.22), align: "right" });
      y -= 34;
    } else {
      text(label, right - 230, y, { size: 10, color: MUTED });
      text(value, right - 10, y, { size: 10, font: bold, align: "right" });
      y -= 17;
    }
  }

  // payments received
  if (data.payments.length) {
    y -= 10;
    text("PAYMENTS RECEIVED", left, y, { size: 8, font: bold, color: MUTED });
    y -= 15;
    for (const payment of data.payments.slice(0, 8)) {
      text(payment.paid_on, left, y, { size: 9.5 });
      text(payment.method.replace(/_/g, " "), left + 90, y, { size: 9.5, color: MUTED });
      text(payment.reference ?? "—", left + 210, y, { size: 9.5, color: MUTED });
      text(money(payment.amount, data.currency), right - 8, y, { size: 9.5, font: bold, align: "right" });
      y -= 14;
    }
  }

  if (data.notes) {
    y -= 12;
    text("NOTES", left, y, { size: 8, font: bold, color: MUTED });
    y -= 14;
    for (const line of clean(data.notes).split("\n").slice(0, 6)) {
      text(line.slice(0, 110), left, y, { size: 9.5, color: MUTED });
      y -= 12;
    }
  }

  // footer
  text(
    data.kind === "receipt"
      ? "Thank you for your payment."
      : "Please quote the invoice number on your transfer. Payment is due by the date above.",
    left,
    58,
    { size: 9, color: MUTED },
  );
  page.drawLine({ start: { x: left, y: 46 }, end: { x: right, y: 46 }, thickness: 0.5, color: LINE });
  text("King Shipping Trading & Marine Services - Lagos, Nigeria", left, 32, { size: 8, color: MUTED });
  text(data.invoice_number, right, 32, { size: 8, color: MUTED, align: "right" });

  return await pdf.save();
}

export function invoiceEmailHtml(data: InvoiceDocumentData) {
  const outstanding = Math.max(data.amount - data.paid, 0);
  const isReceipt = data.kind === "receipt";
  const rows = [
    ["Document", `${isReceipt ? "Receipt" : "Invoice"} ${data.invoice_number}`],
    ["Total", money(data.amount, data.currency)],
    ["Paid", money(data.paid, data.currency)],
    [isReceipt ? "Balance" : "Amount due", money(outstanding, data.currency)],
    ["Due date", data.due_date ?? "—"],
  ];

  return `<!doctype html><html><body style="margin:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#1f2430">
<div style="max-width:600px;margin:0 auto;padding:24px">
<div style="background:#12224a;color:#ffffff;padding:18px 20px;font-weight:bold;letter-spacing:1px;text-transform:uppercase">King Shipping Trading &amp; Marine Services</div>
<div style="border:1px solid #e3e7ef;border-top:none;padding:22px 20px;font-size:15px">
<p style="margin:0 0 14px;line-height:1.6">Dear ${data.customer?.contact_name ?? data.customer?.company_name ?? "Customer"},</p>
<p style="margin:0 0 14px;line-height:1.6">${
    isReceipt
      ? "Please find attached the receipt for your payment. We appreciate your business."
      : "Please find attached your invoice for services rendered."
  }</p>
<table style="border-collapse:collapse;font-size:14px;margin:0 0 14px">${rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:4px 16px 4px 0;color:#7a8395">${label}</td><td style="padding:4px 0;font-weight:bold">${value}</td></tr>`,
    )
    .join("")}</table>
<p style="margin:0;line-height:1.6">For any questions about this ${isReceipt ? "receipt" : "invoice"}, reply to this email and our accounts desk will assist.</p>
</div>
<p style="color:#7a8395;font-size:12px;margin-top:16px">King Shipping Trading &amp; Marine Services · Lagos, Nigeria</p>
</div></body></html>`;
}
