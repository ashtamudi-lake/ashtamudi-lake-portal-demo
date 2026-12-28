import { useLanguage } from '../i18n/LanguageContext';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { grievanceStore } from '../services/grievanceStore';
import type { DemoUser } from '../types/portal';

export function EmployeeLoginPage() {
  const { t } = useLanguage();
  const { loginAsUser, loginWithEmail } = useAuth();
  const navigate = useNavigate();
  const demoUsers = grievanceStore.getDemoUsers();

  const [email, setEmail] = useState('awmu.admin@kollam.gov.in');
  const [password, setPassword] = useState('demo-awmu-2026');
  const [error, setError] = useState<string | null>(null);

  const redirectForRole = (user: DemoUser) => {
    navigate(user.role === 'AWMU_ADMIN' ? '/admin' : '/department');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Complete all required fields.');
      return;
    }
    const matched = loginWithEmail(email);
    if (!matched) {
      setError('Official email not recognized. Use one of the demo official accounts on the right.');
      return;
    }
    redirectForRole(matched);
  };

  return (
    <div className="login-page max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Standard Official Login Form */}
        <div className="lg:col-span-6 bg-white rounded-lg border border-[#D8E2DD] p-6">
          <div className="flex items-center gap-3 border-b border-[#E7EFEA] pb-4 mb-5">
            <div className="w-10 h-10 rounded bg-[#EBF5F0] border border-[#C6DFD1] flex items-center justify-center">
              <Lock className="w-5 h-5 text-[#14533F]" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#0F3F30]">{t('Official / Employee Login')}</h2>
              <p className="text-xs text-[#556B62]">
                {t('AWMU Secretariat, Kollam Collectorate & Line Departments')}
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-4 rounded border border-[#E5B2B2] bg-[#FDF1F1] px-3.5 py-2.5 text-xs text-[#8F1D1D] font-medium">
              {t(error)}
            </div>
          )}

          <form noValidate onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-[#243830] mb-1">
                {t('Government Email ID')}
              </label>
              <input
                type="email"
                required
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded border border-[#C6D4CD] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-[#243830] mb-1">
                {t('Password')}
              </label>
              <input
                type="password"
                required
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded border border-[#C6D4CD] px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded bg-[#14533F] hover:bg-[#0F3F30] text-white text-sm font-semibold cursor-pointer"
            >
              {t('Sign In to Official Portal')}
            </button>
          </form>

          <p className="mt-4 text-xs text-[#5B7067] leading-relaxed">
            {t(
              'Authorized personnel only. All grievance assignments, field inspection entries, and Action-Taken Report reviews are logged for audit compliance.',
            )}
          </p>
        </div>

        {/* One-Click Demo Role Access for Live Collectorate Presentation */}
        <div className="lg:col-span-6 bg-white rounded-lg border border-[#D8E2DD] p-6">
          <div className="border-b border-[#E7EFEA] pb-3 mb-4">
            <h3 className="text-base font-bold text-[#0F3F30] flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#14533F]" />
              {t('Quick Demo Access (Presentation Mode)')}
            </h3>
            <p className="text-xs text-[#556B62] mt-1">
              {t(
                'Select a role below to preview the Collectorate AWMU Admin workflow or a Line Department Field Inspector workflow in one click.',
              )}
            </p>
          </div>

          <div className="space-y-3">
            {demoUsers.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => {
                  loginAsUser(u);
                  redirectForRole(u);
                }}
                className="w-full text-left rounded-md border border-[#D4E0DA] hover:border-[#14533F] bg-[#F8FBF9] hover:bg-[#EDF6F1] p-3.5 transition-colors cursor-pointer flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 p-2 rounded bg-white border border-[#D4E0DA] text-[#14533F]">
                    {u.role === 'AWMU_ADMIN' ? (
                      <ShieldCheck className="w-4 h-4" />
                    ) : (
                      <Building2 className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0F3F30]">{t(u.fullName)}</p>
                    <p className="text-xs text-[#4C6158]">{t(u.designation)}</p>
                    <p className="text-[11px] text-[#667C73] mt-0.5">{u.email}</p>
                  </div>
                </div>
                <span className="shrink-0 px-2.5 py-1 rounded text-xs font-semibold bg-[#14533F] text-white">
                  {t('Enter →')}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
