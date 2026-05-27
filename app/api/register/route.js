import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Aarohan } from '@/lib/models';
import { appendToSheet } from '../../../lib/googleSheet'

export async function POST(request) {
  try {
    const {
      name, contact, altContact,
      fatherName, fatherContact,
      program, stream,
      permanentAddress,
      schoolName,
      entranceTest,
      twelfthPercentage,
    } = await request.json();

    if (!name || !contact || !fatherName || !fatherContact || !program || !stream ||
      !permanentAddress || !schoolName || !entranceTest || !twelfthPercentage) {
      return NextResponse.json(
        { success: false, message: 'All required fields must be filled' },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await Aarohan.create({
      name, contact, altContact,
      fatherName, fatherContact,
      program, stream,
      permanentAddress,
      schoolName,
      entranceTest,
      twelfthPercentage,
    });

    // ✅ Append to Google Sheet (non-blocking — won't fail the registration if sheet errors)
    try {
      await appendToSheet([
        new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
        name,
        contact,
        altContact || '',
        fatherName,
        fatherContact,
        program,
        stream,
        permanentAddress,
        schoolName,
        entranceTest,
        twelfthPercentage,
      ]);
    } catch (sheetErr) {
      console.error('Google Sheet append failed:', sheetErr);
    }

    return NextResponse.json(
      { success: true, message: 'Registered successfully', user },
      { status: 201 }
    );
  } catch (err) {
    if (err.code === 11000) {
      return NextResponse.json(
        { success: false, message: 'This contact number is already registered.' },
        { status: 409 }
      );
    }
    console.error('register error:', err);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, route: 'working' });
}