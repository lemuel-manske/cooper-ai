import type { Tool } from '../../application/tool';

export interface Transport {
  register<I, O>(tool: Tool<I, O>): Promise<void>;

  dispose(): void;
}
