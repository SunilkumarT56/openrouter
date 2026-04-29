import { app } from "./app";
import { cors } from "@elysiajs/cors";

app
  .use(
    cors({
      origin: "http://localhost:5176",
      credentials: true,
    }),
  )
  .listen(9008);
