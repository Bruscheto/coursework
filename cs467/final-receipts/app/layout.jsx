import './globals.css';

export const metadata = {
  title: 'Receipts | Task board',
  description: 'Keep track of the work behind your group project.'
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
