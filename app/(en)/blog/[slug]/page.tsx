import { DocPage, docMeta } from "@/components/pages";
import { docs } from "@/lib/content";
type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => docs("blog", "en").map((d) => ({ slug: d.slug }));
export const generateMetadata = async ({ params }: P) => docMeta("en", "blog", (await params).slug);
export default async function Page({ params }: P) { return <DocPage lang="en" kind="blog" slug={(await params).slug} />; }
