import {Config, readConfig, setUser} from "./config";
import {createUser, getUserByName, getUsers} from "./lib/db/queries/user";
import {resetDB} from "./lib/db";
import {fetchFeed, scrapeFeeds} from "./lib/fetch";
import {createFeedForUser, getFeedByUrl, getFeedsForUser, getFeedsWithUser} from "./lib/db/queries/feed";
import {Feed, feedFollowsRelation, User} from "./lib/db/schema";
import {createFeedFollow, deleteFeedFollow, getFeedFollowsForUser} from "./lib/db/queries/feeds_follow";
import {createPost, getPostsForUser} from "./lib/db/queries/post";

export type CommandHandler = (cmdName: string, ...args: string[]) => Promise<void>;
export type CommandsRegistry = { [cmdName: string]: CommandHandler };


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

function handleError(err: Error) {
    console.error(err);
}

export async function handlerAgg(cmdName: string, time_between_reqs = "5s", ...args: string[]) {
    const timeBetweenRequests = parseDuration(time_between_reqs);
    scrapeFeeds().catch(handleError);

    const interval = setInterval(() => {
        scrapeFeeds().catch(handleError);
    }, timeBetweenRequests);

    return await new Promise<void>((resolve) => {
        process.on("SIGINT", () => {
            console.log("Shutting down feed aggregator...");
            clearInterval(interval);
            resolve();
        });
    });
}

function parseDuration(durationStr: string) {
    const regex = /^(\d+)(ms|s|m|h)$/;
    const match = durationStr.match(regex);
    if (!match) throw new Error("Invalid duration format");
    const [, value, unit] = match;
    const multiplier = {
        ms: 1,
        s: 1000,
        m: 60000,
        h: 3600000
    }[unit];
    console.log(`Collecting feeds every ${value}${unit}`);

    return multiplier? parseInt(value, 10) * multiplier: 6000;
}

export async function handlerFeed(cmdName: string, user: User, ...args: string[]) {
    const name = args[0];
    const url = args[1];
    if (!name || !url) {
        throw new Error("No feed name or url provided");
    }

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

export async function handlerFollow(cmdName: string, user: User, ...args: string[]) {
    const url = args[0];
    const feed = await getFeedByUrl(url);
    if (!feed) throw new Error("Feed not found");
    const follow = await createFeedFollow(user.id, feed.id)
    // console.log(JSON.stringify(follow, null, 2));
    printFeed(follow.feeds, follow.users);
}

export async function handlerFollowing(cmdName: string, user: User, ...args: string[]) {
    const follows = await getFeedFollowsForUser(user.id);
    // console.log(JSON.stringify(follows, null, 2));
    for (const item of follows) {
        printFeed(item.feeds, user)
    }
}

export async function handlerUnfollow(cmdName: string, user: User, ...args: string[]) {
    const url = args[0];
    if (!url) {
        throw new Error("No feed url provided");
    }
    const feed = await getFeedByUrl(url);
    if (!feed) throw new Error("Feed not found");
    await deleteFeedFollow(user.id, feed.id);
}

export async function handlerBrowse(cmdName: string, user: User, ...args: string[]) {
    const limit = args[0] ? parseInt(args[0], 10) : 2;
    const data = await getPostsForUser(user.id, limit);
    for (const item of data) {
        console.log(`${item.posts.title} (${item.posts.link})`);
    }
}