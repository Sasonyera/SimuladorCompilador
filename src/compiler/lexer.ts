// Token Interface
export interface Token {
  id: number;
  type: string;
  lexeme: string;
  line: number;
  column: number;
}

// Lexer Class - Análisis Léxico
export class Lexer {
  private input: string;
  private position: number = 0;
  private line: number = 1;
  private column: number = 1;
  private tokens: Token[] = [];
  private tokenId: number = 0;

  // Palabras clave del lenguaje
  private keywords = new Set([
    "let",
    "if",
    "else",
    "print",
    "while",
    "for",
    "function",
    "return",
    "true",
    "false",
  ]);

  // Operadores simples
  private operators = new Set(["+", "-", "*", "/", "=", ">", "<", "!", "&", "|", "%"]);

  // Caracteres especiales
  private punctuation = new Set(["(", ")", "{", "}", ";", ",", "."]);

  constructor(input: string) {
    this.input = input;
  }

  /**
   * Método principal que realiza el análisis léxico
   */
  public lex(): Token[] {
    this.tokens = [];
    this.tokenId = 0;
    this.position = 0;
    this.line = 1;
    this.column = 1;

    while (this.position < this.input.length) {
      const char = this.input[this.position];

      // Saltar espacios en blanco
      if (this.isWhitespace(char)) {
        if (char === "\n") {
          this.line++;
          this.column = 1;
        } else {
          this.column++;
        }
        this.position++;
        continue;
      }

      // Saltar comentarios
      if (char === "/" && this.peek() === "/") {
        this.skipLineComment();
        continue;
      }

      if (char === "/" && this.peek() === "*") {
        this.skipBlockComment();
        continue;
      }

      // Números
      if (this.isDigit(char)) {
        this.scanNumber();
        continue;
      }

      // Identificadores y palabras clave
      if (this.isAlpha(char)) {
        this.scanIdentifierOrKeyword();
        continue;
      }

      // Operadores y signos especiales
      if (this.operators.has(char)) {
        this.scanOperator();
        continue;
      }

      // Puntuación
      if (this.punctuation.has(char)) {
        this.addToken(this.getTokenType(char), char);
        this.position++;
        this.column++;
        continue;
      }

      // Carácter desconocido
      console.warn(
        `Carácter no reconocido: '${char}' en línea ${this.line}, columna ${this.column}`
      );
      this.position++;
      this.column++;
    }

    return this.tokens;
  }

  /**
   * Escanea un número (entero o decimal)
   */
  private scanNumber(): void {
    const startLine = this.line;
    const startColumn = this.column;
    let number = "";

    while (this.isDigit(this.input[this.position])) {
      number += this.input[this.position];
      this.position++;
      this.column++;
    }

    // Soportar números decimales
    if (this.input[this.position] === "." && this.isDigit(this.input[this.position + 1])) {
      number += ".";
      this.position++;
      this.column++;

      while (this.isDigit(this.input[this.position])) {
        number += this.input[this.position];
        this.position++;
        this.column++;
      }
    }

    this.tokens.push({
      id: ++this.tokenId,
      type: "NUMBER",
      lexeme: number,
      line: startLine,
      column: startColumn,
    });
  }

  /**
   * Escanea identificadores y palabras clave
   */
  private scanIdentifierOrKeyword(): void {
    const startLine = this.line;
    const startColumn = this.column;
    let identifier = "";

    while (this.isAlphaNumeric(this.input[this.position])) {
      identifier += this.input[this.position];
      this.position++;
      this.column++;
    }

    const type = this.keywords.has(identifier) ? "KEYWORD" : "IDENTIFIER";

    this.tokens.push({
      id: ++this.tokenId,
      type,
      lexeme: identifier,
      line: startLine,
      column: startColumn,
    });
  }

  /**
   * Escanea operadores (incluyendo operadores compuestos)
   */
  private scanOperator(): void {
    const startLine = this.line;
    const startColumn = this.column;
    const char = this.input[this.position];

    // Operadores compuestos
    if (char === "=" && this.peek() === "=") {
      this.addToken("OPERATOR", "==", startLine, startColumn);
      this.position += 2;
      this.column += 2;
      return;
    }

    if (char === "!" && this.peek() === "=") {
      this.addToken("OPERATOR", "!=", startLine, startColumn);
      this.position += 2;
      this.column += 2;
      return;
    }

    if (char === "&" && this.peek() === "&") {
      this.addToken("OPERATOR", "&&", startLine, startColumn);
      this.position += 2;
      this.column += 2;
      return;
    }

    if (char === "|" && this.peek() === "|") {
      this.addToken("OPERATOR", "||", startLine, startColumn);
      this.position += 2;
      this.column += 2;
      return;
    }

    if (char === "<" && this.peek() === "=") {
      this.addToken("OPERATOR", "<=", startLine, startColumn);
      this.position += 2;
      this.column += 2;
      return;
    }

    if (char === ">" && this.peek() === "=") {
      this.addToken("OPERATOR", ">=", startLine, startColumn);
      this.position += 2;
      this.column += 2;
      return;
    }

    // Operador de asignación
    if (char === "=" && this.peek() !== "=") {
      this.addToken("ASSIGNMENT", "=", startLine, startColumn);
      this.position++;
      this.column++;
      return;
    }

    // Operadores simples
    this.addToken("OPERATOR", char, startLine, startColumn);
    this.position++;
    this.column++;
  }

  /**
   * Salta comentarios de línea
   */
  private skipLineComment(): void {
    while (this.input[this.position] !== "\n" && this.position < this.input.length) {
      this.position++;
      this.column++;
    }
  }

  /**
   * Salta comentarios de bloque
   */
  private skipBlockComment(): void {
    this.position += 2; // Saltar /*
    this.column += 2;

    while (this.position < this.input.length - 1) {
      if (this.input[this.position] === "*" && this.input[this.position + 1] === "/") {
        this.position += 2;
        this.column += 2;
        return;
      }

      if (this.input[this.position] === "\n") {
        this.line++;
        this.column = 1;
      } else {
        this.column++;
      }

      this.position++;
    }
  }

  /**
   * Helpers
   */
  private isWhitespace(char: string): boolean {
    return /\s/.test(char);
  }

  private isDigit(char: string): boolean {
    return /[0-9]/.test(char);
  }

  private isAlpha(char: string): boolean {
    return /[a-zA-Z_]/.test(char);
  }

  private isAlphaNumeric(char: string): boolean {
    return /[a-zA-Z0-9_]/.test(char);
  }

  private peek(): string {
    return this.input[this.position + 1] || "";
  }

  private getTokenType(char: string): string {
    const typeMap: Record<string, string> = {
      "(": "LPAREN",
      ")": "RPAREN",
      "{": "LBRACE",
      "}": "RBRACE",
      ";": "SEMICOLON",
      ",": "COMMA",
      ".": "DOT",
    };
    return typeMap[char] || "UNKNOWN";
  }

  private addToken(type: string, lexeme: string, line?: number, column?: number): void {
    this.tokens.push({
      id: ++this.tokenId,
      type,
      lexeme,
      line: line || this.line,
      column: column || this.column,
    });
  }
}
