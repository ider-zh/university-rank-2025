'use client';

import { ThemeProvider } from "../ThemeProvider";
import { Toaster as Sonner } from "~/components/ui/sonner";
import { TooltipProvider } from "~/components/ui/tooltip";
import AnimatedLayout from './AnimatedLayout';
import Header from "./Header";
import Footer from "./Footer";
import { CompareProvider } from "~/app/context/CompareContext";



export default function ClientProviders({
    children,
}: {
    children: React.ReactNode;
}) {


    return (
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <TooltipProvider>
                <Sonner />
                <AnimatedLayout>
                    <CompareProvider>
                        <Header />
                        {children}
                        <Footer />
                    </CompareProvider>
                </AnimatedLayout>
            </TooltipProvider>
        </ThemeProvider>
    );
}