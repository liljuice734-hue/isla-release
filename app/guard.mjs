// Runs one command. When our program ends, for any reason, this ends the command too. So no version keeps running unseen.
import { spawn } from "node:child_process";
const [cmd, ...rest] = process.argv.slice(2), p = spawn(cmd === "node" ? process.execPath : cmd, rest, { stdio: ["ignore", "inherit", "inherit"], windowsHide: true }); let asked = false;
const stop = () => { if (asked) return; asked = true; p.kill(); setTimeout(() => p.kill("SIGKILL"), 3000).unref(); };
p.on("error", (e) => { console.error(e.code === "ENOENT" ? `The program ${cmd} was not found` : e.message); process.exit(127); }); p.on("exit", (code) => process.exit(code ?? 1));
process.stdin.on("end", stop).on("close", stop).on("error", stop).resume(); for (const s of ["SIGINT", "SIGTERM"]) process.on(s, stop);
