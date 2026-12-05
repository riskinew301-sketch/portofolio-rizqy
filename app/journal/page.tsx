import type { Metadata } from "next";
import { siteContent } from "@/data/content";
import { JournalArchive } from "./JournalArchive";

export const metadata: Metadata = {
  title: "Catatan & Eksplorasi — Journal | Rizqy Naufal Pradana",
  description:
    "Catatan individu Rizqy Naufal Pradana tentang gagasan Laba Pintar, rancangan riset MobileNetV3 dan CLAHE, serta simulasi jaringan VLAN.",
};

export default function JournalPage() {
  return (
    <JournalArchive
      articles={siteContent.journalArticles}
      author={siteContent.profile.name}
    />
  );
}
