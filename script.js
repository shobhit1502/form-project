const form = document.getElementById("regForm");
const result = document.getElementById("result");

function setError(input, message) {
  const error = input.closest(".field").querySelector(".error");
  if (error) error.textContent = message;
  input.classList.toggle("invalid", Boolean(message));
}

// Each rule returns an error message, or "" when valid.
const rules = {
  firstName: (v) => (v.trim().length < 2 ? "Enter your first name." : ""),
  lastName: (v) => (v.trim().length < 1 ? "Enter your last name." : ""),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Enter a valid email."),
  phone: (v) => (/^\+?[\d\s()-]{7,16}$/.test(v.trim()) ? "" : "Enter a valid phone number."),
  dob: (v) => {
    if (!v) return "Select your date of birth.";
    const d = new Date(v), now = new Date();
    if (d > now) return "Date can't be in the future.";
    const age = (now - d) / (365.25 * 24 * 3600 * 1000);
    return age < 13 ? "You must be at least 13 years old." : age > 120 ? "Enter a valid date." : "";
  },
  password: (v) =>
    v.length < 8 ? "Password must be at least 8 characters."
    : !/[A-Za-z]/.test(v) || !/\d/.test(v) ? "Use both letters and numbers." : "",
  confirmPassword: (v) => (v !== form.password.value ? "Passwords don't match." : ""),
  postal: (v) => (v && !/^[A-Za-z0-9\s-]{3,10}$/.test(v.trim()) ? "Enter a valid postal code." : ""),
  country: (v) => (v ? "" : "Please select a country."),
  website: (v) => {
    if (!v.trim()) return "";
    try { new URL(v); return ""; } catch { return "Enter a full URL, e.g. https://example.com"; }
  },
};

function validateField(name) {
  const input = form[name];
  const msg = rules[name](input.value);
  setError(input, msg);
  return !msg;
}

function validate() {
  let valid = true;
  for (const name of Object.keys(rules)) {
    if (!validateField(name)) valid = false;
  }
  if (!form.terms.checked) {
    setError(form.terms, "You must accept the terms.");
    valid = false;
  } else setError(form.terms, "");
  return valid;
}

// Live validation after the user leaves a field
Object.keys(rules).forEach((name) => {
  form[name].addEventListener("blur", () => validateField(name));
  form[name].addEventListener("input", () => {
    if (form[name].classList.contains("invalid")) validateField(name);
  });
});
form.password.addEventListener("input", () => {
  if (form.confirmPassword.value) validateField("confirmPassword");
});

// Password strength meter
const strengthBar = document.querySelector("#strength span");
function updateStrength() {
  const v = form.password.value;
  let score = 0;
  if (v.length >= 8) score++;
  if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score++;
  if (/\d/.test(v)) score++;
  if (/[^A-Za-z0-9]/.test(v)) score++;
  const colors = ["#ef4444", "#f97316", "#eab308", "#22c55e"];
  strengthBar.style.width = v ? score * 25 + "%" : "0";
  strengthBar.style.background = colors[Math.max(score - 1, 0)];
}
form.password.addEventListener("input", updateStrength);

// Bio character counter
const count = document.getElementById("count");
form.message.addEventListener("input", () => (count.textContent = form.message.value.length));

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validate()) {
    result.hidden = true;
    const firstInvalid = form.querySelector(".invalid");
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  const data = new FormData(form);
  const get = (k) => escapeHtml(data.get(k) || "—");
  const interests = data.getAll("interests").join(", ");
  const address = [data.get("address"), data.get("city"), data.get("postal")].filter(Boolean).join(", ");

  result.innerHTML = `
    <h3>✅ Account created successfully!</h3>
    <p><strong>Name:</strong> ${get("firstName")} ${get("lastName")}</p>
    <p><strong>Email:</strong> ${get("email")}</p>
    <p><strong>Phone:</strong> ${get("phone")}</p>
    <p><strong>Date of birth:</strong> ${get("dob")}</p>
    <p><strong>Gender:</strong> ${get("gender")}</p>
    <p><strong>Address:</strong> ${escapeHtml(address || "—")}</p>
    <p><strong>Country:</strong> ${get("country")}</p>
    <p><strong>Occupation:</strong> ${get("occupation")}${data.get("company") ? " at " + get("company") : ""}</p>
    <p><strong>Website:</strong> ${get("website")}</p>
    <p><strong>Experience:</strong> ${get("experience")}</p>
    <p><strong>Interests:</strong> ${escapeHtml(interests || "—")}</p>
    <p><strong>Bio:</strong> ${get("message")}</p>
    <p><strong>Newsletter:</strong> ${data.get("newsletter") ? "Subscribed" : "No"}</p>
  `;
  result.hidden = false;
  result.scrollIntoView({ behavior: "smooth", block: "nearest" });
  form.reset();
});

form.addEventListener("reset", () => {
  form.querySelectorAll(".error").forEach((el) => (el.textContent = ""));
  form.querySelectorAll(".invalid").forEach((el) => el.classList.remove("invalid"));
  strengthBar.style.width = "0";
  count.textContent = "0";
});

// Show / hide password
document.querySelectorAll(".toggle-pw").forEach((btn) => {
  btn.addEventListener("click", () => {
    const input = document.getElementById(btn.dataset.target);
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    btn.textContent = show ? "Hide" : "Show";
    btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
  });
});

// Completion progress (required fields + terms)
const requiredNames = ["firstName", "lastName", "email", "phone", "dob", "password", "confirmPassword", "country"];
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");
function updateProgress() {
  const done = requiredNames.filter((n) => form[n].value.trim()).length + (form.terms.checked ? 1 : 0);
  const pct = Math.round((done / (requiredNames.length + 1)) * 100);
  progressBar.style.width = pct + "%";
  progressText.textContent = pct + "%";
}
form.addEventListener("input", updateProgress);
form.addEventListener("change", updateProgress);
form.addEventListener("reset", () => setTimeout(updateProgress));
