import {db} from "../index";
import {feed_follows, posts} from "../schema";
import {RSSItem} from "../../fetch";
import {eq} from "drizzle-orm";

export async function createPost(feedId: string, post: RSSItem) {
    const [newPost] = await db.insert(posts).values({
        feedId: feedId,
        title: post.title,
        link: post.link,
        description: post.description,
        pubDate: new Date(post.pubDate)
    }).returning();

    return newPost;
}

export async function getPostsForFeed(feedId: string) {
    const result = await db.select().from(posts).where(eq(posts.feedId, feedId));
    return result;
}

export async function getPostsForUser(userId: string, limit = 10) {
    const result = await db.select().from(feed_follows)
        .where(eq(feed_follows.userId, userId))
        .innerJoin(posts, eq(feed_follows.feedId, posts.feedId))
        .orderBy(posts.pubDate).limit(limit);
    return result;
}