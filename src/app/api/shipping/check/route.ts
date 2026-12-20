import { NextRequest, NextResponse } from "next/server";
import { FREE_SHIPPING_THRESHOLD_PAISE, STANDARD_SHIPPING_FEE_PAISE } from "@/lib/constants";

export async function GET(req: NextRequest) {
  const pin = (req.nextUrl.searchParams.get("pin") ?? "").replace(/\D/g, "");
  if (pin.length !== 6) {
    return NextResponse.json(
      { serviceable: false, error: "Please enter a valid 6-digit Indian PIN code." },
      { status: 400 }
    );
  }

  const prefix2 = pin.slice(0, 2);
  const prefix3 = pin.slice(0, 3);

  let zone = "Pan-India Surface/Air";
  let etaDays = "4–7 business days";
  let note = "Cushioned glass-safe packaging included on every dispatch.";

  if (prefix3 === "313" || prefix3 === "312") {
    zone = "Mewar Priority (Nathdwara / Udaipur / Rajsamand)";
    etaDays = "1–2 business days";
    note = "Eligible for direct local dispatch after batch confirmation.";
  } else if (["30", "31", "32", "33", "34"].includes(prefix2)) {
    zone = "Rajasthan Regional";
    etaDays = "2–4 business days";
    note = "Dispatched from Nathdwara in reinforced glass-safe cartons.";
  } else if (["11", "12", "20", "40", "41", "38", "39", "56", "50", "60", "70"].includes(prefix2)) {
    zone = "Metro Corridor";
    etaDays = "3–5 business days";
    note = "Insured courier recommended for fragile glass bottles.";
  } else if (["18", "19", "79", "74"].includes(prefix2)) {
    zone = "Extended Zone";
    etaDays = "6–9 business days";
    note = "Dispatch window confirmed before shipment due to extended transit.";
  }

  return NextResponse.json({
    serviceable: true,
    pin,
    zone,
    etaDays,
    codAvailable: false,
    prepaidOnlyNote: "Pilot orders are prepaid only via verified gateway webhook.",
    freeShippingThresholdPaise: FREE_SHIPPING_THRESHOLD_PAISE,
    standardShippingFeePaise: STANDARD_SHIPPING_FEE_PAISE,
    note,
  });
}
