// ============================================================================
// TABLA DE SÍMBOLOS (SYMBOL TABLE)
// ============================================================================
// La tabla de símbolos rastrea todas las variables declaradas en el programa
// y detecta errores como:
// - Variables usadas sin ser declaradas
// - Variables declaradas múltiples veces

export interface Symbol {
  name: string;         // Nombre de la variable (ej: "x", "counter")
  type: string;         // Tipo inferido (ej: "number", "unknown")
  value?: any;          // Valor inicial si se asignó
  line: number;         // Línea donde fue declarada
  column: number;       // Columna donde fue declarada
  scope: string;        // Scope/alcance (ej: "global", "function")
  initialized: boolean; // Si tiene valor inicial
}

export interface SymbolTableError {
  type: "undeclared" | "redeclared" | "uninitialized";
  message: string;
  line: number;
  column: number;
  symbol: string;
}

export class SymbolTable {
  private symbols: Map<string, Symbol> = new Map();
  private errors: SymbolTableError[] = [];
  private currentScope: string = "global";

  /**
   * DECLARAR VARIABLE
   * Registra una nueva variable en la tabla de símbolos
   * Detecta redeclaraciones
   */
  public declare(
    name: string,
    type: string = "unknown",
    line: number,
    column: number,
    value?: any,
    initialized: boolean = false
  ): void {
    // Verificar si ya existe
    if (this.symbols.has(name)) {
      this.errors.push({
        type: "redeclared",
        message: `La variable '${name}' ya fue declarada anteriormente`,
        line,
        column,
        symbol: name,
      });
      return;
    }

    // Registrar la variable
    this.symbols.set(name, {
      name,
      type,
      value,
      line,
      column,
      scope: this.currentScope,
      initialized,
    });
  }

  /**
   * BUSCAR VARIABLE
   * Verifica si una variable existe en la tabla
   * Registra error si no está declarada
   */
  public lookup(name: string, line: number, column: number): Symbol | null {
    const symbol = this.symbols.get(name);
    
    if (!symbol) {
      this.errors.push({
        type: "undeclared",
        message: `La variable '${name}' no ha sido declarada`,
        line,
        column,
        symbol: name,
      });
      return null;
    }

    return symbol;
  }

  /**
   * ACTUALIZAR TIPO
   * Actualiza el tipo de una variable existente
   */
  public updateType(name: string, type: string): void {
    const symbol = this.symbols.get(name);
    if (symbol) {
      symbol.type = type;
    }
  }

  /**
   * ACTUALIZAR VALOR
   * Actualiza el valor de una variable existente
   */
  public updateValue(name: string, value: any): void {
    const symbol = this.symbols.get(name);
    if (symbol) {
      symbol.value = value;
      symbol.initialized = true;
    }
  }

  /**
   * VERIFICAR SI EXISTE
   * Verifica si una variable está declarada (sin registrar error)
   */
  public exists(name: string): boolean {
    return this.symbols.has(name);
  }

  /**
   * OBTENER TODAS LAS VARIABLES
   * Retorna un array con todas las variables registradas
   */
  public getAll(): Symbol[] {
    return Array.from(this.symbols.values());
  }

  /**
   * OBTENER ERRORES
   * Retorna todos los errores detectados
   */
  public getErrors(): SymbolTableError[] {
    return this.errors;
  }

  /**
   * LIMPIAR TABLA
   * Reinicia la tabla de símbolos
   */
  public clear(): void {
    this.symbols.clear();
    this.errors = [];
    this.currentScope = "global";
  }

  /**
   * CAMBIAR SCOPE
   * Cambia el scope actual (para funciones, bloques, etc)
   */
  public enterScope(scopeName: string): void {
    this.currentScope = scopeName;
  }

  /**
   * SALIR DE SCOPE
   * Vuelve al scope global
   */
  public exitScope(): void {
    this.currentScope = "global";
  }

  /**
   * OBTENER ESTADÍSTICAS
   * Retorna información resumida de la tabla
   */
  public getStats() {
    return {
      totalVariables: this.symbols.size,
      declared: this.symbols.size,
      errors: this.errors.length,
      scopes: Array.from(new Set(Array.from(this.symbols.values()).map(s => s.scope))),
    };
  }
}
