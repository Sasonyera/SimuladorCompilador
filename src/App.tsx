import { useState } from "react";
import { Code2, Play, SkipForward, Trash2, Download, Moon, Sun, ChevronDown } from "lucide-react";
import { Button } from "./components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Badge } from "./components/ui/badge";
import { Switch } from "./components/ui/switch";
import { Label } from "./components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./components/ui/dropdown-menu";
import { toast } from "sonner@2.0.3";
import { Toaster } from "./components/ui/sonner";
import { CodeEditor } from "./components/CodeEditor";
import { CompilerStepper } from "./components/CompilerStepper";
import { TokenTable, Token } from "./components/TokenTable";
import { ASTViewer } from "./components/ASTViewer";
import { SymbolTable, Symbol } from "./components/SymbolTable";
import { TypeRules } from "./components/TypeRules";
import { ConsoleOutput } from "./components/ConsoleOutput";
import { IntermediateCodeViewer } from "./components/IntermediateCodeViewer";
import { ExecutionViewer } from "./components/ExecutionViewer";
import { Lexer } from "./compiler/lexer";
import { Parser, ASTNode } from "./compiler/parser";
import { IntermediateCodeGenerator, Quadruple } from "./compiler/intermediateCodeGenerator";
import { VirtualMachine, ExecutionResult } from "./compiler/virtualMachine";

const COMPILER_STEPS = [
  { id: 1, label: "Lexing" },
  { id: 2, label: "Parsing (AST)" },
  { id: 3, label: "Símbolos" },
  { id: 4, label: "Tipos" },
  { id: 5, label: "Cód. Intermedio" },
  { id: 6, label: "Respuesta" },
];

const EXAMPLE_SNIPPETS = {
  basic: `let x = 5;
let y = 10;
let sum = x + y;
print(sum);`,
  advanced: `let a = 10;
let b = 20;
let isGreater = a > b;
if (isGreater) {
  print(a);
} else {
  print(b);
}`,
  complex: `let x = 5;
let y = 3.14;
let z = x + y;
let result = (z * 2) > 15;
print(result);`,
};

const SAMPLE_TOKENS: Token[] = [
  { id: 1, type: "KEYWORD", lexeme: "let", line: 1, column: 1 },
  { id: 2, type: "IDENTIFIER", lexeme: "x", line: 1, column: 5 },
  { id: 3, type: "ASSIGNMENT", lexeme: "=", line: 1, column: 7 },
  { id: 4, type: "NUMBER", lexeme: "5", line: 1, column: 9 },
  { id: 5, type: "SEMICOLON", lexeme: ";", line: 1, column: 10 },
  { id: 6, type: "KEYWORD", lexeme: "let", line: 2, column: 1 },
  { id: 7, type: "IDENTIFIER", lexeme: "y", line: 2, column: 5 },
  { id: 8, type: "ASSIGNMENT", lexeme: "=", line: 2, column: 7 },
  { id: 9, type: "NUMBER", lexeme: "10", line: 2, column: 9 },
  { id: 10, type: "SEMICOLON", lexeme: ";", line: 2, column: 11 },
  { id: 11, type: "KEYWORD", lexeme: "let", line: 3, column: 1 },
  { id: 12, type: "IDENTIFIER", lexeme: "sum", line: 3, column: 5 },
  { id: 13, type: "ASSIGNMENT", lexeme: "=", line: 3, column: 9 },
  { id: 14, type: "IDENTIFIER", lexeme: "x", line: 3, column: 11 },
  { id: 15, type: "OPERATOR", lexeme: "+", line: 3, column: 13 },
  { id: 16, type: "IDENTIFIER", lexeme: "y", line: 3, column: 15 },
  { id: 17, type: "SEMICOLON", lexeme: ";", line: 3, column: 16 },
  { id: 18, type: "IDENTIFIER", lexeme: "print", line: 4, column: 1 },
  { id: 19, type: "LPAREN", lexeme: "(", line: 4, column: 6 },
  { id: 20, type: "IDENTIFIER", lexeme: "sum", line: 4, column: 7 },
  { id: 21, type: "RPAREN", lexeme: ")", line: 4, column: 10 },
  { id: 22, type: "SEMICOLON", lexeme: ";", line: 4, column: 11 },
];

const SAMPLE_AST = {
  type: "Assignment",
  value: "=",
  children: [
    {
      type: "ArithmeticOperator",
      value: "+",
      children: [
        {
          type: "Number",
          value: "5",
        },
        {
          type: "Number",
          value: "3",
        },
      ],
    },
  ],
};

const SAMPLE_SYMBOLS: Symbol[] = [
  { name: "x", kind: "variable", type: "int", scope: "global", declLine: 1 },
  { name: "y", kind: "variable", type: "int", scope: "global", declLine: 2 },
  { name: "sum", kind: "variable", type: "int", scope: "global", declLine: 3 },
  { name: "print", kind: "function", type: "(any) -> void", scope: "global", declLine: 0 },
];

const SAMPLE_LOGS = [
  { type: "info" as const, message: "Compilación iniciada...", timestamp: "[0.001s]" },
  { type: "success" as const, message: "Análisis léxico completado: 22 tokens", timestamp: "[0.012s]" },
  { type: "success" as const, message: "Análisis sintáctico completado", timestamp: "[0.023s]" },
  { type: "success" as const, message: "Tabla de símbolos generada: 4 símbolos", timestamp: "[0.034s]" },
  { type: "success" as const, message: "Análisis de tipos completado", timestamp: "[0.045s]" },
  { type: "output" as const, message: "15", timestamp: "[0.056s]" },
  { type: "success" as const, message: "Ejecución completada exitosamente", timestamp: "[0.060s]" },
];

const SUPPORTED_FEATURES = [
  "Palabras clave (let, if, else)",
  "Asignaciones",
  "Operadores aritméticos (+, -, *, /)",
  "Operadores de comparación (>, <, ==, !=)",
  "Operadores lógicos (&&, ||, !)",
];

export default function App() {
  const [code, setCode] = useState(EXAMPLE_SNIPPETS.basic);
  const [currentStep, setCurrentStep] = useState(0);
  const [activeTab, setActiveTab] = useState("tokens");
  const [isAnalyzed, setIsAnalyzed] = useState(false);
  const [detectiveMode, setDetectiveMode] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [currentTokenHighlight, setCurrentTokenHighlight] = useState<number | undefined>();
  const [tokens, setTokens] = useState<Token[]>([]);
  const [ast, setAst] = useState<ASTNode | null>(null);
  const [symbols, setSymbols] = useState<any[]>([]); // ✅ Estado para tabla de símbolos
  const [quadruples, setQuadruples] = useState<Quadruple[]>([]);
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);
  const [logs, setLogs] = useState<{ type: "info" | "success" | "error" | "output"; message: string; timestamp: string }[]>(
    []
  );

  const handleAnalyze = () => {
    try {
      if (!code.trim()) {
        toast.error("El código está vacío", {
          description: "Por favor escribe código para analizar",
        });
        return;
      }

      const startTime = performance.now();
      
      // ============ PASO 1: LEXER ============
      const lexer = new Lexer(code);
      const newTokens = lexer.lex();
      const lexerTime = performance.now();
      
      // ============ PASO 2: PARSER ============
      const parser = new Parser(newTokens);
      const newAst = parser.parse();
      const parserTime = performance.now();

      // ============ PASO 3: TABLA DE SÍMBOLOS ============
      const symbolTable = parser.getSymbolTable();
      const newSymbols = symbolTable.getAll();
      const symbolErrors = symbolTable.getErrors();
      const symbolTime = performance.now();

      // ============ PASO 4: GENERACIÓN DE CÓDIGO INTERMEDIO ============
      const codeGenerator = new IntermediateCodeGenerator();
      const newQuadruples = codeGenerator.generate(newAst);
      const codeGenTime = performance.now();

      // ============ PASO 5: EJECUCIÓN EN MÁQUINA VIRTUAL ============
      const vm = new VirtualMachine();
      const newExecutionResult = vm.execute(newQuadruples);
      const executionTime = performance.now();

      // Actualizar estados
      setTokens(newTokens);
      setAst(newAst);
      setSymbols(newSymbols); // ✅ Guardar símbolos
      setQuadruples(newQuadruples); // ✅ Guardar cuádruplos
      setExecutionResult(newExecutionResult); // ✅ Guardar resultado de ejecución
      setIsAnalyzed(true);
      setCurrentStep(6);  // Ir al paso 6 (Respuesta - completado)
      setActiveTab("output"); // Mostrar tab de respuesta con la salida

      // ============ LOGS ============
      const newLogs = [
        {
          type: "info" as const,
          message: "Compilación iniciada...",
          timestamp: "[0.001s]",
        },
        {
          type: "success" as const,
          message: `✓ Análisis léxico completado: ${newTokens.length} tokens`,
          timestamp: `[${(lexerTime - startTime).toFixed(3)}s]`,
        },
        {
          type: "success" as const,
          message: `✓ Análisis sintáctico completado: AST generado`,
          timestamp: `[${(parserTime - startTime).toFixed(3)}s]`,
        },
        {
          type: "success" as const,
          message: `✓ Tabla de símbolos generada: ${newSymbols.length} variables`,
          timestamp: `[${(symbolTime - startTime).toFixed(3)}s]`,
        },
        {
          type: "success" as const,
          message: `✓ Código intermedio generado: ${newQuadruples.length} cuádruplos`,
          timestamp: `[${(codeGenTime - startTime).toFixed(3)}s]`,
        },
        {
          type: "success" as const,
          message: `✓ Ejecución completada: ${newExecutionResult.output.length} líneas de salida`,
          timestamp: `[${(executionTime - startTime).toFixed(3)}s]`,
        },
      ];

      // Si hay errores en el parser
      if (parser.getErrors().length > 0) {
        parser.getErrors().forEach((error) => {
          newLogs.push({
            type: "error" as const,
            message: `❌ Línea ${error.line}, Col ${error.column}: ${error.message}`,
            timestamp: `[${(parserTime - startTime).toFixed(3)}s]`,
          });
        });
      }

      setLogs(newLogs);

      toast.success("Análisis completado", {
        description: `${newTokens.length} tokens, AST generado`,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Error desconocido";
      toast.error("Error al analizar", {
        description: errorMessage,
      });
      setLogs([
        {
          type: "error" as const,
          message: `Error: ${errorMessage}`,
          timestamp: "[0.001s]",
        },
      ]);
    }
  };

  const handleStepByStep = () => {
    if (currentStep < 6) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      setIsAnalyzed(true);
      
      // Auto-switch to corresponding tab
      const tabMap = ["tokens", "ast", "symbols", "types", "intermediate", "output"];
      setActiveTab(tabMap[nextStep - 1]);
      
      // In detective mode, highlight current token
      if (detectiveMode && nextStep === 1) {
        setCurrentTokenHighlight(4);
      }
      
      toast.info(`Paso ${nextStep}: ${COMPILER_STEPS[nextStep - 1].label}`, {
        description: "Avanzando al siguiente paso del pipeline",
      });
    } else {
      toast.info("Pipeline completo", {
        description: "Ya se completaron todos los pasos",
      });
    }
  };

  const handleClear = () => {
    setCode("");
    setCurrentStep(0);
    setIsAnalyzed(false);
    setCurrentTokenHighlight(undefined);
    toast.info("Editor limpiado");
  };

  const handleExport = (format: string) => {
    toast.success(`Exportando como ${format}`, {
      description: "La descarga comenzará en breve",
    });
  };

  const handleLoadExample = (example: keyof typeof EXAMPLE_SNIPPETS) => {
    setCode(EXAMPLE_SNIPPETS[example]);
    setCurrentStep(0);
    setIsAnalyzed(false);
    toast.info("Ejemplo cargado");
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle("dark");
  };

  return (
    <div className={`min-h-screen bg-background ${isDarkMode ? "dark" : ""}`}>
      <Toaster />
      
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary">
                <Code2 className="w-6 h-6" />
              </div>
              <div>
                <h1 className="tracking-tight">MiniLang Compiler Studio</h1>
                <p className="text-sm text-muted-foreground">Compilador didáctico interactivo</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">
                    Ejemplos
                    <ChevronDown className="w-4 h-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => handleLoadExample("basic")}>
                    Básico - Variables y suma
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleLoadExample("advanced")}>
                    Avanzado - Condicionales
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleLoadExample("complex")}>
                    Complejo - Tipos mixtos
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              
              <Button variant="outline" size="icon" onClick={toggleTheme}>
                {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-12 gap-6">
          {/* Left Column - Editor */}
          <div className="col-span-4">
            <Card>
              <CardHeader>
                <CardTitle>Código de entrada</CardTitle>
                <CardDescription>Escribe o edita tu código MiniLang</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <CodeEditor 
                  value={code} 
                  onChange={setCode}
                  highlightLine={detectiveMode ? 3 : undefined}
                />
                
                {/* Supported Features */}
                <div className="space-y-2">
                  <Label>Funcionalidades soportadas</Label>
                  <div className="flex flex-wrap gap-2">
                    {SUPPORTED_FEATURES.map((feature, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-3 pt-4 border-t">
                  <div className="grid grid-cols-2 gap-2">
                    <Button onClick={handleAnalyze} className="w-full">
                      <Play className="w-4 h-4 mr-2" />
                      Analizar
                    </Button>
                    <Button onClick={handleStepByStep} variant="outline" className="w-full">
                      <SkipForward className="w-4 h-4 mr-2" />
                      Paso a paso
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <Button onClick={handleClear} variant="outline" className="w-full">
                      <Trash2 className="w-4 h-4 mr-2" />
                      Limpiar
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="w-full">
                          <Download className="w-4 h-4 mr-2" />
                          Exportar
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => handleExport("JSON")}>
                          Exportar como JSON
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleExport("PNG")}>
                          Exportar como PNG
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>

                {/* Detective Mode Toggle */}
                <div className="flex items-center justify-between pt-4 border-t">
                  <Label htmlFor="detective-mode" className="cursor-pointer">
                    Modo Detective
                  </Label>
                  <Switch
                    id="detective-mode"
                    checked={detectiveMode}
                    onCheckedChange={setDetectiveMode}
                  />
                </div>
                
                {detectiveMode && isAnalyzed && (
                  <Badge variant="outline" className="w-full justify-center">
                    cursor → Token {currentTokenHighlight || 4} (PLUS)
                  </Badge>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Pipeline */}
          <div className="col-span-8">
            <Card>
              <CardHeader>
                <CardTitle>Pipeline de compilación</CardTitle>
                <CardDescription>Visualiza cada etapa del proceso de compilación</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Stepper */}
                <CompilerStepper steps={COMPILER_STEPS} currentStep={currentStep} />

                {/* Tabs for each stage */}
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger value="tokens">Tokens</TabsTrigger>
                    <TabsTrigger value="ast">AST</TabsTrigger>
                    <TabsTrigger value="symbols">Símbolos</TabsTrigger>
                    <TabsTrigger value="types">Tipos</TabsTrigger>
                    <TabsTrigger value="intermediate">Cód. Intermedio</TabsTrigger>
                    <TabsTrigger value="output">Respuesta</TabsTrigger>
                  </TabsList>

                  <TabsContent value="tokens" className="mt-6">
                    <TokenTable 
                      tokens={tokens} 
                      highlightToken={detectiveMode ? currentTokenHighlight : undefined}
                      isEmpty={!isAnalyzed}
                    />
                  </TabsContent>

                  <TabsContent value="ast" className="mt-6">
                    <ASTViewer 
                      ast={ast}
                      isEmpty={!isAnalyzed}
                    />
                  </TabsContent>

                  <TabsContent value="symbols" className="mt-6">
                    <SymbolTable 
                      symbols={symbols}
                      isEmpty={!isAnalyzed || symbols.length === 0}
                    />
                  </TabsContent>

                  <TabsContent value="types" className="mt-6">
                    <TypeRules isEmpty={!isAnalyzed} />
                  </TabsContent>

                  <TabsContent value="intermediate" className="mt-6">
                    <IntermediateCodeViewer 
                      quadruples={quadruples}
                      isEmpty={!isAnalyzed || quadruples.length === 0}
                    />
                  </TabsContent>

                  <TabsContent value="output" className="mt-6">
                    <ExecutionViewer 
                      result={executionResult}
                      isEmpty={!isAnalyzed || !executionResult}
                    />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
