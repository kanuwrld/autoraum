// Keep the provider parsers on the HTML5 tree used by Cheerio, with current selector APIs.
import { parse } from "parse5";
import { adapter } from "parse5-htmlparser2-tree-adapter";
import { selectAll } from "css-select";
import { textContent } from "domutils";
import { isTag, type Element } from "domhandler";

class Selection {
  constructor(private readonly nodes: Element[]) {}

  get length() {
    return this.nodes.length;
  }

  toArray() {
    return this.nodes.slice();
  }

  each(visit: (index: number, element: Element) => void) {
    this.nodes.forEach((element, index) => visit(index, element));
    return this;
  }

  first() {
    return new Selection(this.nodes.slice(0, 1));
  }

  attr(name: string) {
    return this.nodes[0]?.attribs[name];
  }

  text() {
    return this.nodes.map((node) => textContent(node)).join("");
  }

  find(selector: string) {
    return new Selection(selectAll(selector, this.nodes.flatMap((node) => node.children)));
  }

  parent() {
    return new Selection([...new Set(this.nodes.flatMap((node) =>
      node.parent && isTag(node.parent) ? [node.parent] : []))]);
  }
}

export function load(html: string) {
  const root = parse(html, { treeAdapter: adapter });
  return (input: string | Element) =>
    new Selection(typeof input === "string" ? selectAll(input, root.children) : [input]);
}
