import "~/styles/globals.css";
import type { Metadata } from "next";
import { Geist, Inter, Playfair_Display } from "next/font/google";
import { TRPCReactProvider } from "~/trpc/react";
import ClientProviders from "~/app/_components/layout/ClientProviders";
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import { routing } from '~/i18n/routing';

export const metadata: Metadata = {
    title: "2025世界大学排名",
    description: "全球大学综合排名系统",
    icons: [{ rel: "icon", url: "/favicon.ico" }],
    referrer: "no-referrer",
};

const geist = Geist({
    subsets: ["latin"],
    variable: "--font-geist-sans",
});
// 配置 'Playfair Display' 字体
const playfair = Playfair_Display({
    subsets: ["latin"],
    weight: ["400", "700", "900"], // 根据需要选择字重
    style: ["normal", "italic"],   // 根据需要选择样式
    variable: "--font-playfair", // 关键：为 Playfair Display 定义 CSS 变量
});

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
});

export default async function RootLayout({
    children, params
}: Readonly<{ children: React.ReactNode, params: Promise<{ locale: string }>; }>) {

    const { locale } = await params;
    if (!hasLocale(routing.locales, locale)) {
        notFound();
    }

    return (
        <html lang="en" className={`${playfair.variable} ${inter.variable} ${geist.variable}`} suppressHydrationWarning>
            <body className="min-h-screen flex flex-col">
                <NextIntlClientProvider>
                    <TRPCReactProvider>
                        <ClientProviders>
                            {children}
                        </ClientProviders>
                    </TRPCReactProvider>
                </NextIntlClientProvider>
            </body>
        </html>
    );
}
