"use client";

import * as React from "react";
import { useLocale, useTranslations } from 'next-intl';
import { Languages } from "lucide-react"; // 重新引入图标
import { AnimatePresence, motion } from "framer-motion";
import { locales, type Locale } from "~/i18n/config";
import { Button } from "~/components/ui/button";
import { setUserLocale, } from '~/server/locale';

export function LocaleSwitcher() {
  const [isPending, startTransition] = React.useTransition();
  const t = useTranslations('LocaleSwitcher');
  const locale = useLocale() as Locale;

  const handleToggle = () => {
    const currentLocaleIndex = locales.indexOf(locale);
    const nextLocale = locales[(currentLocaleIndex + 1) % locales.length];
    startTransition(() => {
      setUserLocale(nextLocale as Locale);
    });
  };

  return (
    <Button
      variant="outline"
      // 调整尺寸以容纳图标和文字
      size="default"
      className="bg-primary text-primary-foreground sticky top-0 z-50 border-0 overflow-hidden px-3"
      onClick={handleToggle}
      disabled={isPending}
      aria-label={t('toggle')}
    >
      <div className="flex items-center gap-2">
        {/* 1. 保留语言图标作为功能的视觉锚点 */}
        <Languages className="h-5 w-5" />

        {/* 2. 使用动画切换语言文本 */}
        <div className="relative h-5 w-12 flex items-center justify-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={locale}
              initial={{ y: -15, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 15, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute font-semibold text-sm"
            >
              {t(locale.toLowerCase())}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>
    </Button>
  );
}