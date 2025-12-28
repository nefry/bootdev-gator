import fs from "fs";
import os from "os";
import path from "path";

export type Config = {
    dbUrl: string,
    currentUserName: string
}

export function setUser(user_name: string): void {
    const config = readConfig();
    config.currentUserName = user_name;
    writeConfig(config);
}

export function readConfig(): Config {
    const file_path = getGatorConfigPath()
    const file = fs.readFileSync(file_path, "utf8")

    return validateConfig(JSON.parse(file));
}

function getGatorConfigPath() {
    return path.join(os.homedir(), ".gatorconfig.json");
}

function validateConfig(rawConfig: any): Config {
    return {
        dbUrl: rawConfig.db_url,
        currentUserName: rawConfig.current_user
    }
}

function writeConfig(cfg: Config): void {
    const file_path = getGatorConfigPath()
    fs.writeFileSync(file_path, JSON.stringify({
        db_url: cfg.dbUrl,
        current_user: cfg.currentUserName
    }));
}