// Buzzword Meter: counts corporate buzzwords on Lever job postings.
// Direction: highlight every buzzword on the page and show a breakdown
// so you can see which buzzwords this posting leans on most.

const BUZZWORDS = [
  "synergy",
  "fast-paced",
  "rockstar",
  "ninja",
  "self-starter",
  "go-getter",
  "disrupt",
  "disruptive",
  "innovative",
  "passionate",
  "dynamic",
  "leverage",
  "scalable",
  "cutting-edge",
  "best-in-class",
  "world-class",
  "game-changer",
  "move the needle",
  "wear many hats",
  "thought leader",
  "results-driven",
  "detail-oriented",
  "team player",
  "hit the ground running",
  "proactive",
  "ownership",
  "growth mindset",
  "mission-driven",
  "ecosystem",
  "stakeholders",
];

function escapeRegex(word) {
  return word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// One regex that matches any buzzword as a whole word, case-insensitive.
const pattern = new RegExp(
  "\\b(" + BUZZWORDS.map(escapeRegex).join("|") + ")\\b",
  "gi"
);

const counts = {};

// Walk every text node on the page and wrap buzzwords in a <mark>.
function highlightBuzzwords(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (parent.closest("script, style, noscript, .buzzword-meter")) {
        return NodeFilter.FILTER_REJECT;
      }
      pattern.lastIndex = 0;
      return pattern.test(node.nodeValue)
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT;
    },
  });

  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);

  for (const node of textNodes) {
    const text = node.nodeValue;
    const fragment = document.createDocumentFragment();
    let lastIndex = 0;
    pattern.lastIndex = 0;
    let match;

    while ((match = pattern.exec(text)) !== null) {
      const word = match[0].toLowerCase();
      counts[word] = (counts[word] || 0) + 1;

      fragment.appendChild(
        document.createTextNode(text.slice(lastIndex, match.index))
      );
      const mark = document.createElement("mark");
      mark.className = "buzzword-highlight";
      mark.textContent = match[0];
      mark.title = "Buzzword: " + word;
      fragment.appendChild(mark);
      lastIndex = match.index + match[0].length;
    }

    fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
    node.parentNode.replaceChild(fragment, node);
  }
}

function getRating(total) {
  if (total === 0) return "Refreshingly plain";
  if (total <= 3) return "A little buzzy";
  if (total <= 7) return "Pretty buzzy";
  return "Buzzword overload!";
}

function showMeter() {
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0);

  const box = document.createElement("div");
  box.className = "buzzword-meter";

  const title = document.createElement("strong");
  title.textContent = "Buzzword Meter: " + total;
  box.appendChild(title);

  const rating = document.createElement("div");
  rating.className = "buzzword-rating";
  rating.textContent = getRating(total);
  box.appendChild(rating);

  // Top buzzwords, most used first.
  const list = document.createElement("ul");
  Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .forEach(([word, n]) => {
      const item = document.createElement("li");
      item.textContent = word + " × " + n;
      list.appendChild(item);
    });
  box.appendChild(list);

  // Click the box to collapse or expand the list.
  box.addEventListener("click", () => box.classList.toggle("collapsed"));

  document.body.appendChild(box);
}

highlightBuzzwords(document.body);
showMeter();
