import ModulePage, { generateSectionParams } from "../../../components/ModulePage";

export const dynamicParams = false;

export function generateStaticParams() {
  return generateSectionParams("/about");
}

export default async function AboutSectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ModulePage href={`/about/${slug}`} />;
}
