// The real root layout with <html> lives in app/[locale]/layout.tsx.
// This one only passes children through.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return children;
}
