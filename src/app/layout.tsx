import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../styles.css';

// Next uses this metadata for the browser tab and page description.
export const metadata: Metadata = {
  title: 'Meal planner',
  description: 'Plan a week of meals and build the grocery list from the recipes.',
};

// This shared layout wraps every route in the app's HTML document.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
