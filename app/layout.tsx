import type { Metadata } from 'next';
// @ts-expect-error css import
import './globals.css';

export const metadata: Metadata = {
  title: 'Zoller Fitness',
  description: 'Train smart. Track everything.',
  viewport: 'width=device-width, initial-scale=1',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="app-shell">
          {children}
        </div>
      </body>
    </html>
  );
}
