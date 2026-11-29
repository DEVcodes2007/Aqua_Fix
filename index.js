const form = document.getElementById("issue-form");
const issueList = document.getElementById("issue-list");
const formMessage = document.getElementById("form-message");
let issues = [];

try {
  issues = JSON.parse(localStorage.getItem("lpu-water-issues")) || [];
  if (!Array.isArray(issues)) issues = [];
} catch {
  showMessage("Saved reports could not be loaded in this browser.", "error");
}

function showMessage(text, type) {
  formMessage.textContent = text;
  formMessage.className = "message " + type;
}

function saveIssues() {
  try {
    localStorage.setItem("lpu-water-issues", JSON.stringify(issues));
    return true;
  } catch {
    showMessage("Could not save this report. Check browser storage and try again.", "error");
    return false;
  }
}

function updateSummary() {
  document.getElementById("open-count").textContent =
    issues.filter(issue => issue.status === "Open").length;
  document.getElementById("progress-count").textContent =
    issues.filter(issue => issue.status === "In Progress").length;
  document.getElementById("resolved-count").textContent =
    issues.filter(issue => issue.status === "Resolved").length;
}

function renderIssues() {
  const search = document.getElementById("search").value.toLowerCase();
  const category = document.getElementById("category-filter").value;
  const statusFilter = document.getElementById("status-filter").value;
  const visibleIssues = issues.filter(issue => {
    const text = issue.location + " " + issue.category + " " + issue.description;
    return text.toLowerCase().includes(search) &&
      (!category || issue.category === category) &&
      (!statusFilter || issue.status === statusFilter);
  });

  issueList.innerHTML = "";
  if (visibleIssues.length === 0) {
    const emptyMessage = document.createElement("div");
    emptyMessage.className = "empty-state";
    emptyMessage.textContent = issues.length === 0
      ? "No reports yet. Use the form to report the first issue."
      : "No reports match your search or filters.";
    issueList.appendChild(emptyMessage);
  }

  visibleIssues.forEach(issue => {
    const card = document.createElement("article");
    card.className = "issue";

    const top = document.createElement("div");
    top.className = "issue-top";
    const details = document.createElement("div");
    const title = document.createElement("h4");
    title.textContent = issue.location;
    const meta = document.createElement("p");
    meta.className = "issue-meta";
    meta.textContent = `${issue.category} · ${issue.date}` +
      (issue.priority === "Urgent" ? " · Urgent priority" : "");
    details.append(title, meta);

    const status = document.createElement("select");
    status.className = "status-control";
    status.setAttribute("aria-label", "Update status for " + issue.location);
    ["Open", "In Progress", "Resolved"].forEach(statusName => {
      const option = document.createElement("option");
      option.value = statusName;
      option.textContent = statusName;
      option.selected = issue.status === statusName;
      status.appendChild(option);
    });
    status.addEventListener("change", () => {
      issue.status = status.value;
      saveIssues();
      renderIssues();
    });

    const description = document.createElement("p");
    description.className = "issue-description";
    description.textContent = issue.description;
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = issue.priority;

    top.append(details, status);
    card.append(top, description, tag);
    issueList.appendChild(card);
  });

  updateSummary();
}

form.addEventListener("submit", event => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const newIssue = {
    location: form.elements.location.value.trim(),
    category: form.elements.category.value,
    description: form.elements.description.value.trim(),
    priority: form.elements.urgency.value,
    status: "Open",
    date: new Date().toLocaleDateString()
  };

  issues.unshift(newIssue);
  if (!saveIssues()) {
    issues.shift();
    return;
  }

  form.reset();
  showMessage("Report submitted successfully.", "success");
  renderIssues();
});

document.getElementById("search").addEventListener("input", renderIssues);
document.getElementById("category-filter").addEventListener("change", renderIssues);
document.getElementById("status-filter").addEventListener("change", renderIssues);
renderIssues();
