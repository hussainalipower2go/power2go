import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin Portal — Power2Go',
  description: 'Power2Go workspace for managing energy projects, enquiries, and products.',
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
