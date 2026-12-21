import { assert, assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { isJokeRequest, JOKE_FORBIDDEN, jokeReply, PENNY_JOKES, pickJoke } from "./penny-jokes.ts";

Deno.test("every joke is corrected at once with Just kidding and an answer", () => {
  for (const joke of PENNY_JOKES) {
    const [wrong, right] = joke.text.split("Just kidding!");
    assert(wrong.trim().length > 4, joke.text);
    assert((right ?? "").trim().length > 4, `no correction: ${joke.text}`);
    assertEquals(joke.text.split("Just kidding!").length, 2);
  }
});

Deno.test("no joke touches money, requests or faith", () => {
  for (const joke of PENNY_JOKES) assert(!JOKE_FORBIDDEN.test(joke.text), joke.text);
});

Deno.test("under 10 only gets the simplest jokes", () => {
  for (let i = 0; i < 40; i++) assert(pickJoke("6-9", () => i / 40).simple);
});

Deno.test("a joke ask is recognised, a money question is not", () => {
  assert(isJokeRequest("tell me a joke"));
  assert(isJokeRequest("Tell me a joke please"));
  assert(!isJokeRequest("is it a joke that I have RM5"));
  assert(!isJokeRequest("joke about my loan"));
  assert(!isJokeRequest("how do I save"));
  assert(jokeReply("10-12", () => 0.5).includes("Just kidding!"));
});
