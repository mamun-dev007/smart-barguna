import ModulePage, { generateSectionParams } from "../../../components/ModulePage";

export const dynamicParams = false;

export function generateStaticParams() {
  return generateSectionParams("/news");
}

export default async function NewsSectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ModulePage href={`/news/${slug}`} />;
}
