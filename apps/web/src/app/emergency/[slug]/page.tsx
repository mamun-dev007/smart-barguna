import ModulePage, { generateSectionParams } from "../../../components/ModulePage";

export const dynamicParams = false;

export function generateStaticParams() {
  return generateSectionParams("/emergency");
}

export default async function EmergencySectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ModulePage href={`/emergency/${slug}`} />;
}
