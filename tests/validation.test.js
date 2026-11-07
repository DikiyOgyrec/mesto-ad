import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import { clearValidation, enableValidation } from "../src/scripts/components/validation.js";

/** Exercises validation against the actual project forms. */
function exercise(run) {
  const dom = new JSDOM(readFileSync(new URL("../index.html", import.meta.url), "utf8"));
  const settings = {
    formSelector: ".popup__form",
    inputSelector: ".popup__input",
    submitButtonSelector: ".popup__button",
    inactiveButtonClass: "popup__button_disabled",
    inputErrorClass: "popup__input_type_error",
    errorClass: "popup__error_visible",
  };
  try {
    enableValidation(settings, dom.window.document);
    return run(dom.window, settings);
  } finally {
    dom.window.close();
  }
}

/** Sets a field value and emits its input event. */
function enter(window, id, value) {
  const input = window.document.getElementById(id);
  input.value = value;
  input.dispatchEvent(new window.Event("input", { bubbles: true }));
}

test("The place form displays a pattern error for a name with digits", () => {
  const visible = exercise((window) => {
    enter(window, "place-name", "Казань 7");
    return window.document.getElementById("place-name-error").classList.contains("popup__error_visible");
  });
  assert.ok(visible, "The invalid name did not display an error");
});

test("The place form enables submission when both fields become valid", () => {
  const disabled = exercise((window) => {
    enter(window, "place-name", "Йошкар-Ола");
    enter(window, "place-link", "https://example.test/фото.png");
    return window.document.forms.namedItem("new-place").querySelector("button").disabled;
  });
  assert.equal(disabled, false, "The valid form remained disabled");
});

test("The avatar form rejects an invalid link", () => {
  const disabled = exercise((window) => {
    enter(window, "user-avatar", "без ссылки");
    return window.document.forms.namedItem("edit-avatar").querySelector("button").disabled;
  });
  assert.ok(disabled, "The form allowed an invalid avatar URL");
});

test("Clearing the profile form removes the previous error", () => {
  const visible = exercise((window, settings) => {
    enter(window, "user-name", "Ёж!");
    clearValidation(window.document.forms.namedItem("edit-profile"), settings);
    return window.document.getElementById("user-name-error").classList.contains("popup__error_visible");
  });
  assert.equal(visible, false, "The previous error remained visible");
});
