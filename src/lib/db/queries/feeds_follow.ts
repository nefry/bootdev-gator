import {db} from "../index";
import {feed_follows, feeds, users} from "../schema";
import {and, eq} from "drizzle-orm";


export async function createFeedFollow(userId: string, feedId: string) {
    const [newFeedFollow] = await db.insert(feed_follows).values({userId: userId, feedId: feedId}).returning();
    const [result] = await db.select().from(feed_follows)
        .where(eq(feed_follows.id, newFeedFollow.id))
        .innerJoin(users, eq(feed_follows.userId, users.id))
        .innerJoin(feeds, eq(feed_follows.feedId, feeds.id))

    return result;
}

export async function getFeedFollowsForUser(userId: string) {
    const result = await db.select().from(feed_follows).where(eq(feed_follows.userId, userId))
        .innerJoin(users, eq(feed_follows.userId, users.id))
        .innerJoin(feeds, eq(feed_follows.feedId, feeds.id));
    return result;
}

export async function deleteFeedFollow(userId: string, feedId: string) {
    const result = await db.delete(feed_follows).where(and(eq(feed_follows.userId, userId), eq(feed_follows.feedId, feedId)))
    return result;
}