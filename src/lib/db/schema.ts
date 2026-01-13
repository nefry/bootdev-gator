import {pgTable, timestamp, uuid, text, integer, serial, primaryKey, unique} from "drizzle-orm/pg-core";
import {relations} from "drizzle-orm";

export const users = pgTable("users", {
    id: uuid("id").primaryKey().defaultRandom().notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date()),
    name: text("name").notNull().unique(),
});

export const usersRelations = relations(users, (user) => (
    {
        feeds: user.many(feeds),
        follows: user.many(feed_follows)
    }
));

export const feeds = pgTable("feeds", {
    id: uuid("id").primaryKey().defaultRandom().notNull(),
    userId: uuid("user_id")
        .references(() => users.id, {onDelete: "cascade"}).notNull(),
    name: text("name").notNull(),
    url: text("url").notNull().unique(),
    lastFetchedAt: timestamp("last_fetched_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
        .notNull().defaultNow().$onUpdate(() => new Date())
});

export const feedsRelations = relations(feeds, (feed) => ({
    user: feed.one(users, {
        fields: [feeds.userId],
        references: [users.id]
    }),
    follows: feed.many(feed_follows)
}));

export const feed_follows = pgTable("feed_follows", {
    id: serial("id").primaryKey(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date()),
    feedId: uuid("feed_id").references(() => feeds.id).notNull(),
    userId: uuid("user_id").references(() => users.id).notNull()
}, (t) => [
    unique().on(t.userId, t.feedId)
]);

export const feedFollowsRelation = relations(feed_follows, (follow) => ({
    user: follow.one(users, {
        fields: [feed_follows.userId],
        references: [users.id]
    }),
    feed: follow.one(feeds, {
        fields: [feed_follows.feedId],
        references: [feeds.id]
    })
}))

export const posts = pgTable("posts", {
    id: serial("id").primaryKey(),
    feedId: uuid("feed_id").references(() => feeds.id).notNull(),
    title: text("title").notNull(),
    link: text("link").notNull().unique(),
    description: text("description"),
    pubDate: timestamp("published_at").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
        .notNull().defaultNow().$onUpdate(() => new Date())
})

export type Feed = typeof feeds.$inferSelect; // feeds is the table object in schema.ts
export type User = typeof users.$inferSelect;