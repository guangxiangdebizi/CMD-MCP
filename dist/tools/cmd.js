import { spawn } from "node:child_process";
const DEFAULT_TIMEOUT_MS = 60000;
function normalizeArgs(raw) {
    if (typeof raw !== "object" || raw === null) {
        throw new Error("Arguments must be an object.");
    }
    const { command, cwd, timeoutMs } = raw;
    if (typeof command !== "string" || command.trim().length === 0) {
        throw new Error("The `command` field must be a non-empty string.");
    }
    if (cwd !== undefined && typeof cwd !== "string") {
        throw new Error("The `cwd` field must be a string when provided.");
    }
    if (timeoutMs !== undefined) {
        if (typeof timeoutMs !== "number" || !Number.isFinite(timeoutMs) || timeoutMs <= 0) {
            throw new Error("The `timeoutMs` field must be a positive number when provided.");
        }
    }
    return {
        command,
        cwd,
        timeoutMs: timeoutMs ?? DEFAULT_TIMEOUT_MS
    };
}
export const cmdTool = {
    name: "cmd.run",
    description: "Execute a Windows command via cmd.exe /c.",
    inputSchema: {
        type: "object",
        properties: {
            command: {
                type: "string",
                description: "Command string passed to cmd.exe /c. Example: dir"
            },
            cwd: {
                type: "string",
                description: "Optional working directory for the command."
            },
            timeoutMs: {
                type: "integer",
                minimum: 1000,
                maximum: 300000,
                description: "Optional timeout in milliseconds (default 60000)."
            }
        },
        required: ["command"],
        additionalProperties: false
    },
    async run(rawArgs) {
        const args = normalizeArgs(rawArgs);
        const child = spawn("cmd.exe", ["/d", "/s", "/c", args.command], {
            cwd: args.cwd,
            windowsHide: true,
            stdio: ["ignore", "pipe", "pipe"]
        });
        let stdout = "";
        let stderr = "";
        let timedOut = false;
        child.stdout?.setEncoding("utf8");
        child.stderr?.setEncoding("utf8");
        child.stdout?.on("data", (chunk) => {
            stdout += chunk;
        });
        child.stderr?.on("data", (chunk) => {
            stderr += chunk;
        });
        const timeout = setTimeout(() => {
            timedOut = true;
            child.kill("SIGTERM");
        }, args.timeoutMs);
        const exitCode = await new Promise((resolve, reject) => {
            child.once("error", (error) => {
                clearTimeout(timeout);
                reject(error);
            });
            child.once("close", (code) => {
                clearTimeout(timeout);
                resolve(code);
            });
        });
        if (timedOut) {
            return {
                content: [
                    {
                        type: "text",
                        text: [
                            "Command timed out.",
                            `Timeout: ${args.timeoutMs} ms`,
                            `Command: ${args.command}`,
                            stdout ? `\nSTDOUT:\n${stdout.trimEnd()}` : "",
                            stderr ? `\nSTDERR:\n${stderr.trimEnd()}` : ""
                        ].filter(Boolean).join("\n")
                    }
                ],
                isError: true
            };
        }
        const textBlocks = [
            `Exit code: ${exitCode ?? "null"}`,
            stdout ? `\nSTDOUT:\n${stdout.trimEnd()}` : "",
            stderr ? `\nSTDERR:\n${stderr.trimEnd()}` : ""
        ].filter(Boolean).join("\n");
        return {
            content: [
                {
                    type: "text",
                    text: textBlocks.length > 0 ? textBlocks : "Command completed with no output."
                }
            ],
            isError: exitCode !== 0
        };
    }
};
//# sourceMappingURL=cmd.js.map