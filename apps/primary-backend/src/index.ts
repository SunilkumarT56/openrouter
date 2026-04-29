import { app } from "./app";
import { cors } from "@elysiajs/cors";

app
  .use(
    cors({
      origin: /^https?:\/\/localhost:\d+$/,
      credentials: true,
    }),
  )
  .listen(9008);

console.log("🦊 Primary Backend is running at http://localhost:9008");
