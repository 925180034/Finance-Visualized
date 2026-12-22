import { redirect } from "next/navigation";
import { getLibrary } from "../library";

export default function Home() {
  redirect(`/learn/${getLibrary().start}`);
}
