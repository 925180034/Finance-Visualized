import { type LabId, tools } from "@finance-visualized/knowledge/lab";
import { LabPage } from "../workspace";

type Props = { params: Promise<{ tool: LabId }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(tools).map((tool) => ({ tool }));
}
export async function generateMetadata({ params }: Props) {
  return { title: tools[(await params).tool].title };
}
export default async function Page({ params }: Props) {
  return <LabPage id={(await params).tool} />;
}
