import { t } from "elysia";

export namespace AnalyticsModel {
    export const summaryResponseSchema = t.Object({
        totalRequests: t.Number(),
        totalInputTokens: t.Number(),
        totalOutputTokens: t.Number(),
        totalCreditsUsed: t.Number()
    })

    export const apiKeyStatsResponseSchema = t.Array(t.Object({
        apiKeyId: t.Number(),
        name: t.String(),
        count: t.Number(),
        creditsUsed: t.Number(),
        tokens: t.Number()
    }))

    export const usageHistoryResponseSchema = t.Array(t.Object({
        date: t.String(),
        count: t.Number(),
        credits: t.Number()
    }))
}
