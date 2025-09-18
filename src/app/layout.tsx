import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';
import { Inter, Playfair_Display } from 'next/font/google';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair-display',
});

export const metadata: Metadata = {
  title: 'The Lunchtime Launch | Business Plan Generator for Startups',
  description: 'Generate a professional business plan for your new SaaS, product, or service idea. The Lunchtime Launch helps aspiring founders and entrepreneurs create a pitch-ready plan in under an hour.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={cn(
          'min-h-screen bg-background font-sans antialiased flex flex-col',
          inter.variable,
          playfairDisplay.variable
        )}
      >
        <main className="flex-1">{children}</main>
        <footer className="bg-accent text-accent-foreground p-4 text-center text-sm">
          <a href="https://www.motionandstill.com" target="_blank" rel="noopener noreferrer" className="hover:underline">
            www.motionandstill.com
          </a> - We help you get your business launched.
        </footer>
        <Toaster />
      </body>
    </html>
  );
}
