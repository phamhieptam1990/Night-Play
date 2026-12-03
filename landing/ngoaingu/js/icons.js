/* Icon SVG 3D mềm (sinh bởi scripts/ngoaingu/gen-icons.js -> assets/icons/). Dùng thay emoji: icon("food", 28). */
export function icon(name, size, cls) {
  const i = document.createElement("img");
  i.src = "/ngoaingu/assets/icons/" + name + ".svg";
  i.alt = "";
  i.width = i.height = size || 24;
  i.className = "ic" + (cls ? " " + cls : "");
  i.decoding = "async";
  i.setAttribute("aria-hidden", "true");
  return i;
}
