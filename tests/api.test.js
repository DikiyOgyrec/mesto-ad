import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { createApi } from "../src/scripts/components/api.js";

test("The API client sends a card name and link as JSON", async () => {
  const card = { name: "Озеро " + randomUUID(), link: "https://example.test/фото.png" };
  const api = createApi({
    group: "group",
    token: "test",
    transport: async (url, options) => Response.json({
      route: new URL(url).pathname,
      method: options.method,
      card: JSON.parse(options.body),
    }),
  });
  assert.deepEqual(await api.add(card), { route: "/v1/group/cards", method: "POST", card },
    "The card request did not match the API contract");
});

test("The API client rejects an unsuccessful response", async () => {
  const api = createApi({
    group: "group",
    token: "test",
    transport: async () => Response.json({}, { status: 403 }),
  });
  await assert.rejects(api.profile(), "The client accepted a rejected request");
});
