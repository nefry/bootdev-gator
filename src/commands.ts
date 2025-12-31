import {Config, setUser} from "./config";
import {createUser, getUserByName} from "./lib/db/queries/user";
import {resetDB} from "./lib/db";

export type CommandHandler = (cmdName: string, ...args: string[]) => Promise<void>;
export type CommandsRegistry = { [cmdName: string]: CommandHandler };

export const CommandsRegistry: CommandsRegistry = {
    login: handlerLogin,
    register: handlerRegister,
    reset: handlerReset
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