import { readConfig, setUser } from "./config";
function main() {
    setUser("test");
    console.log(readConfig());
}

main();