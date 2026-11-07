/** Displays the current validation error. */
function showInputError(field, error, settings) {
  field.classList.add(settings.inputErrorClass);
  error.textContent = field.validationMessage;
  error.classList.add(settings.errorClass);
}

/** Clears the displayed validation error. */
function hideInputError(field, error, settings) {
  field.classList.remove(settings.inputErrorClass);
  error.textContent = "";
  error.classList.remove(settings.errorClass);
}

/** Checks a field using its HTML constraints. */
function checkInputValidity(field, error, settings) {
  field.setCustomValidity("");
  if (field.validity.patternMismatch && !field.validity.tooShort && !field.validity.tooLong) {
    field.setCustomValidity(field.dataset.errorMessage ?? "");
  }
  if (field.validity.valid) {
    hideInputError(field, error, settings);
  } else {
    showInputError(field, error, settings);
  }
}

/** Checks whether any field prevents submission. */
function hasInvalidInput(fields) {
  return fields.some((field) => !field.validity.valid);
}

/** Disables form submission. */
function disableSubmitButton(button, settings) {
  button.disabled = true;
  button.classList.add(settings.inactiveButtonClass);
}

/** Enables form submission. */
function enableSubmitButton(button, settings) {
  button.disabled = false;
  button.classList.remove(settings.inactiveButtonClass);
}

/** Updates the submit button after an input event. */
function toggleButtonState(fields, button, settings) {
  if (hasInvalidInput(fields)) {
    disableSubmitButton(button, settings);
  } else {
    enableSubmitButton(button, settings);
  }
}

/** Resolves the error element linked to a field. */
function findError(field) {
  return field.ownerDocument.getElementById(field.getAttribute("aria-describedby"));
}

/** Connects a form's fields to the validation cycle. */
function setEventListeners(form, settings) {
  const fields = Array.from(form.querySelectorAll(settings.inputSelector));
  const button = form.querySelector(settings.submitButtonSelector);
  fields.forEach((field) => {
    const error = findError(field);
    field.addEventListener("input", () => {
      checkInputValidity(field, error, settings);
      toggleButtonState(fields, button, settings);
    });
  });
}

/** Resets validation feedback and disables submission until input. */
export function clearValidation(form, settings) {
  form.querySelectorAll(settings.inputSelector).forEach((field) => {
    field.setCustomValidity("");
    hideInputError(field, findError(field), settings);
  });
  disableSubmitButton(form.querySelector(settings.submitButtonSelector), settings);
}

/** Enables validation for every form matching the configured selector. */
export function enableValidation(settings, root = document) {
  root.querySelectorAll(settings.formSelector).forEach((form) => {
    clearValidation(form, settings);
    setEventListeners(form, settings);
  });
}
