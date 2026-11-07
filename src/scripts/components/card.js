/** Clones the card template. */
const getTemplate = () => {
  return document
    .getElementById("card-template")
    .content.querySelector(".card")
    .cloneNode(true);
};

/** Renders a server card and wires up its controls. */
export const createCardElement = (
  data,
  { onPreviewPicture, onLikeIcon, onDeleteCard, user }
) => {
  const cardElement = getTemplate();
  const likeButton = cardElement.querySelector(".card__like-button");
  const deleteButton = cardElement.querySelector(".card__control-button_type_delete");
  const cardImage = cardElement.querySelector(".card__image");

  cardImage.src = data.link;
  cardImage.alt = data.name;
  cardElement.querySelector(".card__title").textContent = data.name;

  const counter = cardElement.querySelector(".card__like-count");
  let liked;
  /** Renders the current server likes. */
  function render(likes) {
    liked = likes.some((person) => person._id === user);
    likeButton.classList.toggle("card__like-button_is-active", liked);
    likeButton.setAttribute("aria-pressed", String(liked));
    counter.textContent = likes.length;
  }
  render(data.likes);
  likeButton.addEventListener("click", () => {
    onLikeIcon(data._id, liked, likeButton, render);
  });

  if (data.owner._id === user) {
    deleteButton.addEventListener("click", () => onDeleteCard(data._id, cardElement, deleteButton));
  } else {
    deleteButton.remove();
  }

  if (onPreviewPicture) {
    cardImage.addEventListener("click", () => onPreviewPicture({name: data.name, link: data.link}));
  }

  return cardElement;
};
