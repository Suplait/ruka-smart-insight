/** HTML as tagged templates: every value is escaped unless it is already HTML. */
const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const escape = (value) => String(value).replace(/[&<>"']/g, (character) => ENTITIES[character]);

class Html {
  constructor(value) {
    this.value = value;
  }
  toString() {
    return this.value;
  }
}

/** Marks a string this code built as HTML. Never call it with a value that comes from ODEPA. */
export const raw = (value) => new Html(String(value));
const print = (value) => {
  if (value === null || value === undefined || value === false || value === true) return "";
  if (value instanceof Html) return value.value;
  if (Array.isArray(value)) return value.map(print).join("");
  return escape(value);
};
export const html = (strings, ...values) => raw(strings.reduce((out, text, index) => out + text + (index < values.length ? print(values[index]) : ""), ""));

/** JSON inside a <script>: no «<» can close the tag or open a comment. */
export const json = (value) => raw(JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029"));
/** Drops the indentation of the templates. Text keeps its spaces. */
export const compact = (value) => String(value).replace(/>\s*\n\s*</g, "><").replace(/\n\s+/g, " ");
