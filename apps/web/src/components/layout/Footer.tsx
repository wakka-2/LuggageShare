'use client';

import Link from 'next/link';
import { useLanguage } from '@/providers/LanguageProvider';
import { SOCIAL_LINKS } from '@/lib/social';

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-v2-bg border-t border-v2-primary/10">
      {/* pb-24 on phones clears the fixed BottomTabBar */}
      <div className="max-w-6xl mx-auto px-4 pt-12 pb-24 md:pb-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 v2-gradient-primary rounded-2xl flex items-center justify-center shadow-bubble-xs">
                <span className="text-white font-bold text-lg">L</span>
              </div>
              <span className="font-extrabold text-xl text-v2-text">{t('wp.footerBrand')}</span>
            </Link>
            <p className="text-sm text-v2-text-muted">{t('wp.footerTagline')}</p>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-semibold text-v2-text mb-4">{t('wp.footerCompany')}</h3>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/about"
                  className="text-sm text-v2-text-soft hover:text-v2-primary transition-colors"
                >
                  {t('wp.footerAbout')}
                </Link>
              </li>
              <li>
                <Link
                  href="/how-it-works"
                  className="text-sm text-v2-text-soft hover:text-v2-primary transition-colors"
                >
                  {t('wp.footerHowItWorks')}
                </Link>
              </li>
              <li>
                <Link
                  href="/careers"
                  className="text-sm text-v2-text-soft hover:text-v2-primary transition-colors"
                >
                  {t('wp.footerCareers')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold text-v2-text mb-4">{t('wp.support')}</h3>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/help"
                  className="text-sm text-v2-text-soft hover:text-v2-primary transition-colors"
                >
                  {t('wp.footerHelpCenter')}
                </Link>
              </li>
              <li>
                <Link
                  href="/safety"
                  className="text-sm text-v2-text-soft hover:text-v2-primary transition-colors"
                >
                  {t('wp.footerSafety')}
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-sm text-v2-text-soft hover:text-v2-primary transition-colors"
                >
                  {t('wp.footerContactUs')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-semibold text-v2-text mb-4">{t('wp.legal')}</h3>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/terms"
                  className="text-sm text-v2-text-soft hover:text-v2-primary transition-colors"
                >
                  {t('wp.footerTerms')}
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-sm text-v2-text-soft hover:text-v2-primary transition-colors"
                >
                  {t('wp.footerPrivacy')}
                </Link>
              </li>
              <li>
                <Link
                  href="/prohibited-items"
                  className="text-sm text-v2-text-soft hover:text-v2-primary transition-colors"
                >
                  {t('wp.footerProhibitedItems')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-v2-primary/10 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-v2-text-muted">
            {t('wp.footerCopyright', { rights: t('wp.allRightsReserved') })}
          </p>
          <div className="flex gap-3">
            {SOCIAL_LINKS.map((s) => (
              <a
                key={s.href}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${t(s.labelKey)} ${s.handle}`}
                title={`${t(s.labelKey)} ${s.handle}`}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-v2-primary/10 text-v2-primary hover:bg-v2-primary/20 transition-all"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d={s.icon} />
                </svg>
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
