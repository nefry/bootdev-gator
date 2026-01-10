import {CommandHandler} from "./commands";
import {User} from "./lib/db/schema";
import {getUserByName} from "./lib/db/queries/user";
import {readConfig} from "./config";

type UserCommandHandler = (
    cmdName: string,
    user: User,
    ...args: string[]
) => Promise<void>;

export function middlewareLoggedIn(handler: UserCommandHandler): CommandHandler {
    return async function (cmdName: string, ...args: string[]) {
        const user_name = readConfig().currentUserName;
        const user = await getUserByName(user_name);
        if (!user) throw new Error("User not found");
        return handler(cmdName, user, ...args);
    };
}