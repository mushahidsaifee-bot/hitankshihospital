import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'Care n Cure Hospital, Mira Road East | Open 24 Hours',
  description:
    'Care n Cure Hospital in Shanti Park, Mira Road East, near Don Bosco School. Open 24 hours. Call 091674 61211 or request an appointment online.',
  openGraph: {
    title: 'Care n Cure Hospital, Mira Road East | Open 24 Hours',
    description:
      'Care n Cure Hospital in Shanti Park, Mira Road East, near Don Bosco School. Open 24 hours.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Care n Cure Hospital, Mira Road East | Open 24 Hours',
    description:
      'Care n Cure Hospital in Shanti Park, Mira Road East, near Don Bosco School. Open 24 hours.',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
