
'use client'
import React from 'react';
import Link from "next/link";
import Image from 'next/image';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '~/components/ui/button';
import { LocaleSwitcher } from './LocaleSwitcher';
import { useTranslations } from 'next-intl';

const Header = () => {
  const { setTheme, theme } = useTheme();
  const t = useTranslations('Header');
  return (
    <header className="bg-primary text-primary-foreground sticky top-0 z-50">
      <div className="bg-tahiti max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/asset/img/logo_en.png" // <-- 替换成你的图片链接
            alt="Global University Compass Logo"
            width={120}
            height={28}
          />
          <span className="text-xl font-bold">{t('site_title')}</span>
        </Link>

        <nav className='flex gap-4'>
          <LocaleSwitcher />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            aria-label="Toggle theme"
          >
            <Sun className="h-6 w-6 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-6 w-6 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>
        </nav>
      </div>
    </header>
  );
};

export default Header;
