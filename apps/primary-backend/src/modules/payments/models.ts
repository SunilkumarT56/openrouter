import { t } from "elysia";

export namespace PaymentsModel {
    export const onrampResponseSchema = t.Object({
        message: t.Literal("Onramp successful"),
        credits: t.Number()
    })

    export type onrampResponseSchema = typeof onrampResponseSchema.static;

    export const onrampFailedResponseSchema = t.Object({
        message: t.Literal("Onramp failed")
    })

    export type onrampFailedResponseSchema = typeof onrampFailedResponseSchema.static;

    export const historyResponseSchema = t.Object({
        history: t.Array(t.Object({
            id: t.Number(),
            amount: t.Number(),
            type: t.String(),
            status: t.String(),
            reference: t.Nullable(t.String()),
            createdAt: t.Any() // Date
        }))
    })

    export type historyResponseSchema = typeof historyResponseSchema.static;
}
