// The page itself is a client component and cannot export metadata. Keep an explicit
// noindex here as well as the app-wide unlisted policy.
export const metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
