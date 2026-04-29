import jwt from "@elysiajs/jwt";
import Elysia from "elysia";
import { ConversationsModel } from "./models";
import { ConversationsService } from "./service";

export const app = new Elysia({ prefix: "conversations" })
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
    //@ts-ignore
    .get("/", async ({ userId }) => {
        const conversations = await ConversationsService.getConversations(Number(userId));
        return {
            conversations
        }
    }, {
        response: {
            200: ConversationsModel.getConversationsResponseSchema
        }
    })
