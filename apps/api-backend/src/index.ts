import bearer from "@elysiajs/bearer";
import { openapi } from "@elysiajs/openapi";
import { Elysia } from "elysia";
import { Conversation } from "./types";
import { handleChatCompletion } from "./handler";

const app = new Elysia()
  .use(bearer())
  .post(
    "/api/v1/chat/completions",
    async ({
      status,
      bearer: apiKey,
      body,
    }) => {
      return handleChatCompletion({ status, apiKey, body });
    },
    {
      body: Conversation,
    },
  )
  .use(openapi())
  .listen(4000);

console.log(`🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`);
