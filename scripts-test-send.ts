// Temporary: live test of the Marketing broadcast pipeline.
import { sendZeptoMail } from "./src/lib/zeptomail.server";
import { broadcastHtml } from "./src/lib/marketing-email.server";

const to = process.argv[2] ?? "";
const result = await sendZeptoMail({
  to,
  toName: "King Shipping Trading",
  subject: "Test broadcast from King Shipping Trading",
  html: broadcastHtml(
    "This is a test message sent from the Marketing broadcast panel in the King Shipping Trading workspace.\n\nIf you are reading this, marketing emails from marketing@kingshippingtradings.com are arriving correctly.",
    "King Shipping Trading",
  ),
  sender: "marketing",
});
console.log(JSON.stringify(result));
