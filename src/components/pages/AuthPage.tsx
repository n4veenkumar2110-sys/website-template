import { FormEvent, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, ShieldCheck, UserPlus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAtelier } from '../../context/AtelierContext';
import { CircularProgressRing, CrextioDotBars } from '../ui/BentoIllustrations';

export function AuthPage({
  initialMode = 'login',
  redirectToDesk = false,
}: {
  initialMode?: 'login' | 'register';
  redirectToDesk?: boolean;
}) {
  const {
    db,
    route,
    navigate,
    authBootstrapRequired,
    envPasscodeActive,
    bootstrapAdmin,
    login,
    register,
    enterShowcaseWithCurtain,
  } = useAtelier();

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [workspaceName, setWorkspaceName] = useState(db.brand?.studioName || 'Northfield');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setError('');
  }, [initialMode]);

  const brandName = db.brand?.studioName || 'Northfield';

  const switchMode = (next: 'login' | 'register') => {
    setMode(next);
    setError('');
    if (!redirectToDesk) {
      navigate({ page: next });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);

    try {
      const targetAfterAuth = redirectToDesk
        ? route.page === 'desk'
          ? route
          : ({ page: 'desk', tab: 'overview' } as const)
        : ({ page: 'home' } as const);

      if (authBootstrapRequired) {
        const res = await bootstrapAdmin(name, email, password, workspaceName);
        if (!res.ok || !res.user) {
          setError(res.error || 'Unable to initialize studio administrator.');
          return;
        }
        enterShowcaseWithCurtain(res.user.name, targetAfterAuth);
        return;
      }

      if (mode === 'login') {
        const res = await login(email, password);
        if (!res.ok || !res.user) {
          setError(res.error || 'Unable to sign in.');
          return;
        }
        enterShowcaseWithCurtain(res.user.name, targetAfterAuth);
      } else {
        const res = await register(name, email, password, workspaceName);
        if (!res.ok || !res.user) {
          setError(res.error || 'Unable to create account.');
          return;
        }
        enterShowcaseWithCurtain(res.user.name, targetAfterAuth);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const showNameAndWorkspace = authBootstrapRequired || mode === 'register';

  return (
    <section className="py-10 lg:py-16 min-h-[calc(100vh-4rem)] flex items-center">
      <div className="atelier-wrap">
        <div className="mb-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className="inline-flex items-center gap-2 font-mono-label text-[var(--mute)] hover:text-[var(--accent-display)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to {brandName}</span>
          </button>

          <span className="font-mono-label text-[var(--mute)] hidden sm:inline">
            {redirectToDesk ? 'Protected Desk Access · Sign-In Required' : 'Server-Verified Workspace Session'}
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0.3, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
          className="bento-card p-3 sm:p-4 lg:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch shadow-[var(--shadow-float)]"
          style={{ borderRadius: '28px' }}
        >
          {/* Left Curved Accent Visual Showcase Panel */}
          <div
            className="order-2 lg:order-1 lg:col-span-5 bg-[var(--accent)] text-[var(--accent-ink)] p-7 sm:p-9 flex flex-col justify-between gap-8 relative overflow-hidden"
            style={{ borderRadius: '22px' }}
          >
            <motion.div
              aria-hidden="true"
              animate={{ rotate: 360 }}
              transition={{ duration: 55, repeat: Infinity, ease: 'linear' }}
              className="pointer-events-none absolute -right-14 -top-14 w-56 h-56 rounded-full border border-dashed border-white/20"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-10 -bottom-14 w-44 h-44 rounded-full bg-white/10"
            />

            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <span className="w-6 h-[2px] bg-white/75 shrink-0" aria-hidden="true" />
                <span className="font-mono-label text-white/90">{brandName} Studio Desk</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl leading-[1.04] mb-4">
                Your entire brand, pages, and pipeline in one calm workspace.
              </h1>
              <p className="text-sm opacity-90 leading-relaxed">
                {authBootstrapRequired
                  ? 'First-run setup: claim workspace ownership by creating the initial Studio Desk administrator account.'
                  : 'Sign in with your verified credentials to unlock live block editing, CRM leads, and brand tokens.'}
              </p>
            </div>

            {/* Embedded Live Metrics Preview */}
            <div className="relative z-10 space-y-3">
              <div className="bg-[var(--surface)] text-[var(--ink)] p-4 rounded-2xl shadow-lg flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <CircularProgressRing percent={db.heroMetrics.referralRate} color="var(--ok)" size={46} />
                  <div className="min-w-0">
                    <div className="text-xs font-bold">Live Builder Sync</div>
                    <div className="text-[11px] text-[var(--mute)]">
                      {db.pages.reduce((s, p) => s + p.blocks.length, 0)} blocks across {db.pages.length} pages
                    </div>
                  </div>
                </div>
                <span className="font-mono-label text-[var(--accent-display)] shrink-0">Active</span>
              </div>

              <div className="bg-[var(--surface)] text-[var(--ink)] p-4 rounded-2xl shadow-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold">Tracked Interactions</span>
                  <span className="text-xs font-bold tabular-nums text-[var(--accent-display)]">
                    {Object.values(db.analytics.routeHits).reduce((a, b) => a + b, 0)} views
                  </span>
                </div>
                <CrextioDotBars />
              </div>
            </div>
          </div>

          {/* Right Animated Form Panel */}
          <div className="order-1 lg:order-2 lg:col-span-7 p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
            <div>
              {authBootstrapRequired ? (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--tint-lavender)] text-[var(--accent-display)] font-mono-label mb-8">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>First-Run Workspace Admin Setup</span>
                </div>
              ) : (
                <div
                  className="inline-flex p-1 rounded-full bg-[var(--paper-2)] border border-[var(--rule)] mb-8"
                  role="tablist"
                  aria-label="Authentication mode"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'login'}
                    onClick={() => switchMode('login')}
                    className={`relative px-5 py-2 rounded-full text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      mode === 'login' ? 'text-[var(--ink)]' : 'text-[var(--ink-soft)]'
                    }`}
                  >
                    {mode === 'login' && (
                      <motion.span
                        layoutId="auth-tab-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[var(--surface)] shadow-sm border border-[var(--rule)]"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Sign In</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'register'}
                    onClick={() => switchMode('register')}
                    className={`relative px-5 py-2 rounded-full text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      mode === 'register' ? 'text-[var(--ink)]' : 'text-[var(--ink-soft)]'
                    }`}
                  >
                    {mode === 'register' && (
                      <motion.span
                        layoutId="auth-tab-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[var(--surface)] shadow-sm border border-[var(--rule)]"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Create Account</span>
                    </span>
                  </button>
                </div>
              )}

              <AnimatePresence mode="wait">
                <motion.div
                  key={authBootstrapRequired ? 'bootstrap' : mode}
                  initial={{ opacity: 0, x: mode === 'login' ? -14 : 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: mode === 'login' ? 14 : -14 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                >
                  <h2 className="font-display text-3xl sm:text-4xl mb-2">
                    {authBootstrapRequired
                      ? `Claim ${brandName} Studio Desk`
                      : mode === 'login'
                        ? `Sign in to ${brandName} Studio`
                        : 'Initialize a partner account'}
                  </h2>
                  <p className="text-sm text-[var(--ink-soft)] mb-7">
                    {authBootstrapRequired
                      ? 'Set your administrator email and password once to lock Studio Desk CMS access.'
                      : envPasscodeActive && mode === 'login'
                        ? 'Enter your email and workspace passcode or registered account password.'
                        : mode === 'login'
                          ? 'Enter your verified email and password to launch Studio Desk & your showcase.'
                          : 'Register an editor account secured on the studio server.'}
                  </p>

                  <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    {showNameAndWorkspace && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="auth-name" className="font-mono-label text-[var(--mute)] block mb-1.5">
                            Full Name *
                          </label>
                          <input
                            id="auth-name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Clara Vance"
                            className="w-full px-4 py-3 rounded-xl bg-[var(--surface-soft)] border border-[var(--rule)] focus:border-[var(--accent)] focus:outline-none text-sm font-medium"
                          />
                        </div>
                        <div>
                          <label htmlFor="auth-workspace" className="font-mono-label text-[var(--mute)] block mb-1.5">
                            Studio / Brand Name
                          </label>
                          <input
                            id="auth-workspace"
                            type="text"
                            value={workspaceName}
                            onChange={(e) => setWorkspaceName(e.target.value)}
                            placeholder={brandName}
                            className="w-full px-4 py-3 rounded-xl bg-[var(--surface-soft)] border border-[var(--rule)] focus:border-[var(--accent)] focus:outline-none text-sm font-medium"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label htmlFor="auth-email" className="font-mono-label text-[var(--mute)] block mb-1.5">
                        Work Email *
                      </label>
                      <input
                        id="auth-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={`partner@${brandName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'studio'}.studio`}
                        className="w-full px-4 py-3 rounded-xl bg-[var(--surface-soft)] border border-[var(--rule)] focus:border-[var(--accent)] focus:outline-none text-sm font-medium"
                      />
                    </div>

                    <div>
                      <label htmlFor="auth-password" className="font-mono-label text-[var(--mute)] block mb-1.5">
                        Password *
                      </label>
                      <div className="relative">
                        <input
                          id="auth-password"
                          type={showPass ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder={
                            showNameAndWorkspace ? 'Minimum 6 characters' : 'Enter your password'
                          }
                          className="w-full px-4 py-3 pr-11 rounded-xl bg-[var(--surface-soft)] border border-[var(--rule)] focus:border-[var(--accent)] focus:outline-none text-sm font-medium"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPass((s) => !s)}
                          aria-label={showPass ? 'Hide password' : 'Show password'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[var(--mute)] hover:text-[var(--ink)]"
                        >
                          {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {error && (
                      <div
                        role="alert"
                        className="p-3 rounded-xl bg-[var(--tint-blush)] border border-[var(--hot)]/40 text-xs font-semibold text-[var(--hot)]"
                      >
                        {error}
                      </div>
                    )}

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-sm font-bold hover:opacity-90 disabled:opacity-60 transition-opacity shadow-md"
                      >
                        <span>
                          {submitting
                            ? 'Verifying...'
                            : authBootstrapRequired
                              ? 'Claim Admin & Launch Studio'
                              : redirectToDesk
                                ? mode === 'login'
                                  ? 'Sign In to Studio Desk'
                                  : 'Create Account & Open Desk'
                                : mode === 'login'
                                  ? 'Sign In & Enter Showcase'
                                  : 'Create Studio & Enter'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="pt-5 border-t border-[var(--rule)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--mute)]">
              <span>Server-verified scrypt auth · Session held in memory</span>
              {!authBootstrapRequired && (
                <button
                  type="button"
                  onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                  className="font-bold text-[var(--accent-display)] hover:underline"
                >
                  {mode === 'login' ? 'New account? Register →' : 'Already registered? Sign in →'}
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
