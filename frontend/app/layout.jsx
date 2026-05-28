import './globals.css';

export const metadata = {
  title: 'AI Operating System',
  description: 'An intelligent productivity and workflow platform.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
