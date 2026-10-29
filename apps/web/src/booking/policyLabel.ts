import type { CancellationPolicy } from "@shared/booking";

export function policyLabel(policy: CancellationPolicy): string {
  switch (policy) {
    case "flexible":
      return "Elastyczne";
    case "moderate":
      return "Umiarkowane";
    case "strict":
      return "Surowe";
  }
}
