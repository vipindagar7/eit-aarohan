import { NextResponse } from 'next/server';
import otpGenerator from 'otp-generator';
import { connectDB } from '@/lib/db';
import { OTP } from '@/lib/models';
import { sendOTP } from '@/lib/sendOtp';

export async function POST(request) {
  try {
    const body = await request.json();
    const { contact } = body;

    if (!contact || !/^\d{10}$/.test(contact)) {
      return NextResponse.json(
        { success: false, message: 'Valid 10-digit mobile number required' },
        { status: 400 }
      );
    }

    await connectDB();

    const otp = otpGenerator.generate(6, {
      digits: true,
      upperCaseAlphabets: false,
      lowerCaseAlphabets: false,
      specialChars: false,
    });

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await OTP.deleteMany({ contact });
    await OTP.create({ contact, otp, expiresAt });

    console.log('Generated OTP:', otp);

    try {
      await sendOTP(contact, otp);
    } catch (smsError) {
      console.error('OTP SEND ERROR:', smsError);
    }

    return NextResponse.json({
      success: true,
      message: 'OTP sent successfully',
      ...(process.env.NODE_ENV === 'development' && { otp_dev: otp }), // ✅ only expose in dev
    });
  } catch (err) {
    console.error('send-otp error:', err);
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, route: 'working' });
}