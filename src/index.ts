// import {argv, exit} from "process";
import {CommandsRegistry, handlerLogin, runCommand} from "./commands";

const CommandsRegistry:CommandsRegistry = {
    login: handlerLogin
}

function main() {
    console.log(process.argv);
    console.log(process.argv.length);
    if (process.argv.length < 3) {
        console.log("No command provided");
        //exit with code 1
        process.exit(1)
    }
    const cmdName = process.argv[2];
    const args = process.argv.slice(3);
    runCommand(CommandsRegistry, cmdName, ...args);
}

main();