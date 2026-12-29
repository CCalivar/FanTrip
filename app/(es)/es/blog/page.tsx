import { DocList, listMeta } from "@/components/pages";
export const revalidate = 3600;
export const metadata = listMeta("es", "blog");
export default function P() { return <DocList lang="es" kind="blog" />; }
