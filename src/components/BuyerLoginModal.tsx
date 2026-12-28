import React, { useState, useEffect, useRef } from 'react';
import { UserProfile } from '../types';
import {
  X,
  Mail,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Building,
  MapPin,
  User,
  GraduationCap
} from 'lucide-react';
import { sendAuthOtp, verifyAuthOtp } from '../lib/authApi';
import {
  saveUserToFirestore,
  getUserFromFirestore,
  sendEmailSignInLink,
  signInWithGoogle
} from '../lib/firebase';

interface BuyerLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile;
  onLoginSuccess: (updatedProfile: UserProfile) => void;
  contextualMessage?: string;
  onContinueAsGuest?: () => void;
}

type AuthStep = 'EMAIL_ENTRY' | 'OTP_VERIFY' | 'SETUP_PROFILE';

export const BuyerLoginModal: React.FC<BuyerLoginModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  onLoginSuccess,
  contextualMessage,
  onContinueAsGuest,
}) => {
  const [step, setStep] = useState<AuthStep>('EMAIL_ENTRY');
  const [email, setEmail] = useState<string>('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [otpPreview, setOtpPreview] = useState<string>('');
  const [cooldown, setCooldown] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  // New User Registration details (no hardcoded defaults)
  const [fullName, setFullName] = useState<string>('');
  const [collegeName, setCollegeName] = useState<string>('');
  const [department, setDepartment] = useState<string>('');
  const [hostelRoom, setHostelRoom] = useState<string>('');
  const [phoneNumber, setPhoneNumber] = useState<string>('');

  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Reset state on open
  useEffect(() => {
    if (isOpen) {
      const initialEmail = userProfile?.email || '';
      setEmail(initialEmail);
      setFullName(userProfile?.name && userProfile.name !== 'Guest Visitor' ? userProfile.name : '');
      setCollegeName(userProfile?.collegeName || '');
      setDepartment(userProfile?.department || '');
      setHostelRoom(userProfile?.hostelAddress || '');
      setPhoneNumber(userProfile?.phone || '');
      setStep('EMAIL_ENTRY');
      setErrorMsg('');
      setSuccessMsg('');
      setOtpDigits(['', '', '', '', '', '']);
    }
  }, [isOpen, userProfile]);

  // Handle active countdown timer for OTP resend
  useEffect(() => {
    let timer: any = null;
    if (cooldown > 0) {
      timer = setInterval(() => {
        setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [cooldown]);

  if (!isOpen) return null;

  // Domain quick-add helper
  const handleApplyDomain = (domain: string) => {
    const atIndex = email.indexOf('@');
    if (atIndex !== -1) {
      setEmail(email.substring(0, atIndex) + domain);
    } else {
      setEmail((email.trim() || 'student') + domain);
    }
  };

  // --------------------------------------------------------------------------
  // STEP 1: Dedicated Email OTP Dispatch
  // --------------------------------------------------------------------------
  const handleSendEmailOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      setErrorMsg('Please enter a valid Gmail or email address.');
      return;
    }

    setIsLoading(true);

    try {
      // 1. Dispatch official Firebase Authentication Email Link
      sendEmailSignInLink(cleanEmail).catch((err) => {
        console.warn('Firebase email sign-in link notice:', err);
      });

      // 2. Dispatch 6-digit numeric OTP via secure API
      const res = await sendAuthOtp(cleanEmail, 'login');
      if (!res.success) {
        setErrorMsg(res.error || 'Failed to dispatch verification code. Please check your email.');
        return;
      }

      setOtpPreview(res.otpPreview || '');
      setCooldown(res.resendCooldown || 60);
      setOtpDigits(['', '', '', '', '', '']);
      setStep('OTP_VERIFY');
      setSuccessMsg(`Verification code dispatched to ${cleanEmail}`);

      setTimeout(() => {
        otpInputRefs.current[0]?.focus();
      }, 100);
    } catch (err: any) {
      console.error('Email OTP dispatch error:', err);
      setErrorMsg('Network error while requesting verification code.');
    } finally {
      setIsLoading(false);
    }
  };

  // --------------------------------------------------------------------------
  // STEP 2: Verify 6-digit OTP Code
  // --------------------------------------------------------------------------
  const handleVerifyEmailOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg('');

    const fullCode = otpDigits.join('').trim();
    if (fullCode.length < 6) {
      setErrorMsg('Please enter the complete 6-digit verification code.');
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    setIsLoading(true);

    try {
      const res = await verifyAuthOtp(cleanEmail, fullCode, 'login');
      if (!res.success) {
        setErrorMsg(res.error || 'Incorrect verification code. Please try again.');
        return;
      }

      // Check Firestore to see if this user has an existing account
      const existingUser = await getUserFromFirestore(cleanEmail);

      if (existingUser && existingUser.name) {
        // Existing user authenticated directly
        const updatedProfile: UserProfile = {
          ...existingUser,
          email: cleanEmail,
          emailVerified: true,
          isLoggedIn: true,
          updatedAt: new Date().toISOString(),
        };

        await saveUserToFirestore(updatedProfile);
        onLoginSuccess(updatedProfile);
        onClose();
      } else {
        // New user: Prepopulate email and prompt for optional name/hostel
        setFullName(cleanEmail.split('@')[0]);
        setStep('SETUP_PROFILE');
      }
    } catch (err: any) {
      console.error('OTP Verification error:', err);
      setErrorMsg('Verification failed. Please retry.');
    } finally {
      setIsLoading(false);
    }
  };

  // --------------------------------------------------------------------------
  // STEP 3: Setup Profile for New User Registration
  // --------------------------------------------------------------------------
  const handleCompleteNewUserProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim();
    const cleanPhone = phoneNumber.trim();
    const cleanAddress = hostelRoom.trim();
    if (!cleanName || !cleanPhone || !cleanAddress) {
      setErrorMsg('Please enter your full name, phone number, and delivery address.');
      return;
    }
    const cleanId = `usr-${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;

    setIsLoading(true);

    try {
      const newProfile: UserProfile = {
        id: cleanId,
        name: cleanName,
        email: cleanEmail,
        emailVerified: true,
        phone: cleanPhone,
        collegeName: collegeName.trim(),
        department: department.trim(),
        yearOrRollNo: '',
        hostelAddress: cleanAddress,
        isLoggedIn: true,
        savedAddresses: cleanAddress
          ? [
              {
                id: `addr-${Date.now()}`,
                label: 'Primary Address',
                address: collegeName.trim() ? `${cleanAddress}, ${collegeName.trim()}` : cleanAddress,
                isDefault: true,
              },
            ]
          : undefined,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await saveUserToFirestore(newProfile);
      onLoginSuccess(newProfile);
      onClose();
    } catch (err: any) {
      console.error('Save user profile error:', err);
      setErrorMsg('Failed to save user profile. Please retry.');
    } finally {
      setIsLoading(false);
    }
  };

  // --------------------------------------------------------------------------
  // 1-Click Google Sign-In via Firebase
  // --------------------------------------------------------------------------
  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const profile = await signInWithGoogle();
      if (profile) {
        onLoginSuccess({
          ...profile,
          isLoggedIn: true,
        });
        onClose();
      }
    } catch (err: any) {
      console.error('Google Sign-In Error:', err);
      if (err.code !== 'auth/popup-closed-by-user') {
        setErrorMsg(err.message || 'Google sign-in could not be completed.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // OTP 6-box input handling
  const handleOtpDigitChange = (index: number, val: string) => {
    const clean = val.replace(/\D/g, '');
    const newDigits = [...otpDigits];

    if (clean.length > 1) {
      // Paste detected
      const chars = clean.slice(0, 6).split('');
      chars.forEach((c, i) => {
        if (i < 6) newDigits[i] = c;
      });
      setOtpDigits(newDigits);
      const nextIndex = Math.min(chars.length, 5);
      otpInputRefs.current[nextIndex]?.focus();
      return;
    }

    newDigits[index] = clean;
    setOtpDigits(newDigits);

    if (clean && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleAutoFillCode = (code: string) => {
    const clean = code.replace(/\D/g, '').slice(0, 6);
    const chars = clean.split('');
    const newDigits = ['', '', '', '', '', ''];
    chars.forEach((c, i) => {
      if (i < 6) newDigits[i] = c;
    });
    setOtpDigits(newDigits);
    setErrorMsg('');
    setTimeout(() => {
      otpInputRefs.current[5]?.focus();
    }, 50);
  };

  return (
    <div className="fixed inset-0 z-50 bg-zinc-50 dark:bg-[#090b10]/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-md bg-white dark:bg-[#0e1118] border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden tactile-surface text-zinc-900 dark:text-zinc-100 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Top Technical Control Header */}
        <div className="px-5 py-3.5 bg-zinc-50 dark:bg-[#090b10] border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between font-mono text-xs">
          <div className="flex items-center space-x-2">
            <span className="text-amber-400">01</span>
            <span className="text-neutral-600">//</span>
            <span className="uppercase tracking-widest text-zinc-700 dark:text-zinc-300">Campus Identity & Auth</span>
          </div>
          <button
            onClick={onClose}
            className="w-6 h-6 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white flex items-center justify-center border border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Context Message Banner if triggered from Cart / Buy Now */}
        {contextualMessage && (
          <div className="px-5 py-2 bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 text-[11px] text-amber-300/90 font-mono flex items-center space-x-2">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{contextualMessage}</span>
          </div>
        )}

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-4">
          
          {/* Error Message Alert */}
          {errorMsg && (
            <div className="p-3 bg-rose-950/40 border border-rose-800/80 rounded-lg text-xs text-rose-200 flex items-start space-x-2 font-mono">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Success Message Alert */}
          {successMsg && (
            <div className="p-3 bg-emerald-950/40 border border-emerald-800/80 rounded-lg text-xs text-emerald-200 flex items-start space-x-2 font-mono">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 1: EMAIL ENTRY                                       */}
          {/* ========================================================= */}
          {step === 'EMAIL_ENTRY' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
                  Sign in with Email OTP
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                  Enter your student or personal email address to receive an instant 6-digit verification code.
                </p>
              </div>

              {/* 1-Click Google Sign-In */}
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isLoading}
                className="w-full py-2.5 px-3 rounded-lg bg-neutral-100 hover:bg-white text-neutral-950 font-mono text-xs font-semibold flex items-center justify-center space-x-2.5 transition-all shadow-sm cursor-pointer active:scale-98"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="flex items-center my-2">
                <div className="flex-1 border-t border-zinc-200 dark:border-zinc-800"></div>
                <span className="px-3 font-mono text-[10px] text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
                  or email address
                </span>
                <div className="flex-1 border-t border-zinc-200 dark:border-zinc-800"></div>
              </div>

              <form onSubmit={handleSendEmailOtp} className="space-y-3.5">
                <div>
                  <label className="block font-mono text-xs text-zinc-700 dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                    Email address
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your Gmail address"
                      autoFocus
                      required
                      className="w-full pl-9 pr-3 py-2 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-lg font-mono text-xs text-zinc-900 dark:text-zinc-100 placeholder-neutral-500 focus:outline-none focus:border-neutral-600 transition-colors"
                    />
                    <Mail className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 bg-amber-400 hover:bg-amber-300 text-neutral-950 font-mono text-xs font-semibold rounded-lg transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-sm active:scale-98 disabled:opacity-50"
                >
                  {isLoading ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <>
                      <span>Send 6-Digit Email OTP</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>

              {onContinueAsGuest && (
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={onContinueAsGuest}
                    className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors cursor-pointer"
                  >
                    Continue browsing as guest →
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 2: 6-DIGIT OTP VERIFICATION                          */}
          {/* ========================================================= */}
          {step === 'OTP_VERIFY' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
                  Verify Email Code
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 font-mono">
                  Verification dispatched to: <span className="text-amber-400 font-semibold">{email}</span>{' '}
                  <button
                    type="button"
                    onClick={() => setStep('EMAIL_ENTRY')}
                    className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white underline text-[11px] ml-1 cursor-pointer"
                  >
                    (Change)
                  </button>
                </p>
              </div>

              {/* Only show OTP preview if explicitly provided by dev server */}
              {otpPreview && (
                <div className="p-3 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-lg space-y-2 font-mono text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-500 dark:text-zinc-400 uppercase text-[10px] tracking-wider">Dev Access Code:</span>
                    <span className="font-mono font-bold text-sm tracking-widest text-amber-400 bg-zinc-100 dark:bg-zinc-900 px-2 py-0.5 rounded-md border border-zinc-200 dark:border-zinc-800 tabular-nums">
                      {otpPreview}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAutoFillCode(otpPreview)}
                    className="w-full py-1.5 px-2 bg-zinc-200 dark:bg-zinc-800 hover:bg-neutral-700 text-zinc-800 dark:text-zinc-200 font-medium text-[11px] rounded-md transition-colors flex items-center justify-center space-x-1 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    <span>Auto-Fill Code</span>
                  </button>
                </div>
              )}

              <form onSubmit={handleVerifyEmailOtp} className="space-y-4">
                <div>
                  <label className="block font-mono text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                    Enter 6-digit verification code
                  </label>
                  <div className="grid grid-cols-6 gap-2">
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => (otpInputRefs.current[idx] = el)}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        className="h-11 text-center font-mono text-base font-bold bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-colors"
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 bg-amber-400 hover:bg-amber-300 text-neutral-950 font-mono text-xs font-semibold rounded-lg transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-sm active:scale-98 disabled:opacity-50"
                >
                  {isLoading ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <span>Verify & Continue</span>
                  )}
                </button>
              </form>

              {/* Resend Cooldown Counter */}
              <div className="pt-2 text-center font-mono text-xs">
                {cooldown > 0 ? (
                  <span className="text-zinc-400 dark:text-zinc-500 tabular-nums">
                    Resend code available in {cooldown}s
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSendEmailOtp()}
                    disabled={isLoading}
                    className="text-amber-400 hover:underline cursor-pointer"
                  >
                    Resend verification code
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 3: SETUP PROFILE (New Student Users)                 */}
          {/* ========================================================= */}
          {step === 'SETUP_PROFILE' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 tracking-tight">
                  Complete Campus Profile
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  Email verified. Please confirm your lab delivery and university details.
                </p>
              </div>

              <form onSubmit={handleCompleteNewUserProfile} className="space-y-3 font-mono text-xs">
                <div>
                  <label className="block text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
                    Your Full Name *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      required
                      className="w-full pl-9 pr-3 py-2 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 placeholder-neutral-500 focus:outline-none focus:border-neutral-600 transition-colors"
                    />
                    <User className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
                    College / Organization (Optional)
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={collegeName}
                      onChange={(e) => setCollegeName(e.target.value)}
                      placeholder="Enter college or organization"
                      className="w-full pl-9 pr-3 py-2 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 placeholder-neutral-500 focus:outline-none focus:border-neutral-600 transition-colors"
                    />
                    <Building className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
                    Department (Optional)
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="Enter department"
                      className="w-full pl-9 pr-3 py-2 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 placeholder-neutral-500 focus:outline-none focus:border-neutral-600 transition-colors"
                    />
                    <GraduationCap className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">
                    Delivery Address *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={hostelRoom}
                      onChange={(e) => setHostelRoom(e.target.value)}
                      placeholder="Enter the address"
                      required
                      className="w-full pl-9 pr-3 py-2 bg-zinc-50 dark:bg-[#090b10] border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 placeholder-neutral-500 focus:outline-none focus:border-neutral-600 transition-colors"
                    />
                    <MapPin className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 mt-2 bg-amber-400 hover:bg-amber-300 text-neutral-950 font-semibold rounded-lg transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-sm active:scale-98 disabled:opacity-50"
                >
                  {isLoading ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <span>Complete & Activate Account</span>
                  )}
                </button>
              </form>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default BuyerLoginModal;
