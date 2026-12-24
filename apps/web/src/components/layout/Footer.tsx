'use client';

import Link from 'next/link';
import { useLanguage } from '@/providers/LanguageProvider';

/** Official accounts (see claudedocs/market/TRAVELER_OUTREACH.md). */
const SOCIAL_LINKS = [
  {
    href: 'https://www.tiktok.com/@luggageshare',
    handle: '@luggageshare',
    labelKey: 'wp.footerTikTok',
    icon: 'M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-2.59-2.6c.27 0 .53.04.77.12V9.77a5.73 5.73 0 0 0-.77-.05A5.68 5.68 0 1 0 15.54 15.4V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3a4.3 4.3 0 0 1-3.24-1.48Z',
  },
  {
    href: 'https://www.instagram.com/luggageshare.app/',
    handle: '@luggageshare.app',
    labelKey: 'wp.footerInstagram',
    icon: 'M12 7.2a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6Zm0 7.9a3.1 3.1 0 1 1 0-6.2 3.1 3.1 0 0 1 0 6.2ZM17 5.9a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2ZM12 2c-2.7 0-3.1 0-4.1.06-1.07.05-1.8.22-2.43.47a4.9 4.9 0 0 0-1.77 1.15A4.9 4.9 0 0 0 2.53 5.45C2.28 6.09 2.11 6.82 2.06 7.9 2 8.95 2 9.3 2 12s0 3.05.06 4.1c.05 1.07.22 1.8.47 2.44.26.66.6 1.22 1.15 1.77.55.55 1.11.9 1.77 1.15.64.25 1.37.42 2.44.47C8.95 22 9.3 22 12 22s3.05 0 4.1-.06c1.07-.05 1.8-.22 2.44-.47a4.9 4.9 0 0 0 1.77-1.15c.55-.55.9-1.11 1.15-1.77.25-.64.42-1.37.47-2.44.05-1.05.06-1.4.06-4.1s0-3.05-.06-4.1c-.05-1.07-.22-1.8-.47-2.44a4.9 4.9 0 0 0-1.15-1.77 4.9 4.9 0 0 0-1.77-1.15c-.64-.25-1.37-.42-2.44-.47C15.05 2 14.7 2 12 2Zm0 1.8c2.67 0 2.98 0 4.03.06.97.04 1.5.2 1.86.34.47.18.8.4 1.15.75.35.35.57.68.75 1.15.14.35.3.88.34 1.86.05 1.05.06 1.37.06 4.04s0 2.98-.06 4.03c-.04.97-.2 1.5-.34 1.86-.18.47-.4.8-.75 1.15-.35.35-.68.57-1.15.75-.35.14-.89.3-1.86.34-1.05.05-1.36.06-4.03.06s-2.99 0-4.04-.06c-.97-.04-1.5-.2-1.86-.34a3.1 3.1 0 0 1-1.15-.75 3.1 3.1 0 0 1-.75-1.15c-.14-.35-.3-.89-.34-1.86C3.8 14.98 3.8 14.67 3.8 12s0-2.99.06-4.04c.04-.97.2-1.5.34-1.86.18-.47.4-.8.75-1.15.35-.35.68-.57 1.15-.75.35-.14.89-.3 1.86-.34C9.01 3.81 9.33 3.8 12 3.8Z',
  },
  {
    href: 'https://x.com/LuggageShareSA',
    handle: '@LuggageShareSA',
    labelKey: 'wp.footerX',
    icon: 'M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.18h1.7L7.4 4.73H5.58l11.09 14.45Z',
  },
] as const;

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
