const DEFAULT_STARTER_HTML = `<h2>My Study Checklist</h2>
<p>Complete the missing elements below:</p>

<ul>
  <li>Review HTML tags</li>
</ul>

<a href="https://example.com">Open reference page</a>
`;

// Default rules used when no ?rules=... query parameter is supplied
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

const titleEl = document.getElementById("challenge-title");
const promptEl = document.getElementById("challenge-prompt");
const previewFrame = document.getElementById("preview-frame");
const codeEditor = document.getElementById("code-editor");
const resetBtn = document.getElementById("reset-btn");
const checkBtn = document.getElementById("check-btn");
const feedbackList = document.getElementById("feedback-list");
const feedbackSummary = document.getElementById("feedback-summary");
const scoreBadge = document.getElementById("score-badge");

function parseQueryConfig() {
  const params = new URLSearchParams(window.location.search);
  const title = params.get("title");
  const prompt = params.get("prompt");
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
    title: title || "HTML Practical Sandbox",
    prompt:
      prompt ||
      "Build your HTML in the sandbox below, watch the live preview above, and click Check My Code to test your markup.",
    starter: starter !== null ? starter : DEFAULT_STARTER_HTML,
    rules
  };
}

const config = parseQueryConfig();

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

  scoreBadge.textContent = `${passedCount} / ${totalCount} checks passed`;
  feedbackSummary.textContent =
    passedCount === totalCount
      ? "All checks passed. Ready to submit."
      : `${totalCount - passedCount} check(s) need attention.`;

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
  titleEl.textContent = config.title;
  promptEl.textContent = config.prompt;
  codeEditor.value = config.starter;
  updatePreview(config.starter);
  scoreBadge.textContent = `0 / ${config.rules.length} checks passed`;

  codeEditor.addEventListener("input", () => {
    updatePreview(codeEditor.value);
  });

  checkBtn.addEventListener("click", runCodeCheck);

  resetBtn.addEventListener("click", () => {
    codeEditor.value = config.starter;
    updatePreview(config.starter);
    feedbackList.innerHTML = "";
    feedbackSummary.textContent = 'Click "Check My Code" to run checks.';
    scoreBadge.textContent = `0 / ${config.rules.length} checks passed`;
  });
}

init();