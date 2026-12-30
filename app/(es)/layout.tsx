import { RootShell, siteMeta } from "@/components/shell";
export const metadata = siteMeta("es");
export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootShell lang="es">{children}</RootShell>;
}
