import {Config, readConfig, setUser} from "./config";
import {createUser, getUserByName, getUsers} from "./lib/db/queries/user";
import {resetDB} from "./lib/db";
import {fetchFeed} from "./lib/fetch";
import {createFeedForUser, getFeedByUrl, getFeedsForUser, getFeedsWithUser} from "./lib/db/queries/feed";
import {Feed, feedFollowsRelation, User} from "./lib/db/schema";
import {createFeedFollow, getFeedFollowsForUser} from "./lib/db/queries/feeds_follow";

export type CommandHandler = (cmdName: string, ...args: string[]) => Promise<void>;
export type CommandsRegistry = { [cmdName: string]: CommandHandler };

export const CommandsRegistry: CommandsRegistry = {
    login: handlerLogin,
    register: handlerRegister,
    reset: handlerReset,
    users: handlerUsers,
    agg: handlerAgg,
    addfeed: handlerFeed,
    feeds: handlerFeeds,
    follow: handleFollow,
    following: handlerFollowing
}

export function registerCommand(registry: CommandsRegistry, cmdName: string, handler: CommandHandler) {
    registry[cmdName] = handler;
}

export async function runCommand(registry: CommandsRegistry, cmdName: string, ...args: string[]) {
    const handler = registry[cmdName];
    if (!handler) {
        throw new Error(`Unknown command ${cmdName}`);
    }
    await handler(cmdName, ...args);
}

export async function handlerLogin(cmdName: string, ...args: string[]) {
    if (!args.length) {
        throw new Error("No username provided");
    }
    const user = await getUserByName(args[0]);
    if (!user) throw new Error("User not found");

    setUser(args[0]);
    console.log(`Logged in as ${args[0]}`);
}

export async function handlerRegister(cmdName: string, ...args: string[]) {
    if (!args.length) {
        throw new Error("No username provided");
    }

    const user = await getUserByName(args[0]);
    // console.log(user);
    if (user) throw new Error("User already exists");

    const newUser = await createUser(args[0]);
    if (!newUser) throw new Error("Failed to create user");
    setUser(args[0]);
    console.log(`Registered user ${args[0]}`);
    console.log(newUser);
}

export async function handlerReset(cmdName: string, ...args: string[]) {
    await resetDB();
}

export async function handlerUsers(cmdName: string, ...args: string[]) {
    const users = await getUsers();
    const config = readConfig();
    if (!users) throw new Error("No users provided");
    for (const user of users) {
        if (user.name === config.currentUserName) {
            console.log(`${user.name} (current)`);
        } else {
            console.log(`${user.name}`);
        }
    }
}

export async function handlerAgg(cmdName: string, ...args: string[]) {
    const url = "https://www.wagslane.dev/index.xml";
    const result = await fetchFeed(url);
    console.log(JSON.stringify(result));
}

export async function handlerFeed(cmdName: string, ...args: string[]) {
    const name = args[0];
    const url = args[1];
    if (!name || !url) {
        throw new Error("No feed name or url provided");
    }
    const result = await fetchFeed(url);
    const currentUser = readConfig().currentUserName;
    const user = await getUserByName(currentUser);
    if (!user) throw new Error("User not found");

    // console.log(typeof user.id)
    const feed = await createFeedForUser(user.id, name, url)
    if (!feed) throw new Error("Failed to create feed");
    await createFeedFollow(user.id, feed.id);
    printFeed(feed, user);
}

function printFeed(feed: Feed, user: User | null = null) {
    const name = user?.name || "Anonymous";
    console.log(`${name}: ${feed.name} (${feed.url})`);
}

export async function handlerFeeds(cmdName: string, ...args: string[]) {
    const feeds = await getFeedsWithUser();
    for (const item of feeds) {
        printFeed(item.feeds, item.users);
    }
}

export async function handleFollow(cmdName: string, ...args: string[]) {
    const url = args[0];
    const user_name = readConfig().currentUserName;
    const user = await getUserByName(user_name);
    const feed = await getFeedByUrl(url);
    if (!user) throw new Error("User not found");
    if (!feed) throw new Error("Feed not found");
    const follow = await createFeedFollow(user.id, feed.id)
    // console.log(JSON.stringify(follow, null, 2));
    printFeed(follow.feeds, follow.users);
}

export async function handlerFollowing(cmdName: string, ...args: string[]) {
    const user_name = readConfig().currentUserName;
    const user = await getUserByName(user_name);
    if (!user) throw new Error("User not found");
    const follows = await getFeedFollowsForUser(user.id);
    // console.log(JSON.stringify(follows, null, 2));
    for (const item of follows) {
        printFeed(item.feeds, user)
    }
}