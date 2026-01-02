import {pgTable, timestamp, uuid, text} from "drizzle-orm/pg-core";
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
            feeds: user.many(feeds)
        }
    ));

export const feeds = pgTable("feeds", {
    id: uuid("id").primaryKey().defaultRandom().notNull(),
    userId: uuid("user_id")
        .references(()=>users.id, {onDelete: "cascade"}).notNull(),
    name: text("name").notNull(),
    url: text("url").notNull().unique(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
        .notNull().defaultNow().$onUpdate(() => new Date())
});

export const feedsRelations = relations(feeds, (feed) => ({
    user: feed.one(users, {
        fields: [feeds.userId],
        references: [users.id]
    })
}));

export type Feed = typeof feeds.$inferSelect; // feeds is the table object in schema.ts
export type User = typeof users.$inferSelect;