export type JsonPatchOperator =
  | {
      op: "replace" | "add" | "remove" | "test";
      path: string;
      value?: any;
    }
  | {
      op: "copy" | "move";
      from: string;
      path: string;
    };

export type JsonPatchOperators = JsonPatchOperator[];
