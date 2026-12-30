import { DocPage, docMeta } from "@/components/pages";
import { docs } from "@/lib/content";
type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => docs("guides", "es").map((d) => ({ slug: d.slug }));
export const generateMetadata = async ({ params }: P) => docMeta("es", "guides", (await params).slug);
export default async function Page({ params }: P) { return <DocPage lang="es" kind="guides" slug={(await params).slug} />; }
