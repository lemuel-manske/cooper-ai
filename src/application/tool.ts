import { ZodType } from 'zod';


export interface Tool<I, O> {
  readonly name: string;
  readonly description: string;
  readonly inputSchema: ZodType<I>;

  execute(input: I): Promise<O>;
}
