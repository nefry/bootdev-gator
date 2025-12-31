// import {argv, exit} from "process";
import {CommandsRegistry, handlerLogin, runCommand} from "./commands";



async function main() {
    if (process.argv.length < 3) {
        console.log("No command provided");
        process.exit(1)
    }
    const cmdName = process.argv[2];
    const args = process.argv.slice(3);
    await runCommand(CommandsRegistry, cmdName, ...args);
    process.exit(0)
}

main();