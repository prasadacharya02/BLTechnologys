// next-app/app/api/partners/route.js
import { NextResponse } from "next/server";
import { getDb } from "../../../lib/mongodb";
import { getPartners, addPartner } from "../../../lib/mockStore";

// GET - Retrieve all registered partners
export async function GET() {
  try {
    let partners = [];

    try {
      const dbPromise = getDb();
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Database timeout")), 1200)
      );
      const db = await Promise.race([dbPromise, timeoutPromise]);

      if (db) {
        partners = await db.collection("partners").find({}).sort({ createdAt: -1 }).toArray();
      } else {
        partners = getPartners();
      }
    } catch {
      partners = getPartners();
    }

    return NextResponse.json({ success: true, partners }, { status: 200 });
  } catch (err) {
    console.error("Fetch partners error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to retrieve partners." },
      { status: 500 }
    );
  }
}

// POST - Register a new Channel / Enterprise Partner
export async function POST(req) {
  try {
    let body;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const {
      companyName = "",
      businessName = "",
      contactPerson = "",
      email = "",
      phone = "",
      businessType = "Channel Partner / Reseller",
      partnerType = "",
      tier = "Silver Tier",
      gstNumber = "",
      city = "Bangalore",
      state = "Karnataka",
      annualVolume = "₹10L - ₹50L",
      notes = "",
      message = ""
    } = body;

    const resolvedCompanyName = (companyName || businessName).trim();
    const resolvedContact = contactPerson.trim();
    const resolvedEmail = email.trim().toLowerCase();
    const resolvedPhone = phone.trim();

    if (!resolvedCompanyName || !resolvedContact || !resolvedEmail || !resolvedPhone) {
      return NextResponse.json(
        {
          success: false,
          error: "Company Name, Contact Person, Email, and Phone Number are required."
        },
        { status: 400 }
      );
    }

    const partnerId = `PTR-${Date.now().toString().slice(-6)}`;

    const newPartner = {
      id: partnerId,
      partnerId,
      companyName: resolvedCompanyName,
      businessName: resolvedCompanyName,
      contactPerson: resolvedContact,
      email: resolvedEmail,
      phone: resolvedPhone,
      businessType: (partnerType || businessType).trim(),
      tier: tier || "Silver Tier",
      gstNumber: gstNumber.trim().toUpperCase() || "PENDING / UNREGISTERED",
      city: city.trim(),
      state: state.trim(),
      annualVolume: annualVolume.trim(),
      notes: (message || notes).trim(),
      status: "pending_review",
      createdAt: new Date().toISOString()
    };

    try {
      const dbPromise = getDb();
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Database timeout")), 1200)
      );
      const db = await Promise.race([dbPromise, timeoutPromise]);

      if (db) {
        await db.collection("partners").insertOne(newPartner);
      } else {
        addPartner(newPartner);
      }
    } catch {
      addPartner(newPartner);
    }

    return NextResponse.json(
      {
        success: true,
        message: "Partner application submitted successfully. Our channel management team will contact you within 24 hours.",
        partnerId: newPartner.partnerId,
        partner: newPartner
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Partner registration error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to submit partner application." },
      { status: 500 }
    );
  }
}
