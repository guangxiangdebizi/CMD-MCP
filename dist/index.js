import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { cmdTool } from "./tools/cmd.js";
const server = new Server({ name: "cmd-mcp", version: "0.1.0" }, { capabilities: { tools: {} } });
const publishedTools = [
    {
        name: cmdTool.name,
        description: cmdTool.description,
        inputSchema: cmdTool.inputSchema
    }
];
server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: publishedTools
}));
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    if (name !== cmdTool.name) {
        throw new Error(`Unknown tool requested: ${name}`);
    }
    return cmdTool.run(args);
});
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
}
main().catch((error) => {
    console.error(error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map