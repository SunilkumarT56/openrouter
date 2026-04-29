import { t } from "elysia";

export namespace ModelsModel {
    export const getModelsResponseSchema = t.Object({
        models: t.Array(t.Object({
            id: t.String(),
            name: t.String(),
            slug: t.String(),
            description: t.Nullable(t.String()),
            category: t.Nullable(t.String()),
            subCategory: t.Nullable(t.String()),
            pricingLabel: t.Nullable(t.String()),
            isFree: t.Boolean(),
            contextWindow: t.Nullable(t.Number()),
            releaseDate: t.Nullable(t.Union([t.Date(), t.String()])),
            company: t.Object({
                id: t.String(),
                name: t.String(),
                website: t.String()
            })
        }))
    })

    export type getModelsResponseSchema = typeof getModelsResponseSchema.static;

    export const getProvidersResponseSchema = t.Object({
        providers: t.Array(t.Object({
            id: t.String(),
            name: t.String(),
            slug: t.String(),
            website: t.String(),
            isActive: t.Boolean(),
            availabilityScore: t.Number()
        }))
    })

    export type getProvidersResponseSchema = typeof getProvidersResponseSchema.static;

    export const getModelProvidersResponseSchema = t.Object({
        providers: t.Array(t.Object({
            id: t.String(),
            providerId: t.String(),
            providerName: t.String(),
            providerWebsite: t.String(),
            inputTokenCost: t.Number(),
            outputTokenCost: t.Number()
        }))
    })

    export type getModelProvidersResponseSchema = typeof getModelProvidersResponseSchema.static;
}
