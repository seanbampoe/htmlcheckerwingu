const DEFAULT_STARTER_HTML = `<h2>My Study Checklist</h2>
<p>Complete the missing elements below:</p>

<ul>
  <li>Review HTML tags</li>
</ul>

<a href="https://example.com">Open reference page</a>
`;

const DEFAULT_RULES = [
  {
    type: "selector",
    selector: "h1, h2",
    message: "Include a main or section heading (<h1> or <h2>).",
    hint: "Add an <h2> heading with clear text so the page has a visible title."
  },
  {
    type: "minCount",
    selector: "ul li, ol li",
    count: 2,
    message: "Include at least 2 list items inside a list.",
    hint: "Add another <li> item inside your <ul> or <ol> element."
  },
  {
    type: "attributeNotEmpty",
    selector: "a",
    attr: "href",
    message: "Include a link (<a>) with a non-empty href attribute.",
    hint: "Check that your <a> tag has href=\"...\" with a valid web address or anchor."
  }
];

const previewFrame = document.getElementById("preview-frame");
const codeEditor = document.getElementById("code-editor");
const lineNumbers = document.getElementById("line-numbers");
const resetBtn = document.getElementById("reset-btn");
const checkBtn = document.getElementById("check-btn");
const feedbackBox = document.getElementById("feedback-box");
const feedbackList = document.getElementById("feedback-list");
const feedbackSummary = document.getElementById("feedback-summary");

function parseQueryConfig() {
  const params = new URLSearchParams(window.location.search);
  const starter = params.get("starter");
  const rulesParam = params.get("rules");

  let rules = DEFAULT_RULES;
  if (rulesParam) {
    try {
      const parsed = JSON.parse(rulesParam);
      if (Array.isArray(parsed) && parsed.length > 0) {
        rules = parsed;
      }
    } catch {
      // Keep default rules if JSON in URL is malformed
    }
  }

  return {
    starter: starter !== null ? starter : DEFAULT_STARTER_HTML,
    rules
  };
}

const config = parseQueryConfig();

function updateLineNumbers() {
  const lineCount = codeEditor.value.split("\n").length;
  const numbers = [];
  for (let i = 1; i <= lineCount; i++) {
    numbers.push(i);
  }
  lineNumbers.innerHTML = numbers.join("<br>");
}

function updatePreview(htmlCode) {
  previewFrame.srcdoc = htmlCode;
}

function evaluateRule(doc, rule) {
  switch (rule.type) {
    case "selector": {
      const found = doc.querySelector(rule.selector);
      return {
        passed: Boolean(found),
        message: rule.message,
        hint: rule.hint || `Look for elements matching ${rule.selector}.`
      };
    }

    case "minCount": {
      const required = Number(rule.count) || 1;
      const matches = doc.querySelectorAll(rule.selector);
      return {
        passed: matches.length >= required,
        message: rule.message,
        hint:
          rule.hint ||
          `Found ${matches.length} matching item(s); you need at least ${required}.`
      };
    }

    case "attributeNotEmpty": {
      const elements = Array.from(doc.querySelectorAll(rule.selector));
      const valid = elements.some((el) => {
        const val = el.getAttribute(rule.attr);
        return typeof val === "string" && val.trim().length > 0;
      });
      return {
        passed: valid,
        message: rule.message,
        hint:
          rule.hint ||
          `Ensure at least one ${rule.selector} element sets a non-empty ${rule.attr} attribute.`
      };
    }

    case "textContains": {
      const text = (doc.body ? doc.body.textContent : "") || "";
      const needle = String(rule.value || "").toLowerCase();
      const passed = needle.length > 0 && text.toLowerCase().includes(needle);
      return {
        passed,
        message: rule.message,
        hint: rule.hint || `Check that your visible page text includes "${rule.value}".`
      };
    }

    default:
      return {
        passed: false,
        message: rule.message || "Unknown rule type",
        hint: "Check the rule configuration."
      };
  }
}

function runCodeCheck() {
  const htmlCode = codeEditor.value;
  updatePreview(htmlCode);

  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlCode, "text/html");

  const results = config.rules.map((rule) => evaluateRule(doc, rule));
  const passedCount = results.filter((r) => r.passed).length;
  const totalCount = results.length;

  feedbackBox.classList.remove("hidden");
  feedbackSummary.textContent =
    passedCount === totalCount
      ? `All ${totalCount} checks passed.`
      : `${passedCount} of ${totalCount} checks passed.`;

  feedbackList.innerHTML = "";
  results.forEach((res) => {
    const li = document.createElement("li");
    li.className = `feedback-item ${res.passed ? "pass" : "fail"}`;

    const statusLabel = res.passed ? "Pass" : "Needs fix";
    const detail = res.passed ? "" : ` Hint: ${res.hint}`;
    li.textContent = `[${statusLabel}] ${res.message}${detail}`;
    feedbackList.appendChild(li);
  });
}

function init() {
  codeEditor.value = config.starter;
  updateLineNumbers();
  updatePreview(config.starter);

  codeEditor.addEventListener("input", () => {
    updateLineNumbers();
    updatePreview(codeEditor.value);
  });

  codeEditor.addEventListener("scroll", () => {
    lineNumbers.scrollTop = codeEditor.scrollTop;
  });

  // Allow Tab key to insert 2 spaces inside the sandbox
  codeEditor.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const start = codeEditor.selectionStart;
      const end = codeEditor.selectionEnd;
      codeEditor.value =
        codeEditor.value.substring(0, start) + "  " + codeEditor.value.substring(end);
      codeEditor.selectionStart = codeEditor.selectionEnd = start + 2;
      updateLineNumbers();
      updatePreview(codeEditor.value);
    }
  });

  checkBtn.addEventListener("click", runCodeCheck);

  resetBtn.addEventListener("click", () => {
    codeEditor.value = config.starter;
    updateLineNumbers();
    updatePreview(config.starter);
    feedbackList.innerHTML = "";
    feedbackSummary.textContent = "";
    feedbackBox.classList.add("hidden");
  });
}

init();