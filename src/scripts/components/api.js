/** Creates a client for the configured Mesto group. */
export function createApi({ group, token, transport = fetch }) {
  /** Sends a request and rejects unsuccessful HTTP responses. */
  async function request(path, method = "GET", data) {
    if (!group || !token) {
      throw new Error("Mesto API credentials are missing");
    }
    const response = await transport(
      "https://mesto.nomoreparties.co/v1/" + encodeURIComponent(group) + path,
      {
        method,
        headers: { authorization: token, "Content-Type": "application/json" },
        body: JSON.stringify(data),
      },
    );
    if (!response.ok) {
      throw new Error("Mesto API returned HTTP " + response.status);
    }
    if (response.status !== 204) {
      return response.json();
    }
  }

  return {
    profile: () => request("/users/me"),
    cards: () => request("/cards"),
    update: (data) => request("/users/me", "PATCH", data),
    avatar: (avatar) => request("/users/me/avatar", "PATCH", { avatar }),
    add: (data) => request("/cards", "POST", data),
    remove: (id) => request("/cards/" + encodeURIComponent(id), "DELETE"),
    like: (id, liked) => request("/cards/likes/" + encodeURIComponent(id), liked ? "DELETE" : "PUT"),
  };
}
