import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ pincode: string }> },
) {
  try {
    const { pincode } = await params;
    if (!/^\d{6}$/.test(pincode)) {
      return NextResponse.json({ success: false, error: "Enter a valid six-digit PIN code." }, { status: 400 });
    }

    const response = await fetch("https://api.postalpincode.in/pincode/" + pincode, {
      next: { revalidate: 86400 },
    });
    if (!response.ok) {
      return NextResponse.json({ success: false, error: "Postal lookup is temporarily unavailable." }, { status: 502 });
    }

    const result = await response.json();
    const record = Array.isArray(result) ? result[0] : null;
    const office = record?.Status === "Success" && Array.isArray(record?.PostOffice)
      ? record.PostOffice[0]
      : null;

    if (!office) {
      return NextResponse.json({ success: false, error: "No postal location was found for this PIN code." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      city: office.District || office.Block || "",
      state: office.State || "",
      district: office.District || "",
      postOffice: office.Name || "",
    });
  } catch (error) {
    console.error("PIN code lookup failed:", error);
    return NextResponse.json({ success: false, error: "Unable to look up this PIN code right now." }, { status: 502 });
  }
}
