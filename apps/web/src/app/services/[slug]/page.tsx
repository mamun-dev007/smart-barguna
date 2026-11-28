import ModulePage, { generateSectionParams } from "../../../components/ModulePage";

export const dynamicParams = false;

export function generateStaticParams() {
  return generateSectionParams("/services");
}

export default async function ServicesSectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ModulePage href={`/services/${slug}`} />;
}
