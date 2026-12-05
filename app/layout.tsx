import './globals.css';
import { Montserrat } from 'next/font/google';

const montserrat = Montserrat({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-montserrat',
});

export const metadata = {
  title: 'POWER2GO — Renewable Energy',
  description: 'Connected renewable energy solutions for homes, businesses, and installers.',
};

export default function RootLayout({ children }) {
  return <html lang="en"><body className={montserrat.variable}>{children}</body></html>;
}
