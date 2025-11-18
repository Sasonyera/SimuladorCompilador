import { ASTNode } from "./parser";

// ============================================================================
// CÓDIGO INTERMEDIO - CUÁDRUPLOS (THREE-ADDRESS CODE)
// ============================================================================

export interface Quadruple {
  id: number;           // Número de cuádruplo
  operator: string;     // Operador: =, +, -, *, /, PRINT, IF, GOTO, etc
  arg1: string;         // Primer argumento
  arg2: string;         // Segundo argumento (o '-' si no aplica)
  result: string;       // Resultado (o '-' si no aplica)
}

export class IntermediateCodeGenerator {
  private quadruples: Quadruple[] = [];
  private tempCounter: number = 0;
  private quadCounter: number = 0;

  /**
   * GENERAR: Punto de entrada principal
   * Genera código intermedio desde el AST
   */
  public generate(ast: ASTNode): Quadruple[] {
    this.quadruples = [];
    this.tempCounter = 0;
    this.quadCounter = 0;

    this.generateNode(ast);
    return this.quadruples;
  }

  /**
   * NEW TEMP: Crea un nuevo temporal (t0, t1, t2, ...)
   */
  private newTemp(): string {
    return `t${this.tempCounter++}`;
  }

  /**
   * EMIT: Genera un nuevo cuádruplo
   */
  private emit(operator: string, arg1: string, arg2: string, result: string): void {
    this.quadruples.push({
      id: this.quadCounter++,
      operator,
      arg1,
      arg2: arg2 || "-",
      result: result || "-",
    });
  }

  /**
   * GENERATE NODE: Genera código para un nodo del AST
   * Retorna el temporal o variable donde quedó el resultado
   */
  private generateNode(node: ASTNode | null): string {
    if (!node) return "";

    switch (node.type) {
      case "Program":
        return this.generateProgram(node);

      case "VariableDeclaration":
        return this.generateVariableDeclaration(node);

      case "Assignment":
        return this.generateAssignment(node);

      case "PrintStatement":
        return this.generatePrintStatement(node);

      case "IfStatement":
        return this.generateIfStatement(node);

      case "WhileStatement":
        return this.generateWhileStatement(node);

      case "Block":
        return this.generateBlock(node);

      case "ArithmeticOperator":
        return this.generateArithmeticOperator(node);

      case "ComparisonOperator":
        return this.generateComparisonOperator(node);

      case "Number":
        return node.value || "0";

      case "Variable":
      case "Identifier":
        return node.value || "";

      default:
        return "";
    }
  }

  /**
   * GENERATE PROGRAM: Genera código para el programa completo
   */
  private generateProgram(node: ASTNode): string {
    if (node.children) {
      for (const child of node.children) {
        this.generateNode(child);
      }
    }
    return "";
  }

  /**
   * GENERATE VARIABLE DECLARATION: let x = 5;
   * Genera:
   *   t0 = 5
   *   x = t0
   */
  private generateVariableDeclaration(node: ASTNode): string {
    if (!node.children || node.children.length < 2) return "";

    const varName = node.children[0].value || "";
    const valueTemp = this.generateNode(node.children[1]);

    // Si el valor es un número directo, crear temporal
    if (!isNaN(Number(valueTemp))) {
      const temp = this.newTemp();
      this.emit("=", valueTemp, "-", temp);
      this.emit("=", temp, "-", varName);
    } else {
      // Si ya es un temporal o variable, asignar directamente
      this.emit("=", valueTemp, "-", varName);
    }

    return varName;
  }

  /**
   * GENERATE ASSIGNMENT: x = 10;
   * Genera:
   *   t0 = 10
   *   x = t0
   */
  private generateAssignment(node: ASTNode): string {
    if (!node.children || node.children.length < 2) return "";

    const varName = node.children[0].value || "";
    const valueTemp = this.generateNode(node.children[1]);

    this.emit("=", valueTemp, "-", varName);
    return varName;
  }

  /**
   * GENERATE ARITHMETIC OPERATOR: x + y
   * Genera:
   *   t0 = x + y
   */
  private generateArithmeticOperator(node: ASTNode): string {
    if (!node.children || node.children.length < 2) return "";

    const leftTemp = this.generateNode(node.children[0]);
    const rightTemp = this.generateNode(node.children[1]);
    const resultTemp = this.newTemp();

    this.emit(node.value || "+", leftTemp, rightTemp, resultTemp);
    return resultTemp;
  }

  /**
   * GENERATE COMPARISON OPERATOR: x > y
   * Genera:
   *   t0 = x > y
   */
  private generateComparisonOperator(node: ASTNode): string {
    if (!node.children || node.children.length < 2) return "";

    const leftTemp = this.generateNode(node.children[0]);
    const rightTemp = this.generateNode(node.children[1]);
    const resultTemp = this.newTemp();

    this.emit(node.value || ">", leftTemp, rightTemp, resultTemp);
    return resultTemp;
  }

  /**
   * GENERATE PRINT STATEMENT: print(x);
   * Genera:
   *   PRINT x
   */
  private generatePrintStatement(node: ASTNode): string {
    if (!node.children || node.children.length === 0) return "";

    const exprTemp = this.generateNode(node.children[0]);
    this.emit("PRINT", exprTemp, "-", "-");
    return "";
  }

  /**
   * GENERATE IF STATEMENT: if (x > 5) { ... } else { ... }
   * Genera:
   *   t0 = x > 5
   *   IF_FALSE t0 GOTO L1
   *   [código then]
   *   GOTO L2
   *   LABEL L1
   *   [código else]
   *   LABEL L2
   */
  private generateIfStatement(node: ASTNode): string {
    if (!node.children || node.children.length < 2) return "";

    const conditionTemp = this.generateNode(node.children[0]);
    const labelElse = `L${this.quadCounter}`;
    const labelEnd = `L${this.quadCounter + 1}`;

    // IF_FALSE condición GOTO labelElse
    this.emit("IF_FALSE", conditionTemp, "-", labelElse);

    // Código del then
    this.generateNode(node.children[1]);

    // Si hay else
    if (node.children.length > 2) {
      this.emit("GOTO", labelEnd, "-", "-");
      this.emit("LABEL", labelElse, "-", "-");
      this.generateNode(node.children[2]);
      this.emit("LABEL", labelEnd, "-", "-");
    } else {
      this.emit("LABEL", labelElse, "-", "-");
    }

    return "";
  }

  /**
   * GENERATE WHILE STATEMENT: while (x > 0) { ... }
   * Genera:
   *   LABEL L1
   *   t0 = x > 0
   *   IF_FALSE t0 GOTO L2
   *   [código body]
   *   GOTO L1
   *   LABEL L2
   */
  private generateWhileStatement(node: ASTNode): string {
    if (!node.children || node.children.length < 2) return "";

    const labelStart = `L${this.quadCounter}`;
    const labelEnd = `L${this.quadCounter + 1}`;

    // LABEL inicio
    this.emit("LABEL", labelStart, "-", "-");

    // Evaluar condición
    const conditionTemp = this.generateNode(node.children[0]);

    // IF_FALSE condición GOTO fin
    this.emit("IF_FALSE", conditionTemp, "-", labelEnd);

    // Código del body
    this.generateNode(node.children[1]);

    // GOTO inicio
    this.emit("GOTO", labelStart, "-", "-");

    // LABEL fin
    this.emit("LABEL", labelEnd, "-", "-");

    return "";
  }

  /**
   * GENERATE BLOCK: { statement1; statement2; }
   */
  private generateBlock(node: ASTNode): string {
    if (node.children) {
      for (const child of node.children) {
        this.generateNode(child);
      }
    }
    return "";
  }

  /**
   * GET QUADRUPLES: Retorna todos los cuádruplos generados
   */
  public getQuadruples(): Quadruple[] {
    return this.quadruples;
  }
}
