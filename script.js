const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.getElementById("primary-nav");

if (menuToggle && primaryNav) {
  function setMenuOpen(open) {
    menuToggle.setAttribute("aria-expanded", String(open));
    primaryNav.classList.toggle("is-open", open);
  }

  menuToggle.addEventListener("click", () => {
    setMenuOpen(menuToggle.getAttribute("aria-expanded") === "false");
  });

  primaryNav.addEventListener("click", (event) => {
    if (event.target.closest("a[href]")) setMenuOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (getComputedStyle(menuToggle).display === "none") setMenuOpen(false);
  });
}

for (const toggle of document.querySelectorAll("[data-service-toggle]")) {
  const panel = document.getElementById(toggle.getAttribute("aria-controls"));
  if (!panel) continue;

  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
  });
}

function setMinimumDate(field) {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  field.min = localDate.toISOString().slice(0, 10);
}

function updateFieldValidity(field) {
  field.setCustomValidity("");
  if (field.type === "date") setMinimumDate(field);

  const value = field.value.trim();
  if (field.required && field.value && !value) {
    field.setCustomValidity("Please fill out this field.");
  } else if (value && field.minLength > 0 && value.length < field.minLength) {
    field.setCustomValidity(`Please enter at least ${field.minLength} characters.`);
  } else if (field.maxLength >= 0 && field.value.length > field.maxLength) {
    field.setCustomValidity(`Please enter no more than ${field.maxLength} characters.`);
  } else if (field.type === "tel" && value) {
    const digitCount = value.replace(/\D/g, "").length;
    if (!/^\+?[\d().\s-]+$/.test(value) || digitCount < 7 || digitCount > 15) {
      field.setCustomValidity("Please enter a phone number with 7 to 15 digits.");
    }
  }
}

function fieldErrorMessage(field) {
  if (field.validity.typeMismatch && field.type === "email") {
    return "Please enter a valid email address.";
  }
  if (field.validity.rangeUnderflow && field.type === "date") {
    return "Please choose today or a future date.";
  }
  return field.validationMessage;
}

function validateField(field, showMessage) {
  updateFieldValidity(field);
  const valid = field.validity.valid;

  if (showMessage) {
    const error = field.closest(".field")?.querySelector("[data-field-error]");
    if (valid) field.removeAttribute("aria-invalid");
    else field.setAttribute("aria-invalid", "true");

    if (error) {
      error.textContent = valid ? "" : fieldErrorMessage(field);
      error.hidden = valid;
    }
  }

  return valid;
}

for (const form of document.querySelectorAll("form[data-demo-form]")) {
  const status = form.querySelector("[data-form-status]");
  const fields = Array.from(form.elements).filter((field) =>
    field.matches("input, select, textarea") && field.willValidate,
  );
  const date = form.elements.namedItem("date");
  const service = form.elements.namedItem("service");
  const requestedService = new URLSearchParams(window.location.search).get("service");

  if (date) setMinimumDate(date);
  if (service && requestedService) {
    const matchesOption = Array.from(service.options).some(
      (option) => option.value === requestedService && !option.disabled,
    );
    if (matchesOption) service.value = requestedService;
  }

  // Keep native constraints in the markup and show their feedback next to each field.
  form.noValidate = true;
  let submitted = false;

  function validateEdit(event) {
    if (!fields.includes(event.target)) return;
    if (status) status.hidden = true;
    validateField(event.target, submitted);
  }

  form.addEventListener("input", validateEdit);
  form.addEventListener("change", validateEdit);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitted = true;
    if (status) status.hidden = true;

    const invalid = fields.filter((field) => !validateField(field, true));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }

    const petName = form.elements.namedItem("petName")?.value.trim();
    form.reset();
    submitted = false;

    if (status) {
      status.textContent = petName
        ? `Demo appointment request completed for ${petName}. Your information stays on this page.`
        : "Demo message completed. Your information stays on this page.";
      status.hidden = false;
      status.focus();
    }
  });
}
