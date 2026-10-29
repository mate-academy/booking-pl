import { createHmac } from "node:crypto";
import { verifyPayLinkSignature } from "./paylink";

const secret = "whsec_test";
const body = Buffer.from(JSON.stringify({ type: "refund.succeeded", refundId: "rf_1" }));
const sign = (raw: Buffer) => createHmac("sha256", secret).update(raw).digest("hex");

describe("verifyPayLinkSignature", () => {
  it("przyjmuje podpis z tego samego body", () => {
    expect(verifyPayLinkSignature(body, sign(body), secret)).toBe(true);
  });

  it("odrzuca podpis z innego body", () => {
    expect(verifyPayLinkSignature(body, sign(Buffer.from("{}")), secret)).toBe(false);
  });

  it("odrzuca żądanie bez podpisu", () => {
    expect(verifyPayLinkSignature(body, undefined, secret)).toBe(false);
  });
});
