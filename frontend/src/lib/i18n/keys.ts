import type messages from "../../../messages/uk.json";

export type ErrorKey = keyof (typeof messages)["Errors"];
export type ValidationKey = keyof (typeof messages)["Validation"];
