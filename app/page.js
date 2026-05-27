'use client';
import { useState, useRef, useEffect } from 'react';
import OtpInput from '@/components/OtpInput';
import Image from 'next/image';

const isValidPhone = (v) => /^\d{10}$/.test(v);

// ── Floating Label Input ──────────────────────────────────────────────────────
function Field({ label, hint, icon, ...props }) {
  const [focused, setFocused] = useState(false);
  const hasValue = props.value && props.value.length > 0;
  const floated  = focused || hasValue;

  return (
    <div className="field-wrap">
      {icon && (
        <span className={`field-icon ${focused ? 'field-icon--active' : ''}`}>
          {icon}
        </span>
      )}
      <input
        {...props}
        placeholder=" "
        onFocus={(e) => { setFocused(true);  props.onFocus?.(e); }}
        onBlur={(e)  => { setFocused(false); props.onBlur?.(e);  }}
        className={`field-input ${icon ? 'field-input--icon' : ''} ${focused ? 'field-input--focused' : ''}`}
      />
      <label className={`field-label ${icon ? 'field-label--icon' : ''} ${floated ? 'field-label--floated' : ''} ${focused ? 'field-label--active' : ''}`}>
        {label}
      </label>
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  );
}

// ── Radio Pill Group ──────────────────────────────────────────────────────────
function PillGroup({ label, name, options, value, onChange, columns = 3 }) {
  return (
    <div className="pill-group">
      <p className="pill-label">{label}</p>
      <div className="pill-grid" style={{ '--cols': columns }}>
        {options.map((opt) => (
          <label key={opt} className={`pill ${value === opt ? 'pill--active' : ''}`}>
            <input type="radio" name={name} value={opt}
              checked={value === opt} onChange={onChange}
              style={{ display: 'none' }} />
            {value === opt && <span className="pill-check">✓</span>}
            {opt}
          </label>
        ))}
      </div>
    </div>
  );
}

// ── Step Indicator ────────────────────────────────────────────────────────────
function Steps({ current }) {
  const steps = [
    { label: 'Details',  icon: '○' },
    { label: 'Verify',   icon: '◎' },
    { label: 'Complete', icon: '●' },
  ];
  return (
    <div className="steps">
      {steps.map((s, i) => {
        const done   = i < current;
        const active = i === current;
        return (
          <div key={s.label} className="step-item">
            <div className={`step-node ${done ? 'step-node--done' : ''} ${active ? 'step-node--active' : ''}`}>
              {done ? (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M2.5 7L5.5 10L11.5 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              ) : (
                <span>{i + 1}</span>
              )}
            </div>
            <span className={`step-label ${active ? 'step-label--active' : ''} ${done ? 'step-label--done' : ''}`}>
              {s.label}
            </span>
            {i < steps.length - 1 && <div className={`step-line ${done ? 'step-line--done' : ''}`} />}
          </div>
        );
      })}
    </div>
  );
}

// ── Divider ───────────────────────────────────────────────────────────────────
function SectionDivider({ label }) {
  return (
    <div className="section-divider">
      <span className="section-divider__text">{label}</span>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function Home() {
  const emptyForm = {
    name: '', contact: '', altContact: '',
    fatherName: '', fatherContact: '',
    program: '', stream: '',
    permanentAddress: '',
    schoolName: '',
    twelfthPercentage: '',
    entranceTest: '',
  };

  const [step,    setStep]    = useState(0);
  const [form,    setForm]    = useState(emptyForm);
  const [otp,     setOtp]     = useState('');
  const [timer,   setTimer]   = useState(0);
  const [loading, setLoading] = useState(false);
  const [toast,   setToast]   = useState({ msg: '', ok: true });
  const timerRef = useRef(null);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const showToast = (msg, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast({ msg: '', ok: true }), 5000);
  };

  useEffect(() => {
    if (timer > 0) timerRef.current = setTimeout(() => setTimer((t) => t - 1), 1000);
    return () => clearTimeout(timerRef.current);
  }, [timer]);

  async function sendOtp(e) {
    e?.preventDefault();
    if (!form.name.trim())                 return showToast('Full name is required', false);
    if (!isValidPhone(form.contact))       return showToast('Enter a valid 10-digit contact number', false);
    if (!form.fatherName.trim())           return showToast('Father\'s name is required', false);
    if (!isValidPhone(form.fatherContact)) return showToast('Enter a valid 10-digit father contact', false);
    if (!form.program)                     return showToast('Please select a program', false);
    if (!form.stream)                      return showToast('Please select a stream', false);
    if (!form.permanentAddress.trim())     return showToast('Permanent address is required', false);
    if (!form.schoolName.trim())           return showToast('School name is required', false);
    if (!form.twelfthPercentage)           return showToast('12th percentage is required', false);
    if (isNaN(form.twelfthPercentage) || +form.twelfthPercentage < 0 || +form.twelfthPercentage > 100)
                                           return showToast('Enter a valid percentage (0–100)', false);
    if (!form.entranceTest)                return showToast('Please select an entrance test', false);
    if (form.altContact && !isValidPhone(form.altContact))
                                           return showToast('Alternate contact must be 10 digits', false);

    setLoading(true);
    try {
      const res  = await fetch('/api/send-otp', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contact: form.contact }),
      });
      const data = await res.json();
      if (!data.success) return showToast(data.message, false);
      showToast(`OTP sent to +91 ${form.contact}`);      setStep(1); setTimer(60);
    } catch {
      showToast('Network error — check your connection', false);
    } finally {
      setLoading(false);
    }
  }

  async function verifyAndRegister(e) {
    e?.preventDefault();
    if (otp.length !== 6) return showToast('Enter the complete 6-digit OTP', false);
    setLoading(true);
    try {
      const vRes  = await fetch('/api/verify-otp', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contact: form.contact, otp }),
      });
      const vData = await vRes.json();
      if (!vData.success) return showToast(vData.message, false);

      const rRes  = await fetch('/api/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const rData = await rRes.json();
      if (!rData.success) return showToast(rData.message, false);

      showToast('Registration successful!');
      setStep(2);
    } catch {
      showToast('Network error', false);
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setStep(0); setForm(emptyForm);
    setOtp(''); setTimer(0); setToast({ msg: '', ok: true });
  }

  return (
    <div className="page">

      {/* ── Header ── */}
      <header className="header">
        <div className="header__logos">
          <div className="logo-pill">
            <Image src="/Black-Logo.webp"    alt="EIT"    width={80} height={48} className="logo-img" priority />
          </div>
        </div>
        <div className="header__text">
          <h1 className="header__title">Echelon Institute of Technology</h1>
          <p className="header__sub">Affiliated to GGSIPU · Faridabad, Haryana</p>
        </div>
        <div className="header__badge">
          <span className="badge-dot" />
          Aarohan
        </div>
      </header>

      {/* ── Card ── */}
      <main className="card-wrap">
        <div className="card">

          {/* Progress */}
          <div className="card__progress">
            <Steps current={step} />
          </div>

          {/* Toast */}
          {toast.msg && (
            <div className={`toast ${toast.ok ? 'toast--ok' : 'toast--err'}`}>
              <span className="toast__icon">{toast.ok ? '✓' : '✗'}</span>
              {toast.msg}
            </div>
          )}

          {/* ══ STEP 0 — Form ══════════════════════════════════════════════ */}
          {step === 0 && (
            <form onSubmit={sendOtp} noValidate className="form">

              <SectionDivider label="Personal Information" />

              <Field label="Full Name"
                value={form.name} onChange={set('name')}
                icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>}
              />

              <div className="row-2">
                <Field label="Contact Number"
                  value={form.contact}
                  onChange={(e) => setForm(f => ({ ...f, contact: e.target.value.replace(/\D/g,'').slice(0,10) }))}
                  icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="5" y="2" width="14" height="20" rx="2"/><circle cx="12" cy="17" r="1"/></svg>}
                />
                <Field label="Alternate Contact (optional)"
                  value={form.altContact}
                  onChange={(e) => setForm(f => ({ ...f, altContact: e.target.value.replace(/\D/g,'').slice(0,10) }))}
                  icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.82 19.79 19.79 0 01.34 5.18 2 2 0 012.31 3h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 10.09a16 16 0 006 6l.76-.76a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>}
                />
              </div>

              <SectionDivider label="Guardian Information" />

              <div className="row-2">
                <Field label="Father's Name"
                  value={form.fatherName} onChange={set('fatherName')}
                  icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>}
                />
                <Field label="Father's Contact"
                  value={form.fatherContact}
                  onChange={(e) => setForm(f => ({ ...f, fatherContact: e.target.value.replace(/\D/g,'').slice(0,10) }))}
                  icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="5" y="2" width="14" height="20" rx="2"/><circle cx="12" cy="17" r="1"/></svg>}
                />
              </div>

              <SectionDivider label="Academic Background" />

              <Field label="Permanent Address"
                value={form.permanentAddress} onChange={set('permanentAddress')}
                icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"/><path d="M9 21V12h6v9"/></svg>}
              />

              <div className="row-2">
                <Field label="School / College Name"
                  value={form.schoolName} onChange={set('schoolName')}
                  icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 3L2 9l10 6 10-6-10-6z"/><path d="M2 9v6"/><path d="M6 11.5V17c2 2 8 2 12 0v-5.5"/></svg>}
                />
                <Field label="12th Percentage"
                  type="number" min="0" max="100" placeholder=" "
                  value={form.twelfthPercentage}
                  onChange={(e) => setForm(f => ({ ...f, twelfthPercentage: e.target.value.replace(/[^0-9.]/g,'').slice(0,5) }))}
                  hint="Enter marks out of 100"
                  icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>}
                />
              </div>

              <PillGroup
                label="Entrance Test Appeared"
                name="entranceTest"
                options={['CET', 'CUET', 'NIMCET', 'JEE Mains', 'GATE', 'CMAT - 2026', 'CAT - 2025']}
                value={form.entranceTest}
                onChange={set('entranceTest')}
                columns={3}
              />

              <SectionDivider label="Program Selection" />

              <PillGroup
                label="Program Applying For"
                name="program"
                options={['B.Tech', 'M.Tech', 'BCA', 'MCA', 'BBA', 'MBA']}
                value={form.program}
                onChange={set('program')}
                columns={3}
              />

              <PillGroup
                label="Academic Stream"
                name="stream"
                options={['Humanities', 'Commerce', 'Science', 'Others']}
                value={form.stream}
                onChange={set('stream')}
                columns={2}
              />

              <button type="submit" className={`btn-primary ${loading ? 'btn--loading' : ''}`} disabled={loading}>
                {loading ? (
                  <span className="btn-spinner" />
                ) : (
                  <>
                    Continue to Verification
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                  </>
                )}
              </button>

              <p className="form-note">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
                Your information is encrypted and stored securely
              </p>
            </form>
          )}

          {/* ══ STEP 1 — OTP ═══════════════════════════════════════════════ */}
          {step === 1 && (
            <form onSubmit={verifyAndRegister} noValidate className="form">
              <div className="otp-header">
                <div className="otp-icon-wrap">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.82 19.79 19.79 0 01.34 5.18 2 2 0 012.31 3h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.91 10.09a16 16 0 006 6l.76-.76a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/>
                  </svg>
                </div>
                <h2 className="otp-title">Verify your number</h2>
                <p className="otp-sub">We sent a 6-digit code to</p>
                <div className="otp-contact">
                  +91 {form.contact}
                  <button type="button" className="otp-edit" onClick={reset}>Edit</button>
                </div>
              </div>

              <OtpInput value={otp} onChange={setOtp} />

              <button type="submit" className={`btn-primary ${loading ? 'btn--loading' : ''}`}
                disabled={loading || otp.length < 6}>
                {loading ? <span className="btn-spinner" /> : (
                  <>
                    Verify & Complete Registration
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5"/></svg>
                  </>
                )}
              </button>

              <div className="otp-actions">
                <button type="button" className="btn-ghost" disabled={timer > 0}
                  onClick={async () => { setOtp(''); await sendOtp(); }}>
                  {timer > 0 ? (
                    <><span className="timer-ring">{timer}</span> Resend in {timer}s</>
                  ) : (
                    <>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 4v6h-6"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
                      Resend OTP
                    </>
                  )}
                </button>
                <button type="button" className="btn-ghost" onClick={reset}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
                  Go back
                </button>
              </div>
            </form>
          )}

          {/* ══ STEP 2 — Success ════════════════════════════════════════════ */}
          {step === 2 && (
            <div className="success">
              <div className="success__icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 6L9 17l-5-5"/>
                </svg>
              </div>
              <h2 className="success__title">Registration Complete!</h2>
              <p className="success__sub">Welcome to Aarohan 2025. Your details have been recorded.</p>

              <div className="success__card">
                {[
                  ['Name',           form.name],
                  ['Contact',        `+91 ${form.contact}`],
                  ...(form.altContact ? [['Alt Contact', `+91 ${form.altContact}`]] : []),
                  ['Father\'s Name', form.fatherName],
                  ['Father Contact', `+91 ${form.fatherContact}`],
                  ['Program',        form.program],
                  ['Stream',         form.stream],
                  ['Address',        form.permanentAddress],
                  ['School',         form.schoolName],
                  ['12th %',         `${form.twelfthPercentage}%`],
                  ['Entrance Test',  form.entranceTest],
                ].map(([k, v]) => (
                  <div key={k} className="success__row">
                    <span className="success__key">{k}</span>
                    <span className="success__val">{v}</span>
                  </div>
                ))}
              </div>

              <button className="btn-primary" onClick={reset}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12l7-7 7 7"/></svg>
                Register Another Student
              </button>
            </div>
          )}

        </div>
      </main>

      <footer className="footer">
        <p>© 2025 Echelon Institute of Technology · All rights reserved</p>
      </footer>
    </div>
  );
}