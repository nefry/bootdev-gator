import {eq} from "drizzle-orm";
import {db} from "..";
import {users, feeds} from "../schema";

export async function createFeedForUser(userId: string, name: string, url: string) {
    const [result] = await db.insert(feeds).values({userId: userId, name: name, url: url}).returning();
    return result;
}