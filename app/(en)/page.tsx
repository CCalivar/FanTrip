import { Home } from "@/components/pages";
import { alternates } from "@/components/shell";
export const revalidate = 3600;
export const metadata = { alternates: alternates("en", "home") };
export default function P() { return <Home lang="en" />; }
