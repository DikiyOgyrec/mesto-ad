import { clearValidation, enableValidation } from "./components/validation.js";
import { createApi } from "./components/api.js";
import { createCardElement } from "./components/card.js";
import { openModalWindow, closeModalWindow, setCloseModalWindowEventListeners } from "./components/modal.js";

const validationSettings = {
  formSelector: ".popup__form",
  inputSelector: ".popup__input",
  submitButtonSelector: ".popup__button",
  inactiveButtonClass: "popup__button_disabled",
  inputErrorClass: "popup__input_type_error",
  errorClass: "popup__error_visible",
};
const placesWrap = document.querySelector(".places__list");
const profileFormModalWindow = document.querySelector(".popup_type_edit");
const profileForm = profileFormModalWindow.querySelector(".popup__form");
const profileTitleInput = profileForm.querySelector(".popup__input_type_name");
const profileDescriptionInput = profileForm.querySelector(".popup__input_type_description");

const cardFormModalWindow = document.querySelector(".popup_type_new-card");
const cardForm = cardFormModalWindow.querySelector(".popup__form");
const cardNameInput = cardForm.querySelector(".popup__input_type_card-name");
const cardLinkInput = cardForm.querySelector(".popup__input_type_url");

const imageModalWindow = document.querySelector(".popup_type_image");
const imageElement = imageModalWindow.querySelector(".popup__image");
const imageCaption = imageModalWindow.querySelector(".popup__caption");

const openProfileFormButton = document.querySelector(".profile__edit-button");
const openCardFormButton = document.querySelector(".profile__add-button");

const profileTitle = document.querySelector(".profile__title");
const profileDescription = document.querySelector(".profile__description");
const profileAvatar = document.querySelector(".profile__image");

const avatarFormModalWindow = document.querySelector(".popup_type_edit-avatar");
const avatarForm = avatarFormModalWindow.querySelector(".popup__form");
const avatarInput = avatarForm.querySelector(".popup__input");

const handlePreviewPicture = ({ name, link }) => {
  imageElement.src = link;
  imageElement.alt = name;
  imageCaption.textContent = name;
  openModalWindow(imageModalWindow);
};

const status = document.querySelector("#mesto-status");
const api = createApi({
  group: import.meta.env.VITE_MESTO_GROUP,
  token: import.meta.env.VITE_MESTO_TOKEN,
});
let user;

/** Reports failed requests without exposing credentials. */
function report(error) {
  status.textContent = "Не удалось выполнить запрос. Проверьте подключение и настройки API";
  console.error(error.message);
}

/** Locks the control while its request is pending. */
async function perform(button, action, label = button.textContent) {
  if (button.disabled) return;
  const caption = button.textContent;
  button.disabled = true;
  button.textContent = label;
  status.textContent = "";
  try {
    await action();
  } catch (error) {
    report(error);
  } finally {
    button.textContent = caption;
    button.disabled = false;
  }
}

/** Reflects the saved profile on the page. */
function renderProfile(profile) {
  profileTitle.textContent = profile.name;
  profileDescription.textContent = profile.about;
  profileAvatar.style.backgroundImage = 'url(' + JSON.stringify(profile.avatar) + ')';
}

/** Creates a card connected to the server actions. */
function renderCard(data) {
  return createCardElement(data, {
    user,
    onPreviewPicture: handlePreviewPicture,
    onLikeIcon: (id, liked, button, render) => perform(button, async () => {
      const card = await api.like(id, liked);
      render(card.likes);
    }),
    onDeleteCard: (id, card, button) => perform(button, async () => {
      await api.remove(id);
      card.remove();
    }),
  });
}

/** Submits valid values and closes the form only after success. */
function submit(event, popup, action) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!user || !form.checkValidity()) return;
  const button = form.querySelector(validationSettings.submitButtonSelector);
  perform(button, async () => {
    await action();
    form.reset();
    closeModalWindow(popup);
  }, "Сохранение...");
}

/** Saves the profile form. */
const handleProfileFormSubmit = (event) => submit(event, profileFormModalWindow, async () => {
  renderProfile(await api.update({
    name: profileTitleInput.value,
    about: profileDescriptionInput.value,
  }));
});

/** Saves the avatar form. */
const handleAvatarFormSubmit = (event) => submit(event, avatarFormModalWindow, async () => {
  renderProfile(await api.avatar(avatarInput.value));
});

/** Adds a card using the server response. */
const handleCardFormSubmit = (event) => submit(event, cardFormModalWindow, async () => {
  const card = await api.add({ name: cardNameInput.value, link: cardLinkInput.value });
  placesWrap.prepend(renderCard(card));
});

profileForm.addEventListener("submit", handleProfileFormSubmit);
cardForm.addEventListener("submit", handleCardFormSubmit);
avatarForm.addEventListener("submit", handleAvatarFormSubmit);

openProfileFormButton.addEventListener("click", () => {
  profileTitleInput.value = profileTitle.textContent;
  profileDescriptionInput.value = profileDescription.textContent;
  clearValidation(profileForm, validationSettings);
  openModalWindow(profileFormModalWindow);
});

profileAvatar.addEventListener("click", () => {
  avatarForm.reset();
  clearValidation(avatarForm, validationSettings);
  openModalWindow(avatarFormModalWindow);
});

openCardFormButton.addEventListener("click", () => {
  cardForm.reset();
  clearValidation(cardForm, validationSettings);
  openModalWindow(cardFormModalWindow);
});

Promise.all([api.profile(), api.cards()])
  .then(([profile, cards]) => {
    user = profile._id;
    renderProfile(profile);
    cards.forEach((card) => placesWrap.append(renderCard(card)));
  })
  .catch(report);

const allPopups = document.querySelectorAll(".popup");
allPopups.forEach((popup) => {
  setCloseModalWindowEventListeners(popup);
});

enableValidation(validationSettings);
