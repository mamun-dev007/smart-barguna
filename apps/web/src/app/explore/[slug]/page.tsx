import ModulePage, { generateSectionParams } from "../../../components/ModulePage";

export const dynamicParams = false;

export function generateStaticParams() {
  return generateSectionParams("/explore");
}

export default async function ExploreSectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ModulePage href={`/explore/${slug}`} />;
}
