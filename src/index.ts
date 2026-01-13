// import {argv, exit} from "process";
import {
    CommandsRegistry,
    handlerAgg, handlerBrowse, handlerFeed, handlerFeeds, handlerFollow, handlerFollowing,
    handlerLogin,
    handlerRegister,
    handlerReset, handlerUnfollow, handlerUsers,
    registerCommand,
    runCommand
} from "./commands";
import {middlewareLoggedIn} from "./middelware";


async function main() {
    const args = process.argv.slice(2);

    if (process.argv.length < 3) {
        console.log("No command provided");
        process.exit(1)
    }
    const cmdName = args[0];
    const cmdArgs = args.slice(1);
    const commandsRegistry: CommandsRegistry = {};

    registerCommand(commandsRegistry, "login", handlerLogin);
    registerCommand(commandsRegistry, "register", handlerRegister);
    registerCommand(commandsRegistry, "reset", handlerReset);
    registerCommand(commandsRegistry, "users", handlerUsers);
    registerCommand(commandsRegistry, "agg", handlerAgg);
    registerCommand(commandsRegistry, "feeds", handlerFeeds);
    registerCommand(commandsRegistry, "addfeed", middlewareLoggedIn(handlerFeed));
    registerCommand(commandsRegistry, "follow", middlewareLoggedIn(handlerFollow));
    registerCommand(commandsRegistry, "following", middlewareLoggedIn(handlerFollowing));
    registerCommand(commandsRegistry, "unfollow", middlewareLoggedIn(handlerUnfollow));
    registerCommand(commandsRegistry, "browse", middlewareLoggedIn(handlerBrowse))

    await runCommand(commandsRegistry, cmdName, ...cmdArgs);
    process.exit(0)
}

main();