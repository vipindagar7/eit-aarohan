import { Syne, DM_Mono, Inter } from 'next/font/google';
import './globals.css';

const syne   = Syne({   subsets: ['latin'], variable: '--font-syne',    weight: ['400', '600', '700', '800'] });
const dmMono = DM_Mono({ subsets: ['latin'], variable: '--font-mono',   weight: ['400', '500'] });
const inter  = Inter({  subsets: ['latin'], variable: '--font-body',    weight: ['400', '500', '600'] });

export const metadata = {
  title: 'Aarohan 2025 — EIT Registration',
  description: 'OTP-verified student registration for Aarohan 2025',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${syne.variable} ${dmMono.variable} ${inter.variable}`}>
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  );
}