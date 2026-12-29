/**
 * A utility class for tokenizing word generation patterns.
 */
export interface Token {
  type: "symbol" | "group" | "repeat";
  value?: string;
  choices?: string[];
}

export class PatternTokenizer {
  /**
   * Validates a word generation pattern.
   *
   * @param pattern - The pattern to validate.
   * @returns True if valid, throws an error otherwise.
   */
  validatePattern(pattern: string): boolean {
    let inGroup = false;
    for (const symbol of pattern) {
      if (symbol === "(") {
        if (inGroup) throw new Error("Nested groups are not supported.");
        inGroup = true;
      } else if (symbol === ")") {
        if (!inGroup) throw new Error("Unmatched closing parenthesis.");
        inGroup = false;
      }
    }
    if (inGroup) throw new Error("Unmatched opening parenthesis.");

    if (pattern.startsWith("+")) {
      throw new Error("Pattern cannot start with a repeat operator ('+').");
    }

    const groupRegex = /\(([^)]*)\)/g;
    let match: RegExpExecArray | null = groupRegex.exec(pattern);
    while (match !== null) {
      const content = match[1];
      if (content.trim() === "") {
        throw new Error("Empty groups are not allowed.");
      }
      const parts = content.split(",");
      for (const part of parts) {
        if (part.trim() === "") {
          throw new Error("Empty choices in groups are not allowed.");
        }
      }
      match = groupRegex.exec(pattern);
    }

    return true;
  }

  /**
   * Tokenizes a word generation pattern using one Unicode code point per symbol.
   *
   * @param pattern - The word generation pattern to tokenize.
   * @returns An array of Token objects parsed from the pattern.
   * @throws An Error if the pattern is invalid.
   */
  tokenize(pattern: string): Token[] {
    this.validatePattern(pattern);

    // Use the same code point boundaries as the generator uses inside groups.
    const symbols = Array.from(pattern);
    const tokens: Token[] = [];
    let i = 0;
    while (i < symbols.length) {
      if (symbols[i] === "(") {
        const endIndex = symbols.indexOf(")", i);
        const groupContent = symbols.slice(i + 1, endIndex).join("");
        const parts = groupContent.split(",");
        tokens.push({ type: "group", choices: parts });
        i = endIndex + 1;
      } else if (symbols[i] === "+") {
        tokens.push({ type: "repeat" });
        i++;
      } else {
        tokens.push({ type: "symbol", value: symbols[i] });
        i++;
      }
    }
    return tokens;
  }
}
