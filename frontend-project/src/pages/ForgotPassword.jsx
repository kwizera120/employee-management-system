import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, User, Mail } from 'lucide-react';
import api from '../api/axios';
import Logo from '../components/Logo';

// ── Inline SVG icons for WhatsApp & Gmail ────────────────────────────────────
function WhatsAppIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function GmailIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 010 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z" fill="#EA4335" />
      <path d="M0 5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548V16.64L5.455 11.73 1.636 8.727V19.366A1.636 1.636 0 010 17.73V5.457z" fill="#34A853" />
      <path d="M12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457v2.364l-12 9.818V9.548z" fill="#4285F4" />
      <path d="M0 7.821v10.182c0 .635.36 1.182.882 1.455V8.727L0 7.821z" fill="#34A853" />
      <path d="M24 7.821l-.882.906V19.458c.522-.273.882-.82.882-1.455V7.821z" fill="#4285F4" />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Steps:
//  0 → Choose channel (WhatsApp / Gmail)
//  1 → Enter username + contact info
//  2 → Enter OTP code + new password
// ─────────────────────────────────────────────────────────────────────────────
function ForgotPassword() {
  const [step, setStep] = useState(0);
  const [channel, setChannel] = useState(''); // 'whatsapp' | 'gmail'
  const [username, setUsername] = useState('');
  const [contact, setContact] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const chooseChannel = (ch) => {
    setChannel(ch);
    setError('');
    setMessage('');
    setStep(1);
  };

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const response = await api.post('/auth/forgot-password', { username, channel, contact });
      setMessage(response.data.message);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send reset code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await api.post('/auth/reset-password', { username, code, newPassword });
      setMessage(response.data.message);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  // ── Left panel description changes per step ──────────────────────────────
  const leftSubtitle =
    step === 0
      ? 'Choose how you want to receive your verification code to reset your account password securely.'
      : step === 1
      ? channel === 'whatsapp'
        ? 'Enter your username and WhatsApp number. We will send a verification code immediately.'
        : 'Enter your username and Gmail address. We will send a verification code immediately.'
      : 'Enter the 6-digit code you received and choose your new password.';

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10 bg-secondary">
      <div className="w-full max-w-5xl overflow-hidden rounded-3xl border-4 border-primary bg-white shadow-2xl">
        <div className="grid lg:grid-cols-[1.15fr_0.85fr]">

          {/* ── Left panel ── */}
          <section className="bg-primary p-8 sm:p-12 relative overflow-hidden flex flex-col justify-center text-secondary">
            <div className="relative z-10">
              <Logo to="/" />
              <p className="mt-8 text-xs uppercase tracking-[0.4em] font-bold opacity-60">Security Desk</p>
              <h2 className="mt-4 max-w-lg text-4xl font-black leading-tight sm:text-5xl tracking-tight">
                Recover Your Access.
              </h2>
              <p className="mt-6 max-w-xl text-base leading-relaxed opacity-80">
                {leftSubtitle}
              </p>

              {/* Channel badge shown on steps 1 & 2 */}
              {step > 0 && (
                <div className="mt-8 inline-flex items-center gap-2 rounded-full bg-secondary/10 px-4 py-2">
                  {channel === 'whatsapp' ? (
                    <>
                      <span className="text-[#25D366]"><WhatsAppIcon size={18} /></span>
                      <span className="text-xs font-bold opacity-80 uppercase tracking-widest">Via WhatsApp</span>
                    </>
                  ) : (
                    <>
                      <GmailIcon size={18} />
                      <span className="text-xs font-bold opacity-80 uppercase tracking-widest">Via Gmail</span>
                    </>
                  )}
                </div>
              )}
            </div>
            <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-secondary/5 rounded-full blur-3xl"></div>
          </section>

          {/* ── Right panel ── */}
          <section className="p-8 sm:p-12 flex flex-col justify-center">
            <p className="text-[10px] uppercase tracking-[0.4em] font-bold text-primary/40">Reset Password</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-primary">Password Recovery</h1>

            {/* ── STEP 0: Channel Selection ── */}
            {step === 0 && (
              <div className="mt-10 space-y-4">
                <p className="text-xs font-bold uppercase tracking-wider text-primary/40 mb-6">
                  Select a channel to receive your code
                </p>

                {/* WhatsApp button */}
                <button
                  id="channel-whatsapp"
                  onClick={() => chooseChannel('whatsapp')}
                  className="w-full flex items-center gap-4 rounded-2xl border-2 border-primary/10 bg-secondary/50 px-5 py-4 text-primary transition-all hover:border-[#25D366] hover:bg-[#25D366]/5 hover:shadow-md active:scale-[0.98] group"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#25D366]/10 text-[#25D366] transition-all group-hover:bg-[#25D366]/20">
                    <WhatsAppIcon size={24} />
                  </span>
                  <div className="text-left">
                    <p className="text-sm font-black tracking-tight">Send via WhatsApp</p>
                    <p className="mt-0.5 text-xs text-primary/40">Receive a code on your WhatsApp number</p>
                  </div>
                  <ArrowRight size={16} className="ml-auto text-primary/20 group-hover:text-[#25D366] transition-colors" />
                </button>

                {/* Gmail button */}
                <button
                  id="channel-gmail"
                  onClick={() => chooseChannel('gmail')}
                  className="w-full flex items-center gap-4 rounded-2xl border-2 border-primary/10 bg-secondary/50 px-5 py-4 text-primary transition-all hover:border-[#EA4335] hover:bg-[#EA4335]/5 hover:shadow-md active:scale-[0.98] group"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EA4335]/10 transition-all group-hover:bg-[#EA4335]/20">
                    <GmailIcon size={24} />
                  </span>
                  <div className="text-left">
                    <p className="text-sm font-black tracking-tight">Send via Gmail</p>
                    <p className="mt-0.5 text-xs text-primary/40">Receive a code on your Gmail address</p>
                  </div>
                  <ArrowRight size={16} className="ml-auto text-primary/20 group-hover:text-[#EA4335] transition-colors" />
                </button>
              </div>
            )}

            {/* ── STEP 1: Username + Contact ── */}
            {step === 1 && (
              <form onSubmit={handleRequestCode} className="mt-10 space-y-5">
                {/* Username field */}
                <label className="block">
                  <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-primary/40">Username</span>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-primary/40" size={18} />
                    <input
                      required
                      id="reset-username"
                      className="w-full rounded-xl border-2 border-primary/10 bg-secondary/50 py-3 pl-12 pr-4 text-primary outline-none focus:border-primary/30 transition-all"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Your account username"
                    />
                  </div>
                </label>

                {/* Contact field — label & placeholder change by channel */}
                <label className="block">
                  <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-primary/40">
                    {channel === 'whatsapp' ? 'WhatsApp Number' : 'Gmail Address'}
                  </span>
                  <div className="relative">
                    {channel === 'whatsapp' ? (
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#25D366]">
                        <WhatsAppIcon size={18} />
                      </span>
                    ) : (
                      <span className="absolute left-4 top-1/2 -translate-y-1/2">
                        <Mail size={18} className="text-[#EA4335]" />
                      </span>
                    )}
                    <input
                      required
                      id="reset-contact"
                      type={channel === 'gmail' ? 'email' : 'tel'}
                      className="w-full rounded-xl border-2 border-primary/10 bg-secondary/50 py-3 pl-12 pr-4 text-primary outline-none focus:border-primary/30 transition-all"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder={channel === 'whatsapp' ? 'e.g. +25078xxxxxxx' : 'yourname@gmail.com'}
                    />
                  </div>
                </label>

                {error && (
                  <p className="rounded-xl bg-red-50 px-4 py-3 text-xs font-bold text-red-600 border border-red-100">{error}</p>
                )}

                <button
                  type="submit"
                  id="request-code-btn"
                  disabled={loading}
                  className="w-full rounded-xl bg-primary px-4 py-4 text-sm font-black text-secondary transition hover:bg-primary/90 active:scale-[0.98] shadow-lg disabled:opacity-70 flex items-center justify-center gap-2"
                >
                  {loading ? 'Sending code...' : 'Send Reset Code'}
                  <ArrowRight size={18} />
                </button>

                <button
                  type="button"
                  onClick={() => { setStep(0); setError(''); setContact(''); setUsername(''); }}
                  className="w-full text-center text-xs font-bold text-primary/40 hover:text-primary transition-colors"
                >
                  ← Choose a different channel
                </button>
              </form>
            )}

            {/* ── STEP 2: Code + New Password ── */}
            {step === 2 && (
              <form onSubmit={handleResetPassword} className="mt-10 space-y-5">
                <p className="text-sm font-bold text-primary bg-primary/5 p-4 rounded-xl border border-primary/10">
                  {message}
                </p>

                <label className="block">
                  <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-primary/40">Verification Code</span>
                  <input
                    required
                    id="reset-code"
                    maxLength={6}
                    className="w-full rounded-xl border-2 border-primary/10 bg-secondary/50 px-4 py-3 text-primary outline-none focus:border-primary/30 transition-all tracking-[0.5em] text-center font-black text-lg"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••••"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-primary/40">New Password</span>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-primary/40" size={18} />
                    <input
                      required
                      id="reset-new-password"
                      type="password"
                      className="w-full rounded-xl border-2 border-primary/10 bg-secondary/50 py-3 pl-12 pr-4 text-primary outline-none focus:border-primary/30 transition-all"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                    />
                  </div>
                </label>

                {error && (
                  <p className="rounded-xl bg-red-50 px-4 py-3 text-xs font-bold text-red-600 border border-red-100">{error}</p>
                )}

                <button
                  type="submit"
                  id="reset-password-btn"
                  disabled={loading}
                  className="w-full rounded-xl bg-primary px-4 py-4 text-sm font-black text-secondary transition hover:bg-primary/90 active:scale-[0.98] shadow-lg disabled:opacity-70"
                >
                  {loading ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            )}

            <div className="mt-10 pt-6 border-t border-primary/5">
              <Link to="/login" className="text-xs font-bold text-primary/60 hover:text-primary transition-colors">
                ← Back to login
              </Link>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
