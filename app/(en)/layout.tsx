import { RootShell, siteMeta } from "@/components/shell";
export const metadata = siteMeta("en");
export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootShell lang="en">{children}</RootShell>;
}
