import { z } from "zod";

import type { Tool } from "../../application/tool";

import type { Transport } from "../../domain/index.js";

export class WebMcpTransport implements Transport {
  private readonly controller = new AbortController();

  async register<I, O>(tool: Tool<I, O>): Promise<void> {
    const context = document.modelContext;

    if (!context) {
      throw new Error("WebMCP is not available");
    }

    await context.registerTool(
      {
        name: tool.name,
        description: tool.description,
        inputSchema: z.toJSONSchema(tool.inputSchema),

        execute: async (input: unknown) => {
          console.debug(`[${tool.name}] Input:`, input);
        
          const result = tool.inputSchema.safeParse(input);
        
          if (!result.success) {
            return { error: result.error.message };
          }
        
          try {
            const output = await tool.execute(result.data);
        
            console.debug(`[${tool.name}] Output:`, output);
        
            return output;
          } catch (error) {
            console.error(`[${tool.name}] Execution failed:`, error);
        
            return {
              error: error instanceof Error
                ? error.message
                : String(error)
            };
          }
        }
      },
      {
        signal: this.controller.signal
      }
    );
  }

  dispose(): void {
    this.controller.abort();
  }
}
