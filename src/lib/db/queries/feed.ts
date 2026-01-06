import {eq} from "drizzle-orm";
import {db} from "..";
import {users, feeds} from "../schema";

export async function createFeedForUser(userId: string, name: string, url: string) {
    const [result] = await db.insert(feeds).values({userId: userId, name: name, url: url}).returning();
    return result;
}

export async function getFeedsForUser(userId: string) {
    const result = await db.select().from(feeds).where(eq(feeds.userId, userId));
    return result;
}

export async function getFeedsWithUser() {
    const relult =  await db.select().from(feeds)
        .leftJoin(users, eq(feeds.userId, users.id))
    return relult;
}

export async function getFeedByUrl(url: string) {
    const [result] = await db.select().from(feeds).where(eq(feeds.url, url));
    return result;
}