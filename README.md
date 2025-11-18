# 📚 SIMULADOR DE COMPILADOR MINILANG

## 🎯 ¿Qué es este proyecto?

Este es un **simulador educativo de compilador** que demuestra las fases principales del proceso de compilación de manera visual e interactiva. Está diseñado para fines académicos y de exposición, permitiendo a estudiantes y profesores entender cómo funciona un compilador internamente.

---

## 💻 Lenguaje que compila: **MiniLang**

El simulador procesa un **lenguaje de programación simplificado llamado MiniLang**, diseñado específicamente para demostrar conceptos de compiladores de forma clara y didáctica.

### ✅ Operaciones Soportadas:

#### 1. **Operaciones Algebraicas**
```minilang
x + y          // Suma
x - y          // Resta
x * y          // Multiplicación
x / y          // División
```

#### 2. **Declaraciones de Variables**
```minilang
let x = 10;          // Declaración con inicialización
let y = 5 + 3;       // Declaración con expresión
```

#### 3. **Asignaciones**
```minilang
x = 20;              // Asignación simple
sum = x + y;         // Asignación con expresión
```

#### 4. **Condicionales**
```minilang
if (x > 5) {
    print(x);
} else {
    print(0);
}
```

#### 5. **Bucles**
```minilang
while (x > 0) {
    print(x);
    x = x - 1;
}
```

#### 6. **Salida de Datos**
```minilang
print(x);            // Imprime el valor de x
print(x + y);        // Imprime el resultado de una expresión
```

#### 7. **Operadores de Comparación**
```minilang
x > y               // Mayor que
x < y               // Menor que
x == y              // Igual a
x != y              // Diferente de
```

### 📝 Ejemplo Completo de Código MiniLang:

```minilang
let x = 5;
let y = 10;
let sum = x + y;

print(sum);

if (sum > 10) {
    print(x);
} else {
    print(y);
}

while (x > 0) {
    print(x);
    x = x - 1;
}
```

### ⚠️ IMPORTANTE:
**MiniLang NO es JavaScript, Java, Python ni C**. Es un lenguaje creado específicamente para este simulador educativo con sintaxis simple y clara, diseñado para facilitar la comprensión del proceso de compilación.

---

## 🛠️ Tecnologías Utilizadas para CREAR el Simulador

El simulador está construido con tecnologías web modernas:

| Tecnología | Versión | Uso |
|------------|---------|-----|
| **TypeScript** | 5.x | Lenguaje principal del proyecto |
| **React** | 18.3+ | Framework para la interfaz de usuario |
| **Vite** | 6.3+ | Herramienta de construcción rápida |
| **Tailwind CSS** | 3.x | Framework de estilos CSS |
| **shadcn/ui** | Latest | Componentes UI prediseñados |
| **React Flow** | Latest | Visualización de árboles AST |
| **Sonner** | Latest | Notificaciones toast |

### Arquitectura del Proyecto:

```
src/
├── compiler/          # Lógica del compilador
│   ├── lexer.ts      # Análisis léxico
│   ├── parser.ts     # Análisis sintáctico
│   └── symbolTable.ts # Tabla de símbolos
├── components/        # Componentes React
│   ├── CodeEditor.tsx
│   ├── TokenTable.tsx
│   ├── ASTViewer.tsx
│   ├── SymbolTable.tsx
│   └── CompilerStepper.tsx
└── App.tsx           # Componente principal
```

---

## 🔄 Etapas del Proceso de Compilación

### ✅ **FASE 1: ANÁLISIS LÉXICO (Lexing)** - COMPLETADO ✓

**¿Qué hace?**
- Convierte el código fuente (texto plano) en una secuencia de **tokens**
- Un token es la unidad léxica más pequeña con significado

**Ejemplo:**
```minilang
Entrada: "let x = 5;"

Salida (Tokens):
┌────────┬────────────┬────────┬───────┬─────────┐
│ ID     │ Tipo       │ Lexema │ Línea │ Columna │
├────────┼────────────┼────────┼───────┼─────────┤
│ 1      │ KEYWORD    │ let    │ 1     │ 1       │
│ 2      │ IDENTIFIER │ x      │ 1     │ 5       │
│ 3      │ ASSIGNMENT │ =      │ 1     │ 7       │
│ 4      │ NUMBER     │ 5      │ 1     │ 9       │
│ 5      │ SEMICOLON  │ ;      │ 1     │ 10      │
└────────┴────────────┴────────┴───────┴─────────┘
```

**Visualización:** Tabla interactiva con todos los tokens identificados

**Características:**
- ✅ Identifica números enteros
- ✅ Identifica palabras clave (`let`, `if`, `while`, `print`)
- ✅ Identifica identificadores de variables
- ✅ Identifica operadores aritméticos (`+`, `-`, `*`, `/`)
- ✅ Identifica operadores de asignación (`=`)
- ✅ Identifica delimitadores (`;`, `(`, `)`, `{`, `}`)
- ✅ Rastrea posición (línea y columna) de cada token
- ⏳ Pendiente: Strings literales (`"texto"`)
- ⏳ Pendiente: Comentarios (`//`, `/* */`)
- ⏳ Pendiente: Operadores compuestos (`==`, `!=`, `<=`, `>=`)

---

### ✅ **FASE 2: ANÁLISIS SINTÁCTICO (Parsing)** - COMPLETADO ✓

**¿Qué hace?**
- Verifica que la estructura del código sea correcta según la gramática
- Construye un **Árbol de Sintaxis Abstracta (AST)** que representa la estructura del programa

**Ejemplo:**
```minilang
Entrada (Tokens): let x = 5 + 3;

AST Generado:
       VariableDeclaration
              │
    ┌─────────┴─────────┐
Variable(x)      ArithmeticOperator(+)
                        │
                  ┌─────┴─────┐
              Number(5)   Number(3)
```

**Visualización:** Árbol gráfico interactivo con:
- Nodos coloreados por tipo
- Zoom y navegación
- Botón "Ver Completo" para ver JSON del AST

**Características:**
- ✅ Parsea declaraciones de variables
- ✅ Parsea asignaciones
- ✅ Parsea expresiones aritméticas con precedencia correcta
- ✅ Parsea condicionales `if/else`
- ✅ Parsea bucles `while`
- ✅ Parsea llamadas a `print()`
- ✅ Manejo de errores con recuperación
- ✅ Genera mensajes de error descriptivos

---

### ✅ **FASE 3: TABLA DE SÍMBOLOS** - COMPLETADO ✓

**¿Qué hace?**
- Rastrea todas las **variables declaradas** en el programa
- Almacena información sobre cada variable: nombre, tipo, scope, inicialización
- Detecta errores como:
  - Variables usadas sin declarar
  - Variables declaradas múltiples veces

**Ejemplo:**
```minilang
Entrada:
let x = 5;
let y = 10;
sum = x + y;    // ⚠️ sum no declarada

Tabla de Símbolos:
┌────────┬────────┬────────┬──────────────┬───────┬─────────┐
│ Nombre │ Tipo   │ Scope  │ Inicializada │ Línea │ Columna │
├────────┼────────┼────────┼──────────────┼───────┼─────────┤
│ x      │ number │ global │ Sí           │ 1     │ 5       │
│ y      │ number │ global │ Sí           │ 2     │ 5       │
└────────┴────────┴────────┴──────────────┴───────┴─────────┘

Errores:
⚠️ Variable 'sum' usada sin declarar en línea 3
```

**Visualización:** Tabla con todas las variables declaradas

**Características:**
- ✅ Registra variables declaradas con `let`
- ✅ Detecta variables usadas sin declarar
- ✅ Detecta redeclaraciones
- ✅ Rastrea si una variable está inicializada
- ✅ Almacena posición de declaración
- ⏳ Pendiente: Soporte para múltiples scopes (funciones)
- ⏳ Pendiente: Validación de scope (variables locales vs globales)

---

### ⏳ **FASE 4: ANÁLISIS SEMÁNTICO (Type Checking)** - PENDIENTE

**¿Qué hace?**
- Valida que las operaciones tengan sentido según los tipos de datos
- Detecta errores como sumar un número con texto

**Ejemplo:**
```minilang
let x = 5;
let y = "texto";
let z = x + y;    // ❌ ERROR: No se puede sumar number + string
```

**Estado:** Por implementar

**Características planeadas:**
- ⏳ Inferencia de tipos de variables
- ⏳ Validación de operaciones entre tipos compatibles
- ⏳ Detección de conversiones implícitas inválidas
- ⏳ Mensajes de error claros sobre conflictos de tipos

---

### ⏳ **FASE 5: GENERACIÓN DE CÓDIGO / EJECUCIÓN** - PENDIENTE

**¿Qué hace?**
- Ejecuta el código interpretando el AST
- Muestra la salida del programa en la consola

**Ejemplo:**
```minilang
let x = 5;
let y = 10;
print(x + y);

Salida:
> 15
```

**Estado:** Por implementar

**Características planeadas:**
- ⏳ Evaluador/intérprete de expresiones aritméticas
- ⏳ Ejecución de condicionales `if/else`
- ⏳ Ejecución de bucles `while`
- ⏳ Implementación funcional de `print()`
- ⏳ Consola de salida interactiva

---

## 📊 Características Visuales del Simulador

### 🎨 **1. Pipeline Interactivo**

Muestra visualmente las 5 etapas del compilador con indicadores de progreso:

```
┌──────┐     ┌──────┐     ┌──────┐     ┌──────┐     ┌──────┐
│  ✓   │ --> │  ✓   │ --> │  ✓   │ --> │  3   │ --> │  4   │
└──────┘     └──────┘     └──────┘     └──────┘     └──────┘
 Lexing     Parsing     Símbolos      Tipos      Respuesta
```

### 📑 **2. Pestañas de Resultados**

| Pestaña | Contenido | Estado |
|---------|-----------|--------|
| **Tokens** | Tabla detallada del análisis léxico | ✅ Funcional |
| **AST** | Árbol visual interactivo con zoom | ✅ Funcional |
| **Símbolos** | Tabla de variables declaradas | ✅ Funcional |
| **Tipos** | Información de análisis de tipos | ⏳ Pendiente |
| **Respuesta** | Salida de la ejecución del programa | ⏳ Pendiente |

### 🎯 **3. Editor de Código**

- Números de línea
- Resaltado de sintaxis básico
- Botones de acción: Analizar, Limpiar, Paso a paso, Exportar
- Ejemplos precargados
- Modo Detective (resaltado de errores)
- Modo oscuro/claro

### 🎨 **4. Visualización del AST**

- Nodos coloreados por tipo:
  - 🟣 Variables (morado)
  - 🟢 Números (verde)
  - 🔵 Operadores aritméticos (azul)
  - 🟠 Operadores de comparación (naranja)
  - ⚫ Asignaciones (gris)
  - 🔷 Llamadas a funciones (índigo)
- Conexiones animadas entre nodos
- Botón "Ver Completo" para inspeccionar JSON
- Zoom y navegación

---

## 🎓 Propósito Educativo

Este simulador permite a estudiantes y profesores:

| Objetivo | Descripción |
|----------|-------------|
| ✅ **Visualizar** | Cómo un compilador procesa código paso a paso |
| ✅ **Entender** | La diferencia entre tokens, AST y símbolos |
| ✅ **Experimentar** | Con código simple y ver resultados inmediatos |
| ✅ **Aprender** | Conceptos de compiladores de forma interactiva |
| ✅ **Practicar** | Escribiendo código y viendo el proceso completo |
| ✅ **Depurar** | Identificando errores léxicos, sintácticos y semánticos |

---

## 📈 Estado Actual del Proyecto

### Resumen de Completitud:

| Fase | Estado | Funcionalidad | Completado |
|------|--------|---------------|------------|
| **Lexer** | ✅ | Tokenización completa | 95% |
| **Parser** | ✅ | AST + estructuras de control | 90% |
| **Símbolos** | ✅ | Rastreo de variables | 95% |
| **Tipos** | ❌ | No iniciado | 0% |
| **Evaluador** | ❌ | No iniciado | 0% |
| **UI/UX** | ✅ | Interfaz completa | 85% |

### Funcionalidades Implementadas:

#### ✅ Completadas:
- [x] Análisis léxico completo
- [x] Tabla de tokens con información detallada
- [x] Análisis sintáctico con gramática completa
- [x] Generación de AST
- [x] Visualización gráfica del AST
- [x] Tabla de símbolos funcional
- [x] Detección de variables no declaradas
- [x] Detección de redeclaraciones
- [x] Manejo de errores con recuperación
- [x] Pipeline visual de etapas
- [x] Editor de código con números de línea
- [x] Modo oscuro/claro
- [x] Ejemplos precargados

#### ⏳ En Progreso:
- [ ] Arreglar visualización de "Inicializada" en tabla de símbolos
- [ ] Mejorar mensajes de error
- [ ] Agregar más operadores (==, !=, <=, >=)

#### 📋 Pendientes:
- [ ] Análisis de tipos básico
- [ ] Evaluador/intérprete para ejecutar código
- [ ] Implementación de `print()` funcional
- [ ] Salida en pestaña "Respuesta"
- [ ] Modo "paso a paso" interactivo
- [ ] Exportar resultados del análisis
- [ ] Soporte para comentarios en el código
- [ ] Soporte para strings literales
- [ ] Resaltado de errores en el editor

---

## 🚀 Próximos Pasos Prioritarios

### Para la Exposición:

1. **✅ CRÍTICO:** Arreglar visualización de "Inicializada" (texto en blanco)
2. **⏳ IMPORTANTE:** Implementar análisis de tipos básico
3. **⏳ IMPORTANTE:** Crear evaluador para ejecutar código simple
4. **⏳ IMPORTANTE:** Mostrar salida en pestaña "Respuesta"
5. **⏳ DESEABLE:** Mejorar mensajes de error

### Mejoras Futuras:

- Soporte para funciones personalizadas
- Debugger paso a paso visual
- Comparación de código antes/después
- Exportar AST a diferentes formatos
- Histórico de ejecuciones
- Tests automatizados

---

## 📖 Cómo Usar el Simulador

### 1. Escribir Código
```minilang
let x = 10;
let y = 5;
print(x + y);
```

### 2. Hacer Clic en "Analizar"

### 3. Ver Resultados en las Pestañas:

- **Tokens:** Ver la tokenización
- **AST:** Ver el árbol sintáctico
- **Símbolos:** Ver variables declaradas
- **Tipos:** (Pendiente) Ver tipos inferidos
- **Respuesta:** (Pendiente) Ver salida del programa

---

## 🎯 Conceptos de Compiladores Demostrados

### 1. **Análisis Léxico**
- Tokenización
- Reconocimiento de patrones
- Manejo de espacios en blanco
- Identificación de palabras clave

### 2. **Análisis Sintáctico**
- Gramáticas libres de contexto
- Parsing descendente recursivo
- Árboles de sintaxis abstracta
- Precedencia de operadores

### 3. **Análisis Semántico**
- Tabla de símbolos
- Verificación de declaraciones
- Scope de variables
- (Pendiente) Sistema de tipos

### 4. **Generación de Código**
- (Pendiente) Interpretación de AST
- (Pendiente) Evaluación de expresiones
- (Pendiente) Ejecución de control de flujo

---

## 📝 Notas Técnicas

### Decisiones de Diseño:

1. **Parser Descendente Recursivo:** Fácil de entender e implementar
2. **Recuperación de Errores:** Muestra múltiples errores en una pasada
3. **AST sobre CST:** Estructura más simple y útil
4. **Inferencia de Tipos:** Asume `number` por defecto
5. **Scope Global:** Solo un scope por ahora (simplificación educativa)

### Limitaciones Conocidas:

- No soporta tipos de datos complejos (arrays, objetos)
- No soporta funciones definidas por el usuario
- No soporta strings literales
- No soporta comentarios
- Scope limitado a global

---

## 🙏 Créditos y Referencias

### Inspiración:
- Compiladores: Principios, Técnicas y Herramientas (Libro del Dragón)
- Crafting Interpreters (Robert Nystrom)
- Modern Compiler Implementation (Andrew Appel)

### Tecnologías:
- React.js - Meta/Facebook
- TypeScript - Microsoft
- Vite - Evan You
- Tailwind CSS - Adam Wathan
- shadcn/ui - shadcn

---

## 📧 Contacto y Soporte

**Proyecto Educativo** - Simulador de Compilador MiniLang

**Propósito:** Demostración académica de conceptos de compiladores

**Fecha:** Noviembre 2025

---

**¡Explora, aprende y experimenta con el proceso de compilación!** 🚀📚
