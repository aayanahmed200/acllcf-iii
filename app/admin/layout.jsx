export const metadata = {
  title: 'Staff Workspace',
  robots: { index: false, follow: false },
  alternates: { canonical: '/admin' }
};

export default function AdminLayout({ children }) {
  return children;
}
