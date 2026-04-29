import { prisma } from "db";

export abstract class AnalyticsService {
    static async getUserSummary(userId: number) {
        const stats = await prisma.conversation.aggregate({
            where: { userId },
            _count: { id: true },
            _sum: {
                inputTokenCount: true,
                outputTokenCount: true,
                creditsCharged: true
            }
        });

        return {
            totalRequests: stats._count.id,
            totalInputTokens: stats._sum.inputTokenCount || 0,
            totalOutputTokens: stats._sum.outputTokenCount || 0,
            totalCreditsUsed: stats._sum.creditsCharged || 0
        };
    }

    static async getApiKeyStats(userId: number) {
        const stats = await prisma.conversation.groupBy({
            by: ['apiKeyId'],
            where: { userId },
            _count: { id: true },
            _sum: {
                creditsCharged: true,
                inputTokenCount: true,
                outputTokenCount: true
            }
        });

        const apiKeys = await prisma.apiKey.findMany({
            where: { userId }
        });

        return stats.map(s => {
            const apiKey = apiKeys.find(k => k.id === s.apiKeyId);
            return {
                apiKeyId: s.apiKeyId,
                name: apiKey?.name || "Unknown",
                count: s._count.id,
                creditsUsed: s._sum.creditsCharged || 0,
                tokens: (s._sum.inputTokenCount || 0) + (s._sum.outputTokenCount || 0)
            }
        });
    }

    static async getUsageHistory(userId: number) {
        // Last 7 days usage
        const date = new Date();
        date.setDate(date.getDate() - 7);

        const history = await prisma.conversation.groupBy({
            by: ['createdAt'],
            where: {
                userId,
                createdAt: {
                    gte: date
                }
            },
            _count: { id: true },
            _sum: {
                creditsCharged: true
            }
        });

        return history.map(h => ({
            date: h.createdAt.toISOString().split('T')[0],
            count: h._count.id,
            credits: h._sum.creditsCharged || 0
        } as { date: string; count: number; credits: number; }));
    }
}
