import { type ModelId, models } from "@finance-visualized/knowledge/models";
import { LabPage } from "../workspace";

type Props = { params: Promise<{ tool: ModelId }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(models).map((tool) => ({ tool }));
}
export async function generateMetadata({ params }: Props) {
  return { title: models[(await params).tool].title };
}
export default async function Page({ params }: Props) {
  return <LabPage id={(await params).tool} />;
}
