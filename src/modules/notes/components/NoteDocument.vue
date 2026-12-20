<script lang="ts">
import { defineComponent, h, type PropType, type VNodeChild } from "vue";
import type { NoteDocumentNode } from "../../../domain/noteDocument";
const palette: Record<string, string> = {
  red: "#ffd9d9",
  orange: "#ffe6c7",
  yellow: "#fff4ab",
  green: "#ddedcf",
  blue: "#d9eaff",
  purple: "#ecdfff",
  gray: "#e8e8e8",
};
/** 结构化正文逐节点渲染，文本始终转义；只放行安全链接，不执行HTML。 */
export default defineComponent({
  props: {
    document: { type: Object as PropType<NoteDocumentNode>, required: true },
  },
  setup(props) {
    function render(node: NoteDocumentNode): VNodeChild {
      if (node.type === "text") {
        let value: VNodeChild = node.text || "";
        for (const mark of node.marks || []) {
          if (mark.type === "bold") value = h("strong", {}, value);
          if (mark.type === "italic") value = h("em", {}, value);
          if (mark.type === "highlight")
            value = h(
              "mark",
              {
                style: {
                  background:
                    palette[String(mark.attrs?.color)] || palette.orange,
                },
              },
              value,
            );
          if (
            mark.type === "link" &&
            /^(https?:\/\/|mailto:)/i.test(String(mark.attrs?.href))
          )
            value = h(
              "a",
              {
                href: String(mark.attrs?.href),
                target: "_blank",
                rel: "noopener noreferrer",
              },
              value,
            );
        }
        return value;
      }
      if (node.type === "hardBreak") return h("br");
      const tags: Record<string, string> = {
        doc: "div",
        paragraph: "p",
        bulletList: "ul",
        orderedList: "ol",
        listItem: "li",
      };
      const start = node.attrs?.start;
      return h(
        tags[node.type] || "span",
        node.type === "orderedList" && Number.isInteger(start)
          ? { start: Number(start) }
          : {},
        (node.content || []).map(render),
      );
    }
    return () => h("div", { class: "note-document" }, [render(props.document)]);
  },
});
</script>
<style>
.note-document {
  font-size: var(--note-reading-size, 17px);
  line-height: 1.8;
  overflow-wrap: anywhere;
  color: inherit;
}
.note-document p {
  margin: 0 0 14px;
  min-height: 1em;
  white-space: pre-wrap;
}
.note-document p:last-child {
  margin-bottom: 0;
}
.note-document ul,
.note-document ol {
  padding-left: 24px;
  margin: 12px 0;
}
.note-document ul {
  list-style: disc;
}
.note-document ol {
  list-style: decimal;
}
.note-document li p {
  margin-bottom: 4px;
}
.note-document strong {
  font-weight: 600;
}
.note-document a {
  color: var(--note-reading-link, #4268f6);
  text-decoration: none;
  text-underline-offset: 0.15em;
}
.note-document a:is(:hover, :focus-visible) {
  text-decoration-line: underline;
}
.note-document a:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
  border-radius: 2px;
}
.note-document mark {
  color: inherit;
  padding: 1px 2px;
  border-radius: 3px;
}
</style>
