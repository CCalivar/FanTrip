import { League, leagueMeta } from "@/components/pages";
type P = { params: Promise<{ slug: string }> };
export const revalidate = 3600;
export const generateStaticParams = async () => []; // rendered on first visit, then cached: keeps us under the API's 10 calls/minute
export const generateMetadata = async ({ params }: P) => leagueMeta("es", (await params).slug);
export default async function Page({ params }: P) { return <League lang="es" slug={(await params).slug} />; }
