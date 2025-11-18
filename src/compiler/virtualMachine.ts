import { Quadruple } from "./intermediateCodeGenerator";

// ============================================================================
// MÁQUINA VIRTUAL - EJECUTA CÓDIGO INTERMEDIO
// ============================================================================

export interface ExecutionResult {
  output: string[];           // Salida del programa (print)
  memory: Map<string, any>;   // Estado de la memoria (variables + temporales)
  errors: string[];           // Errores de ejecución
  executedQuads: number;      // Cantidad de cuádruplos ejecutados
}

export class VirtualMachine {
  private memory: Map<string, any> = new Map();
  private output: string[] = [];
  private errors: string[] = [];
  private pc: number = 0; // Program Counter (índice del cuádruplo actual)
  private quadruples: Quadruple[] = [];
  private labels: Map<string, number> = new Map(); // Mapa de labels a índices

  /**
   * EXECUTE: Ejecuta una lista de cuádruplos
   */
  public execute(quadruples: Quadruple[]): ExecutionResult {
    this.memory.clear();
    this.output = [];
    this.errors = [];
    this.pc = 0;
    this.quadruples = quadruples;
    this.labels.clear();

    // Primera pasada: registrar todos los labels
    this.registerLabels();

    // Segunda pasada: ejecutar los cuádruplos
    let iterations = 0;
    const maxIterations = 10000; // Prevenir loops infinitos

    while (this.pc < this.quadruples.length && iterations < maxIterations) {
      try {
        this.executeQuadruple(this.quadruples[this.pc]);
        this.pc++;
        iterations++;
      } catch (error: any) {
        this.errors.push(`Error en cuádruplo ${this.pc}: ${error.message}`);
        break;
      }
    }

    if (iterations >= maxIterations) {
      this.errors.push("⚠️ Ejecución detenida: máximo de iteraciones alcanzado");
    }

    return {
      output: this.output,
      memory: new Map(this.memory),
      errors: this.errors,
      executedQuads: iterations,
    };
  }

  /**
   * REGISTER LABELS: Primera pasada para registrar todos los labels
   */
  private registerLabels(): void {
    for (let i = 0; i < this.quadruples.length; i++) {
      const quad = this.quadruples[i];
      if (quad.operator === "LABEL") {
        this.labels.set(quad.arg1, i);
      }
    }
  }

  /**
   * EXECUTE QUADRUPLE: Ejecuta un cuádruplo individual
   */
  private executeQuadruple(quad: Quadruple): void {
    switch (quad.operator) {
      case "=":
        this.executeAssignment(quad);
        break;

      case "+":
      case "-":
      case "*":
      case "/":
        this.executeArithmetic(quad);
        break;

      case ">":
      case "<":
      case "==":
      case "!=":
      case ">=":
      case "<=":
        this.executeComparison(quad);
        break;

      case "PRINT":
        this.executePrint(quad);
        break;

      case "IF_FALSE":
        this.executeIfFalse(quad);
        break;

      case "GOTO":
        this.executeGoto(quad);
        break;

      case "LABEL":
        // No hace nada, solo marcador
        break;

      default:
        this.errors.push(`Operador desconocido: ${quad.operator}`);
    }
  }

  /**
   * EXECUTE ASSIGNMENT: x = y
   */
  private executeAssignment(quad: Quadruple): void {
    const value = this.getValue(quad.arg1);
    this.memory.set(quad.result, value);
  }

  /**
   * EXECUTE ARITHMETIC: t0 = x + y
   */
  private executeArithmetic(quad: Quadruple): void {
    const left = this.getValue(quad.arg1);
    const right = this.getValue(quad.arg2);
    let result = 0;

    const leftNum = Number(left);
    const rightNum = Number(right);

    if (isNaN(leftNum) || isNaN(rightNum)) {
      this.errors.push(`Operación aritmética con valores no numéricos: ${left} ${quad.operator} ${right}`);
      result = 0;
    } else {
      switch (quad.operator) {
        case "+":
          result = leftNum + rightNum;
          break;
        case "-":
          result = leftNum - rightNum;
          break;
        case "*":
          result = leftNum * rightNum;
          break;
        case "/":
          if (rightNum === 0) {
            this.errors.push("⚠️ División por cero");
            result = 0;
          } else {
            result = leftNum / rightNum;
          }
          break;
      }
    }

    this.memory.set(quad.result, result);
  }

  /**
   * EXECUTE COMPARISON: t0 = x > y
   */
  private executeComparison(quad: Quadruple): void {
    const left = this.getValue(quad.arg1);
    const right = this.getValue(quad.arg2);
    let result = false;

    const leftNum = Number(left);
    const rightNum = Number(right);

    switch (quad.operator) {
      case ">":
        result = leftNum > rightNum;
        break;
      case "<":
        result = leftNum < rightNum;
        break;
      case "==":
        result = leftNum == rightNum;
        break;
      case "!=":
        result = leftNum != rightNum;
        break;
      case ">=":
        result = leftNum >= rightNum;
        break;
      case "<=":
        result = leftNum <= rightNum;
        break;
    }

    this.memory.set(quad.result, result ? 1 : 0);
  }

  /**
   * EXECUTE PRINT: PRINT x
   */
  private executePrint(quad: Quadruple): void {
    const value = this.getValue(quad.arg1);
    this.output.push(String(value));
  }

  /**
   * EXECUTE IF_FALSE: IF_FALSE t0 GOTO L1
   * Si t0 es falso (0), salta a L1
   */
  private executeIfFalse(quad: Quadruple): void {
    const condition = this.getValue(quad.arg1);
    
    // Si la condición es falsa (0 o false)
    if (!condition || condition === 0 || condition === false) {
      const label = quad.result;
      const targetPc = this.labels.get(label);
      
      if (targetPc !== undefined) {
        this.pc = targetPc - 1; // -1 porque se incrementará después
      } else {
        this.errors.push(`Label no encontrado: ${label}`);
      }
    }
  }

  /**
   * EXECUTE GOTO: GOTO L1
   */
  private executeGoto(quad: Quadruple): void {
    const label = quad.arg1;
    const targetPc = this.labels.get(label);
    
    if (targetPc !== undefined) {
      this.pc = targetPc - 1; // -1 porque se incrementará después
    } else {
      this.errors.push(`Label no encontrado: ${label}`);
    }
  }

  /**
   * GET VALUE: Obtiene el valor de un operando
   * Puede ser un número literal, una variable o un temporal
   */
  private getValue(operand: string): any {
    // Si es "-", retornar 0
    if (operand === "-") return 0;

    // Si es un número literal, retornarlo
    if (!isNaN(Number(operand))) {
      return Number(operand);
    }

    // Si es una variable o temporal, buscar en memoria
    if (this.memory.has(operand)) {
      return this.memory.get(operand);
    }

    // Si no existe, retornar 0 y registrar warning
    this.errors.push(`⚠️ Variable '${operand}' no definida, usando 0`);
    return 0;
  }

  /**
   * GET MEMORY: Retorna el estado actual de la memoria
   */
  public getMemory(): Map<string, any> {
    return new Map(this.memory);
  }

  /**
   * GET OUTPUT: Retorna la salida del programa
   */
  public getOutput(): string[] {
    return [...this.output];
  }

  /**
   * GET ERRORS: Retorna los errores de ejecución
   */
  public getErrors(): string[] {
    return [...this.errors];
  }
}
