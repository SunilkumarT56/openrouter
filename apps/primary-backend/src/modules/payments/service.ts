import { prisma } from "db"

const ONRAMP_AMOUNT = 1000;

export abstract class PaymentsService {

    static async onramp(userId: number) {
        const [user] = await prisma.$transaction([
            prisma.user.update({
                where: {
                    id: userId
                },
                data: {
                    credits: {
                        increment: ONRAMP_AMOUNT
                    }
                }
            }),
            prisma.onrampTransaction.create({
                data: {
                    userId,
                    amount: ONRAMP_AMOUNT,
                    status: "completed"
                }
            }),
            prisma.creditTransaction.create({
                data: {
                    userId,
                    amount: ONRAMP_AMOUNT,
                    type: "CREDIT",
                    status: "completed",
                    reference: "onramp"
                }
            })
        ])

        return user.credits;
    }

    static async getTransactionHistory(userId: number) {
        return prisma.creditTransaction.findMany({
            where: {
                userId
            },
            orderBy: {
                createdAt: "desc"
            }
        })
    }
}
