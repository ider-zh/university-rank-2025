"use client";

import * as React from "react";
import { useLocale, useTranslations } from 'next-intl';
import { Languages, } from "lucide-react"; // 重新引入图标
import { AnimatePresence, motion } from "framer-motion";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "~/components/ui/select"

import { locales, type Locale } from "~/i18n/config";
import { Button } from "~/components/ui/button";

import { usePathname, useRouter } from '~/i18n/navigation';
import { useParams, useSearchParams } from "next/navigation";

export function LocaleSwitcher() {
  const t = useTranslations('LocaleSwitcher');
  const pathname = usePathname();
  const params = useParams();

  const router = useRouter();


  const [isPending, startTransition] = React.useTransition();
  const locale = useLocale() as Locale;

  const handleToggle = () => {

    const currentLocaleIndex = locales.indexOf(locale);
    const nextLocale = locales[(currentLocaleIndex + 1) % locales.length];
    // startTransition(() => {
    //   setUserLocale(nextLocale as Locale);
    // });
    startTransition(() => {
      router.replace(
        // @ts-expect-error -- TypeScript will validate that only known `params`
        // are used in combination with a given `pathname`. Since the two will
        // always match for the current route, we can skip runtime checks.
        { pathname, params },
        { locale: nextLocale }
      );
    })

  }
  const onSelectChange = (nextLocale: string) => {
    startTransition(() => {
      // 导航到相同的路径，但使用新的 locale
      // next-intl 会处理 URL 的更新和 Cookie 的设置
      router.replace(pathname, { locale: nextLocale });
    });
  };
  return (

    <Select defaultValue={locale} onValueChange={onSelectChange}>
      <SelectTrigger size="default" className="border-none bg-transparent w-10 hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50">
        <Languages className="h-6 w-6 mx-auto transition-colors hover:text-primary-foreground ease-in-out" />
      </SelectTrigger>
      <SelectContent className="rounded-md">
        <SelectItem value="en">English</SelectItem>
        <SelectItem value="zh">中文</SelectItem>
      </SelectContent>
    </Select >
  );
}