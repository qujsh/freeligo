import { documentText, textDocument, type NoteDocumentNode } from "../../domain/noteDocument";
import type { Note } from "./noteModels";

// Match the editor's tag paths so ordinary prose and links stay in the body.
function isTag(token: string) {
  if (!/^#[^#\s]{1,92}$/u.test(token)) return false;
  const segments = token.slice(1).split("/");
  return segments.length <= 3 &&
    segments.every((segment) => segment.length > 0 && Array.from(segment).length <= 30);
}

export function noteReaderTags(note: Note) {
  const blocks = (note.document ?? textDocument(note.content)).content ?? [];
  const footerTags: string[][] = [];
  let footerStart = blocks.length;
  for (let index = blocks.length - 1; index >= 0; index -= 1) {
    const block = blocks[index];
    if (block.type !== "paragraph" || block.content?.some(
      (inline) => !["text", "hardBreak"].includes(inline.type) ||
        inline.marks?.some((mark) => mark.type === "link"),
    )) break;

    const text = documentText(block).trim();
    if (!text) continue;
    const tokens = text.split(/\s+/u);
    if (!tokens.every(isTag)) break;
    footerTags.unshift(tokens.map((token) => token.slice(1)));
    footerStart = index;
  }

  const body = blocks.slice(0, footerStart);
  const tags = new Map<string, string>();
  for (const tag of [...footerTags.flat(), ...note.tags]) {
    const key = tag.normalize("NFC").toLowerCase();
    if (!tags.has(key)) tags.set(key, tag);
  }
  const document: NoteDocumentNode | undefined = note.document &&
    (footerTags.length ? { ...note.document, content: body } : note.document);
  return {
    document,
    bodyText: footerTags.length ? body.map(documentText).join("").trimEnd() : note.content,
    tags: [...tags.values()],
  };
}
