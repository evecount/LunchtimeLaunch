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
  title: 'Business Plan Generator',
  description: 'Generate a business plan for your direct sales venture.',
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
        <footer className="bg-secondary text-secondary-foreground p-4 text-center text-sm">
          Brought to you by Motion and Still - We help you get your app to
          market
        </footer>
        <Toaster />
      </body>
    </html>
  );
}
