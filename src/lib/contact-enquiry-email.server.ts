import { reminderHtml, sendZeptoMail } from "./zeptomail.server";
import type { z } from "zod";
import type { oilGasEnquirySchema } from "./oilgas-enquiry";

export const CONTACT_ENQUIRY_INBOX = "ops@kingshippingtradings.com";

export async function notifyContactEnquiry(
  data: z.infer<typeof oilGasEnquirySchema>,
  requestNumber: string,
) {
  return sendZeptoMail({
    to: CONTACT_ENQUIRY_INBOX,
    sender: "ops",
    subject: `Contact us enquiry — ${requestNumber}`,
    html: reminderHtml([
      `New Contact us enquiry — ${requestNumber}`,
      `Name: ${data.name}\nEmail: ${data.email}\nCompany: ${data.company || "Not provided"}\nPhone: ${data.phone || "Not provided"}`,
      data.message,
      "Open Requests & quotes in your staff workspace to follow up, or email the client at the address above.",
    ].join("\n\n")),
  });
}