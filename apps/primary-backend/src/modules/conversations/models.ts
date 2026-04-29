import { t } from "elysia";

export namespace ConversationsModel {
    export const getConversationsResponseSchema = t.Object({
        conversations: t.Array(t.Object({
            id: t.Number(),
            input: t.String(),
            output: t.String(),
            inputTokenCount: t.Number(),
            outputTokenCount: t.Number(),
            creditsCharged: t.Nullable(t.Number()),
            createdAt: t.Any(),
            modelProviderMapping: t.Object({
                model: t.Object({
                    name: t.String(),
                    slug: t.String()
                }),
                provider: t.Object({
                    name: t.String(),
                    slug: t.String()
                })
            })
        }))
    })
}
