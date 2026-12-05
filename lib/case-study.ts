export type CaseStudyBlock =
  | { type: "paragraph"; text: string }
  | { type: "ordered-list"; items: string[]; start: number }
  | { type: "unordered-list"; items: string[] };

export interface CaseStudySection {
  title: string;
  blocks: CaseStudyBlock[];
}

// Interpret only the existing section/list notation; content stays plain text, never HTML.
export function parseCaseStudySections(description: string): CaseStudySection[] {
  const sections: CaseStudySection[] = [];
  let section: CaseStudySection = { title: "Tentang Proyek", blocks: [] };
  let block: CaseStudyBlock | undefined;

  for (const rawLine of description.replace(/\r\n?/g, "\n").split("\n")) {
    const line = rawLine.trim();
    const heading = line.match(/^\[([^\]]+)\]$/);

    if (heading) {
      if (section.blocks.length > 0) sections.push(section);
      section = { title: heading[1].trim(), blocks: [] };
      block = undefined;
      continue;
    }

    if (!line) {
      block = undefined;
      continue;
    }

    const ordered = line.match(/^(\d+)\.\s+(.+)$/);
    const unordered = line.match(/^•\s+(.+)$/);

    if (ordered) {
      const number = Number(ordered[1]);
      if (block?.type === "ordered-list" && number === block.start + block.items.length) {
        block.items.push(ordered[2]);
      } else {
        block = { type: "ordered-list", items: [ordered[2]], start: number };
        section.blocks.push(block);
      }
    } else if (unordered) {
      if (block?.type === "unordered-list") {
        block.items.push(unordered[1]);
      } else {
        block = { type: "unordered-list", items: [unordered[1]] };
        section.blocks.push(block);
      }
    } else if (block?.type === "paragraph") {
      block.text += `\n${line}`;
    } else {
      block = { type: "paragraph", text: line };
      section.blocks.push(block);
    }
  }

  if (section.blocks.length > 0) sections.push(section);
  return sections;
}
