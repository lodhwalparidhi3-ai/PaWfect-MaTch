import React, { useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { IndianCity } from '../types/pawfect';
import { validateIndianMobile, validatePinCode } from '../utils/matching';

interface AuthModalProps {
  isOpen: boolean;
  initialMode: 'login' | 'signup';
  defaultCity: IndianCity;
  onClose: () => void;
  onAuthenticated: (payload: {
    name: string;
    mobile: string;
    email?: string;
    city: IndianCity;
    pinCode: string;
  }) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode,
  defaultCity,
  onClose,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [authMethod, setAuthMethod] = useState<'otp' | 'email'>('otp');
  const [name, setName] = useState('Ananya Verma');
  const [mobile, setMobile] = useState('9845012345');
  const [email, setEmail] = useState('ananya.verma@example.in');
  const [password, setPassword] = useState('');
  const [city, setCity] = useState<IndianCity>(defaultCity);
  const [pinCode, setPinCode] = useState('560038');
  const [age18Plus, setAge18Plus] = useState(true);
  const [dpdpConsent, setDpdpConsent] = useState(true);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [recoverySent, setRecoverySent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSendOtp = () => {
    const mobileErr = validateIndianMobile(mobile);
    if (mobileErr) {
      setError(mobileErr);
      return;
    }
    setError(null);
    setOtpSent(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'signup') {
      if (!name.trim() || name.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (!age18Plus) {
        setError('You must confirm you are 18 years or older to join Pawfect Match.');
        return;
      }
      if (!dpdpConsent) {
        setError('Please accept the DPDP Act 2023 privacy & safety terms.');
        return;
      }
      const pinErr = validatePinCode(pinCode);
      if (pinErr) {
        setError(pinErr);
        return;
      }
    }

    if (authMethod === 'otp') {
      const mobileErr = validateIndianMobile(mobile);
      if (mobileErr) {
        setError(mobileErr);
        return;
      }
      if (!otpSent) {
        setOtpSent(true);
        return;
      }
      if (!/^\d{4,6}$/.test(otpCode.trim())) {
        setError('Enter the 4–6 digit verification OTP (use 1234 for demo verification).');
        return;
      }
    } else {
      if (!email.includes('@')) {
        setError('Enter a valid email address.');
        return;
      }
      if (password.trim().length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
    }

    onAuthenticated({
      name: name.trim() || 'Ananya Verma',
      mobile: mobile.replace(/\D/g, '').slice(-10),
      email: authMethod === 'email' ? email.trim() : undefined,
      city,
      pinCode: pinCode.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h2 id="auth-modal-title" className="text-lg font-bold text-slate-900">
              {mode === 'signup' ? 'Create Pet Parent Account' : 'Sign In to Pawfect Match'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              India-only · Adults 18+ · Friendship & playdates only
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                mode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError(null);
              }}
              className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                mode === 'signup' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Create Account
            </button>
          </div>

          <div className="flex items-center gap-4 border-b border-slate-100 pb-2 text-xs">
            <button
              type="button"
              onClick={() => {
                setAuthMethod('otp');
                setError(null);
              }}
              className={`pb-1 font-medium border-b-2 transition-colors ${
                authMethod === 'otp'
                  ? 'border-teal-700 text-teal-800'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              +91 Mobile OTP
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMethod('email');
                setError(null);
              }}
              className={`pb-1 font-medium border-b-2 transition-colors ${
                authMethod === 'email'
                  ? 'border-teal-700 text-teal-800'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Email & Password
            </button>
          </div>

          {mode === 'signup' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label htmlFor="auth-name" className="block text-xs font-medium text-slate-700 mb-1">
                  Pet Parent Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                  placeholder="e.g. Ananya Verma"
                />
              </div>
              <div>
                <label htmlFor="auth-city" className="block text-xs font-medium text-slate-700 mb-1">
                  Launch City
                </label>
                <select
                  id="auth-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value as IndianCity)}
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  {Object.values(IndianCity).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="auth-pin" className="block text-xs font-medium text-slate-700 mb-1">
                  PIN Code
                </label>
                <input
                  id="auth-pin"
                  type="text"
                  maxLength={6}
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                  placeholder="560038"
                />
              </div>
            </div>
          )}

          {authMethod === 'otp' ? (
            <div className="space-y-3">
              <div>
                <label htmlFor="auth-mobile" className="block text-xs font-medium text-slate-700 mb-1">
                  Indian Mobile Number
                </label>
                <div className="flex gap-2">
                  <span className="inline-flex items-center px-3 py-2.5 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg text-slate-700">
                    +91
                  </span>
                  <input
                    id="auth-mobile"
                    type="tel"
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="flex-1 px-3 py-2.5 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                    placeholder="9845012345"
                  />
                </div>
              </div>

              {otpSent ? (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="auth-otp" className="block text-xs font-medium text-slate-700">
                      Enter Verification OTP
                    </label>
                    <span className="text-xs text-teal-700">Demo OTP: 1234</span>
                  </div>
                  <input
                    id="auth-otp"
                    type="text"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm font-mono tracking-widest border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                    placeholder="1234"
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleSendOtp}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 transition-colors"
                >
                  Send OTP to +91 {mobile || '...'}
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label htmlFor="auth-email" className="block text-xs font-medium text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="auth-password" className="block text-xs font-medium text-slate-700">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setRecoverySent(true)}
                    className="text-xs text-teal-700 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
                  placeholder="Minimum 6 characters"
                />
                {recoverySent && (
                  <p className="text-xs text-teal-700 mt-1">
                    Recovery link sent to {email || 'your email'}.
                  </p>
                )}
              </div>
            </div>
          )}

          {mode === 'signup' && (
            <div className="space-y-2 pt-1">
              <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={age18Plus}
                  onChange={(e) => setAge18Plus(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                />
                <span>I confirm I am 18+ years old and will supervise all dog playdates in person.</span>
              </label>
              <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={dpdpConsent}
                  onChange={(e) => setDpdpConsent(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                />
                <span>
                  I consent to approximate area matching under India&apos;s DPDP Act, 2023 (exact home addresses are never displayed).
                </span>
              </label>
            </div>
          )}

          {error && (
            <p className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>
              {mode === 'signup'
                ? 'Verify & Start Discovering'
                : authMethod === 'otp' && !otpSent
                  ? 'Continue with OTP'
                  : 'Sign In to Pawfect Match'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};
