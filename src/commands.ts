import {Config, setUser} from "./config";

export type CommandHandler = (cmdName: string, ...args: string[]) => void;
export type CommandsRegistry = {[cmdName: string]: CommandHandler};

export function registerCommand(registry: CommandsRegistry, cmdName: string, handler: CommandHandler){
    registry[cmdName] = handler;
}

export function runCommand(registry: CommandsRegistry, cmdName: string, ...args: string[]){
    const handler = registry[cmdName];
    if (!handler) {
        throw new Error(`Unknown command ${cmdName}`);
    }
    handler(cmdName, ...args);
}

export function handlerLogin(cmdName: string, ...args: string[]) {
    if (!args.length) {
        throw new Error("No username provided");
    }
    setUser(args[0]);
    console.log(`Logged in as ${args[0]}`);
}