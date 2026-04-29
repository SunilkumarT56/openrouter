import { Elysia } from "elysia";
import { app as authApp } from "./modules/auth";
import { app as apiKeyApp } from "./modules/apiKeys";
import { app as modelsApp } from "./modules/models";
import { app as paymentsApp } from "./modules/payments";
import { app as analyticsApp } from "./modules/analytics";
import { app as conversationsApp } from "./modules/conversations";

export const app = new Elysia()
  .use(authApp)
  .use(apiKeyApp)
  .use(modelsApp)
  .use(paymentsApp)
  .use(analyticsApp)
  .use(conversationsApp)
  
export type App = typeof app;
// Type refresh trigger