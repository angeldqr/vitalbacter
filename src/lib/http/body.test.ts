import { expect, it } from "vitest";
import { BodyTooLarge, readLimitedBody } from "./body";

it("limita el cuerpo aunque falte content-length", async () => {
  expect(await readLimitedBody(new Request("http://localhost", { method: "POST", body: "abc" }), 3)).toEqual(new TextEncoder().encode("abc"));
  await expect(readLimitedBody(new Request("http://localhost", { method: "POST", body: "abcd" }), 3)).rejects.toBeInstanceOf(BodyTooLarge);
});
