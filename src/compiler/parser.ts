import { Token } from "./lexer";
import { SymbolTable } from "./symbolTable";

// ============================================================================
// DEFINICIONES DE TIPOS PARA EL AST
// ============================================================================

export interface ASTNode {
  type: string;           // Tipo del nodo: "Program", "VariableDeclaration", etc
  value?: string;         // Valor del nodo (para literales, operadores, etc)
  children?: ASTNode[];   // Hijos del nodo
  line?: number;          // Línea donde se originó
  column?: number;        // Columna donde se originó
}

export interface ParseError {
  message: string;
  line: number;
  column: number;
  token: string;
}

// ============================================================================
// CLASE PARSER
// ============================================================================

export class Parser {
  private tokens: Token[];           // Array de tokens del lexer
  private position: number = 0;       // Posición actual en el array de tokens
  private errors: ParseError[] = [];  // Errores encontrados durante el parseo
  private symbolTable: SymbolTable;   // Tabla de símbolos para rastrear variables

  constructor(tokens: Token[]) {
    this.tokens = tokens;
    this.symbolTable = new SymbolTable();
  }

  /**
   * MÉTODO PRINCIPAL: Parse
   * Comienza el proceso de parseo desde el principio
   * Retorna un AST raíz de tipo "Program" que contiene todas las declaraciones
   */
  public parse(): ASTNode {
    const statements: ASTNode[] = [];

    // Mientras no hayamos llegado al final de los tokens
    while (!this.isAtEnd()) {
      try {
        const stmt = this.parseStatement();
        if (stmt) {
          statements.push(stmt);
        }
      } catch (error) {
        // Si hay error, intentamos recuperarnos saltando tokens
        this.synchronize();
      }
    }

    return {
      type: "Program",
      children: statements,
    };
  }

  /**
   * PARSESTATEMENT
   * Determina qué tipo de statement es y lo parsea
   * 
   * Identifica:
   * - "let" → declaración de variable
   * - "if" → sentencia condicional
   * - "while" → bucle while
   * - "print" → sentencia de impresión
   * - por defecto → expresión
   */
  private parseStatement(): ASTNode | null {
    const token = this.peek();

    if (!token || this.isAtEnd()) return null;

    try {
      // Caso 1: "let x = 5;" → Variable Declaration
      if (token.lexeme === "let") {
        return this.parseVariableDeclaration();
      }

      // Caso 2: "if (x > 5) { ... }" → If Statement
      if (token.lexeme === "if") {
        return this.parseIfStatement();
      }

      // Caso 3: "while (true) { ... }" → While Statement
      if (token.lexeme === "while") {
        return this.parseWhileStatement();
      }

      // Caso 4: "print(x);" → Print Statement
      if (token.lexeme === "print") {
        return this.parsePrintStatement();
      }

      // Por defecto: intenta parsear como expresión
      return this.parseExpressionStatement();
    } catch (e) {
      this.error(`Error parseando statement: ${e}`);
      this.advance();
      return null;
    }
  }

  /**
   * PARSE VARIABLE DECLARATION
   * Parsea: let <identificador> = <expresión> ;
   * 
   * Ejemplo: let x = 10;
   * AST:
   * {
   *   type: "VariableDeclaration",
   *   children: [
   *     { type: "Identifier", value: "x" },
   *     { type: "Literal", value: "10" }
   *   ]
   * }
   */
  private parseVariableDeclaration(): ASTNode {
    const letToken = this.advance(); // consume "let"
    
    const nameToken = this.peek();
    if (!nameToken || nameToken.type !== "IDENTIFIER") {
      this.error("Se esperaba un identificador después de 'let'");
      return {
        type: "VariableDeclaration",
        children: [
          { type: "Identifier", value: "unknown" },
          { type: "Literal", value: "0" }
        ]
      };
    }
    
    this.advance(); // consume identificador

    if (!this.check("=")) {
      this.error("Se esperaba '=' en la declaración de variable");
    } else {
      this.advance(); // consume =
    }

    const value = this.parseExpression();

    // ✅ REGISTRAR EN TABLA DE SÍMBOLOS
    this.symbolTable.declare(
      nameToken.lexeme,
      "number", // Por ahora asumimos que todo es number
      nameToken.line,
      nameToken.column,
      undefined, // El valor se evaluará más tarde
      true // Está inicializada porque tiene un valor
    );

    if (!this.check(";")) {
      this.error("Se esperaba ';' al final de la declaración");
    } else {
      this.advance(); // consume ;
    }

    return {
      type: "VariableDeclaration",
      line: letToken.line,
      column: letToken.column,
      children: [
        {
          type: "Identifier",
          value: nameToken.lexeme,
          line: nameToken.line,
          column: nameToken.column,
        },
        value,
      ],
    };
  }

  /**
   * PARSE IF STATEMENT
   * Parsea: if (<condición>) { <statements> } [else { <statements> }]
   * 
   * Ejemplo: if (x > 5) { print(x); } else { print(0); }
   */
  private parseIfStatement(): ASTNode {
    const ifToken = this.consume("if", "Se esperaba 'if'");
    this.consume("(", "Se esperaba '(' después de 'if'");

    const condition = this.parseExpression();

    this.consume(")", "Se esperaba ')' después de la condición");
    this.consume("{", "Se esperaba '{' después de la condición");

    const thenBranch = this.parseBlock();

    let elseBranch: ASTNode | null = null;
    if (this.match("else")) {
      this.consume("{", "Se esperaba '{' después de 'else'");
      elseBranch = this.parseBlock();
    }

    const children: ASTNode[] = [condition, thenBranch];
    if (elseBranch) {
      children.push(elseBranch);
    }

    return {
      type: "IfStatement",
      line: ifToken.line,
      column: ifToken.column,
      children,
    };
  }

  /**
   * PARSE WHILE STATEMENT
   * Parsea: while (<condición>) { <statements> }
   * 
   * Ejemplo: while (x > 0) { print(x); }
   */
  private parseWhileStatement(): ASTNode {
    const whileToken = this.consume("while", "Se esperaba 'while'");
    this.consume("(", "Se esperaba '(' después de 'while'");

    const condition = this.parseExpression();

    this.consume(")", "Se esperaba ')' después de la condición");
    this.consume("{", "Se esperaba '{' después de la condición");

    const body = this.parseBlock();

    return {
      type: "WhileStatement",
      line: whileToken.line,
      column: whileToken.column,
      children: [condition, body],
    };
  }

  /**
   * PARSE PRINT STATEMENT
   * Parsea: print( <expresión> );
   * 
   * Ejemplo: print(x + 5);
   */
  private parsePrintStatement(): ASTNode {
    const printToken = this.advance(); // consume "print"
    
    if (!this.check("(")) {
      this.error("Se esperaba '(' después de 'print'");
    } else {
      this.advance(); // consume (
    }

    const expression = this.parseExpression();

    if (!this.check(")")) {
      this.error("Se esperaba ')' después de la expresión");
    } else {
      this.advance(); // consume )
    }
    
    if (!this.check(";")) {
      this.error("Se esperaba ';' al final");
    } else {
      this.advance(); // consume ;
    }

    return {
      type: "PrintStatement",
      line: printToken.line,
      column: printToken.column,
      children: [expression],
    };
  }

  /**
   * PARSE BLOCK
   * Parsea múltiples statements dentro de { }
   * Se usa en if, while, etc.
   */
  private parseBlock(): ASTNode {
    const statements: ASTNode[] = [];

    while (!this.check("}") && !this.isAtEnd()) {
      const stmt = this.parseStatement();
      if (stmt) {
        statements.push(stmt);
      }
    }

    this.consume("}", "Se esperaba '}' al final del bloque");

    return {
      type: "Block",
      children: statements,
    };
  }

  /**
   * PARSE EXPRESSION STATEMENT
   * Una expresión seguida de ;
   * Ejemplo: x + 5;
   */
  private parseExpressionStatement(): ASTNode {
    const expr = this.parseExpression();
    
    if (this.check(";")) {
      this.advance();
    } else {
      this.error("Se esperaba ';' al final de la expresión");
    }
    
    return expr;
  }

  /**
   * PARSE EXPRESSION
   * Parsea expresiones completas con operadores
   * Usa precedencia: primero asignación, luego comparación, luego suma/resta, luego mult/div
   * 
   * Ejemplo: x = 2 + 3 * 4 → (x = (2 + (3 * 4)))
   */
  private parseExpression(): ASTNode {
    return this.parseAssignment();
  }

  /**
   * PARSE ASSIGNMENT
   * Nivel 0 de precedencia: asignación
   * Operador: =
   * Ejemplo: x = 5 → Assignment { left: x, right: 5 }
   */
  private parseAssignment(): ASTNode {
    const expr = this.parseComparison();

    // Si encontramos un =, es una asignación
    if (this.match("=")) {
      const equals = this.previous();
      const value = this.parseAssignment(); // Recursivo para asignaciones múltiples

      // ✅ VERIFICAR: Si el lado izquierdo es una variable, verificar si está declarada
      if (expr.type === "Variable" && expr.value) {
        const varName = expr.value;
        
        // Si la variable NO existe en la tabla de símbolos, es un error
        if (!this.symbolTable.exists(varName)) {
          // Registrar como WARNING en lugar de agregar a la tabla
          this.error(
            `Variable '${varName}' usada sin declarar. Use 'let ${varName} = ...' para declararla.`
          );
        }
      }

      return {
        type: "Assignment",
        value: "=",
        line: equals.line,
        column: equals.column,
        children: [expr, value],
      };
    }

    return expr;
  }

  /**
   * PARSE COMPARISON
   * Nivel 1 de precedencia: operadores de comparación
   * Operadores: >, <, ==, !=, >=, <=
   */
  private parseComparison(): ASTNode {
    let expr = this.parseAddition();

    while (
      this.peek()?.type === "OPERATOR" &&
      [">", "<", "!", "&", "|"].includes(this.peek()?.lexeme || "")
    ) {
      const operator = this.advance();
      const right = this.parseAddition();

      expr = {
        type: "ComparisonOperator",  // Cambio: tipo más descriptivo
        value: operator.lexeme,
        line: operator.line,
        column: operator.column,
        children: [expr, right],
      };
    }

    return expr;
  }

  /**
   * PARSE ADDITION
   * Nivel 2 de precedencia: suma y resta
   * Operadores: +, -
   * 
   * Ejemplo: 2 + 3 - 1 → ((2 + 3) - 1)
   */
  private parseAddition(): ASTNode {
    let expr = this.parseMultiplication();

    while (this.match("+", "-")) {
      const operator = this.previous();
      const right = this.parseMultiplication();

      expr = {
        type: "ArithmeticOperator",  // Cambio: tipo más descriptivo
        value: operator.lexeme,
        line: operator.line,
        column: operator.column,
        children: [expr, right],
      };
    }

    return expr;
  }

  /**
   * PARSE MULTIPLICATION
   * Nivel 3 de precedencia: multiplicación y división
   * Operadores: *, /
   * 
   * Ejemplo: 2 * 3 / 4 → ((2 * 3) / 4)
   */
  private parseMultiplication(): ASTNode {
    let expr = this.parsePrimary();

    while (this.match("*", "/")) {
      const operator = this.previous();
      const right = this.parsePrimary();

      expr = {
        type: "ArithmeticOperator",  // Cambio: tipo más descriptivo
        value: operator.lexeme,
        line: operator.line,
        column: operator.column,
        children: [expr, right],
      };
    }

    return expr;
  }

  /**
   * PARSE PRIMARY
   * Nivel más bajo de precedencia: lo más básico
   * - Números: 123
   * - Identificadores: x, variable
   * - Expresiones entre paréntesis: (2 + 3)
   */
  private parsePrimary(): ASTNode {
    const token = this.peek();

    if (!token) {
      throw this.error(
        "Se esperaba una expresión pero se llegó al final del código"
      );
    }

    // Caso 1: Número literal
    if (token.type === "NUMBER") {
      const numToken = this.advance();
      return {
        type: "Number",  // Cambio: tipo más descriptivo
        value: numToken.lexeme,
        line: numToken.line,
        column: numToken.column,
      };
    }

    // Caso 2: Identificador (variable)
    if (token.type === "IDENTIFIER") {
      const idToken = this.advance();
      
      // ✅ VERIFICAR SI LA VARIABLE ESTÁ DECLARADA
      this.symbolTable.lookup(idToken.lexeme, idToken.line, idToken.column);
      
      return {
        type: "Variable",  // Cambio: tipo más descriptivo
        value: idToken.lexeme,
        line: idToken.line,
        column: idToken.column,
      };
    }

    // Caso 3: Expresión entre paréntesis
    if (token.lexeme === "(") {
      this.advance(); // consume "("
      const expr = this.parseExpression();
      this.consume(")", "Se esperaba ')' después de la expresión");
      return expr;
    }

    throw this.error(`Token inesperado: ${token.lexeme}`);
  }

  // =========================================================================
  // MÉTODOS AUXILIARES
  // =========================================================================

  /**
   * PEEK: retorna el token actual sin avanzar
   */
  private peek(): Token | undefined {
    return this.tokens[this.position];
  }

  /**
   * PREVIOUS: retorna el token anterior
   */
  private previous(): Token {
    return this.tokens[this.position - 1];
  }

  /**
   * ADVANCE: retorna el token actual y avanza a siguiente
   */
  private advance(): Token {
    if (!this.isAtEnd()) {
      this.position++;
    }
    return this.previous();
  }

  /**
   * CHECK: verifica si el token actual tiene cierto lexeme sin avanzar
   */
  private check(lexeme: string): boolean {
    if (this.isAtEnd()) return false;
    return this.peek()?.lexeme === lexeme;
  }

  /**
   * MATCH: verifica si el token actual es uno de los dados y avanza si coincide
   */
  private match(...lexemes: string[]): boolean {
    for (const lexeme of lexemes) {
      if (this.check(lexeme)) {
        this.advance();
        return true;
      }
    }
    return false;
  }

  /**
   * CONSUME: verifica que el token sea el esperado, lo consume, o lanza error
   * Pero continúa intentando parsear para mostrar más errores
   */
  private consume(expected: string, message: string): Token {
    if (this.check(expected)) {
      return this.advance();
    }

    // Log del error pero continúa
    this.error(message);
    
    // Si llegamos al final, retorna un token dummy
    if (this.isAtEnd()) {
      return {
        id: -1,
        type: "EOF",
        lexeme: "EOF",
        line: this.peek()?.line ?? 0,
        column: this.peek()?.column ?? 0,
      };
    }

    // Intenta avanzar de todas formas
    return this.advance();
  }

  /**
   * IS AT END: verifica si hemos llegado al final de los tokens
   */
  private isAtEnd(): boolean {
    return this.position >= this.tokens.length;
  }

  /**
   * ERROR: crea un error de parseo con información útil
   */
  private error(message: string): ParseError {
    const token = this.peek();
    const error: ParseError = {
      message,
      line: token?.line ?? 0,
      column: token?.column ?? 0,
      token: token?.lexeme ?? "EOF",
    };
    this.errors.push(error);
    return error;
  }

  /**
   * SYNCHRONIZE: intenta recuperarse de un error saltando tokens
   * hasta encontrar un punto donde pueda continuar
   */
  private synchronize(): void {
    this.advance();

    while (!this.isAtEnd()) {
      // Si encontramos un ; o un { nuevo, probablemente podamos continuar
      if (
        this.previous().lexeme === ";" ||
        this.check("{") ||
        this.check("let")
      ) {
        return;
      }

      this.advance();
    }
  }

  /**
   * GET ERRORS: retorna todos los errores acumulados
   */
  public getErrors(): ParseError[] {
    return this.errors;
  }

  /**
   * GET SYMBOL TABLE: retorna la tabla de símbolos construida
   */
  public getSymbolTable(): SymbolTable {
    return this.symbolTable;
  }
}
