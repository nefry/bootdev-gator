import {XMLParser} from "fast-xml-parser";
import {getNextFeedToFetch, markFeedFetched} from "../db/queries/feed";
import {createPost} from "../db/queries/post";

export type RSSFeed = {
    channel: {
        title: string;
        link: string;
        description: string;
        item: RSSItem[];
    };
};

export type RSSItem = {
    title: string;
    link: string;
    description: string;
    pubDate: string;
};

export async function fetchFeed(url: string): Promise<RSSFeed> {
    const feed = await fetch(url, {
        method: 'GET',
        headers: {
            'User-Agent': 'gator'
        }
    });
    const data = await feed.text();
    const parser = new XMLParser();
    const feedData = parser.parse(data);

    if (!feedData || !feedData.rss.channel) {
        throw new Error("Could not parse feed data");
    }

    const items: RSSItem[] = [];
    const rawItems = Array.isArray(feedData.rss.channel.item) ? feedData.rss.channel.item : (feedData.rss.channel.item ? [feedData.rss.channel.item] : [])

    if (Array.isArray(rawItems)) {
        rawItems.forEach((item) => {
            if (item.title && item.link && item.description && item.pubDate) {
                const feedItem: RSSItem = {
                    title: item.title,
                    link: item.link,
                    description: item.description,
                    pubDate: item.pubDate
                }
                // console.log(feedItem)
                items.push(feedItem);
            }
        });
    }

    const channel = {
        title: feedData.rss.channel?.title,
        link: feedData.rss.channel?.link,
        description: feedData.rss.channel?.description,
        item: items
    }

    return {
        channel: channel,
    };

}

// fetchFeed("https://www.wagslane.dev/index.xml");

export async function scrapeFeeds() {
    const feed = await getNextFeedToFetch();
    if (!feed) return;
    const feedData = await fetchFeed(feed.url);
    await markFeedFetched(feed.id);
    feedData.channel.item.forEach((item) => {
        // console.log(`${item.title} (${item.link})`);
        createPost(feed.id, item)
        console.log(JSON.stringify(item, null, 2));
        console.log(`\n`);
    })

    return feedData;
}