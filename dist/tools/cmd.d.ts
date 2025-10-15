import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
export declare const cmdTool: {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            command: {
                type: string;
                description: string;
            };
            cwd: {
                type: string;
                description: string;
            };
            timeoutMs: {
                type: string;
                minimum: number;
                maximum: number;
                description: string;
            };
        };
        required: string[];
        additionalProperties: boolean;
    };
    run(rawArgs: unknown): Promise<CallToolResult>;
};
export type CmdTool = typeof cmdTool;
