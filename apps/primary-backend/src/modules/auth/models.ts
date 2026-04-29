import { t } from 'elysia'

export namespace AuthModel {
    export const signinSchema = t.Object({
        email: t.String(),
        password: t.String()
    })

    export type signInSchema = typeof signinSchema.static

    export const signinResponseSchema = t.Object({
        message: t.Literal("Signed in successfully"),
    })

    export type signinResponseSchema = typeof signinResponseSchema.static;

    export const signinFailureSchema = t.Object({
        message: t.Literal("Incorrect credentials")
    })

    export type signinFailureSchema = typeof signinFailureSchema.static;

    export const signupSchema = t.Object({
        name: t.Optional(t.String()),
        email: t.String(),
        password: t.String()
    })

    export type signupSchema = typeof signinSchema.static

    export const signupResponseSchema = t.Object({
        id: t.String(),
    })

    export const signupFailedResponseSchema = t.Object({
        message: t.String()
    })

    export const signupDuplicateEmailResponseSchema = t.Object({
        message: t.Literal("Email already exists")
    })

    export type signupResponseSchema = typeof signinResponseSchema.static;
    export type signupFailedResponseSchema = typeof signupFailedResponseSchema;


    export const profileResponseSchema = t.Object({
        name: t.Nullable(t.String()),
        email: t.String(),
        credits: t.Number()
    })

    export const profileResponseErrorSchema = t.Object({
        message: t.Literal("Error while fetching user details")
    })
}