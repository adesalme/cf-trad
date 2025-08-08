import type { Metadata } from 'next';
import './global.css';

export const metadata: Metadata = {
  title: 'Translation Manager',
  description: 'A simple and efficient translation management tool',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
