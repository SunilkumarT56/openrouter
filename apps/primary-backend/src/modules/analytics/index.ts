import jwt from "@elysiajs/jwt";
import Elysia from "elysia";
import { AnalyticsModel } from "./models";
import { AnalyticsService } from "./service";

export const app = new Elysia({ prefix: "analytics" })
    .use(
        jwt({
            name: 'jwt',
            secret: process.env.JWT_SECRET!
        })
    )
    .resolve(async ({ cookie: { auth }, status, jwt }) => {
        if (!auth) {
            return status(401)
        }

        const decoded = await jwt.verify(auth.value as string);

        if (!decoded || !decoded.userId) {
            return status(401)
        }

        return {
            userId: decoded.userId as string
        }
    })
    .get("/summary", async ({ userId }) => {
        return AnalyticsService.getUserSummary(Number(userId));
    }, {
        response: {
            200: AnalyticsModel.summaryResponseSchema
        }
    })
    .get("/api-keys", async ({ userId }) => {
        return AnalyticsService.getApiKeyStats(Number(userId));
    }, {
        response: {
            200: AnalyticsModel.apiKeyStatsResponseSchema
        }
    })
    .get("/history", async ({ userId }) => {
        return AnalyticsService.getUsageHistory(Number(userId));
    }, {
        response: {
            200: AnalyticsModel.usageHistoryResponseSchema
        }
    })
