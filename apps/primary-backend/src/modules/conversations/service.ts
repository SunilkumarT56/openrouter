import { prisma } from "db";

export abstract class ConversationsService {
    static async getConversations(userId: number) {
        return prisma.conversation.findMany({
            where: {
                userId
            },
            include: {
                modelProviderMapping: {
                    include: {
                        model: true,
                        provider: true
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        })
    }
}
