# 🚀 Guía para Subir el Proyecto a GitHub

## ✅ Archivos Creados

- ✓ `.gitignore` - Ignora archivos innecesarios (node_modules, dist, etc.)
- ✓ `.gitattributes` - Normaliza line endings y maneja archivos binarios

---

## 📋 Pasos para Subir a GitHub

### 1️⃣ Inicializar Repositorio Local

```bash
# En la carpeta del proyecto
cd /home/sasonyera/Escritorio/CompiladoresSImulator

# Inicializar Git
git init

# Verificar estado
git status
```

### 2️⃣ Configurar Git (Si es primera vez)

```bash
# Configurar tu nombre
git config --global user.name "Tu Nombre"

# Configurar tu email
git config --global user.email "tu-email@ejemplo.com"
```

### 3️⃣ Agregar Archivos al Staging

```bash
# Agregar todos los archivos (respetando .gitignore)
git add .

# Verificar qué se va a subir
git status
```

**Deberías ver:**
- ✅ Archivos en `src/`
- ✅ Archivos de configuración (`package.json`, `vite.config.ts`, etc.)
- ✅ Documentación (`.md` files)
- ❌ NO debería aparecer `node_modules/`
- ❌ NO debería aparecer `dist/` o `build/`

### 4️⃣ Hacer el Primer Commit

```bash
git commit -m "🎉 Initial commit: MiniLang Compiler Simulator

- Implementa lexer, parser, y generador de código intermedio
- Incluye tabla de símbolos y máquina virtual
- UI interactiva con React + TypeScript + Vite
- 6 fases del compilador visualizadas"
```

### 5️⃣ Crear Repositorio en GitHub

1. Ve a https://github.com/new
2. Nombre del repositorio: `minilang-compiler-simulator` (o el que prefieras)
3. Descripción: "Educational compiler simulator with intermediate code generation"
4. **NO** marques "Add README" (ya tienes uno)
5. **NO** marques "Add .gitignore" (ya tienes uno)
6. Click en "Create repository"

### 6️⃣ Conectar Repositorio Local con GitHub

```bash
# Copiar el comando que GitHub te muestra, algo como:
git remote add origin https://github.com/TU-USUARIO/minilang-compiler-simulator.git

# O si usas SSH:
git remote add origin git@github.com:TU-USUARIO/minilang-compiler-simulator.git

# Cambiar rama a 'main' (si es necesario)
git branch -M main
```

### 7️⃣ Subir el Código

```bash
# Push inicial
git push -u origin main

# Si pide autenticación, usa tu token de GitHub (no la contraseña)
```

---

## 🔐 Autenticación en GitHub

### Opción A: HTTPS con Token (Recomendado)

1. Ve a GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Click "Generate new token (classic)"
3. Marca el scope `repo` (acceso completo a repositorios)
4. Copia el token generado
5. Cuando Git pida contraseña, usa el token

### Opción B: SSH (Más cómodo a largo plazo)

```bash
# Generar clave SSH
ssh-keygen -t ed25519 -C "tu-email@ejemplo.com"

# Copiar la clave pública
cat ~/.ssh/id_ed25519.pub

# Ir a GitHub → Settings → SSH and GPG keys → New SSH key
# Pegar la clave y guardar
```

---

## 📊 Verificación Post-Push

### En GitHub deberías ver:

```
TU-USUARIO/minilang-compiler-simulator
├── 📁 src/
│   ├── 📁 compiler/
│   │   ├── lexer.ts
│   │   ├── parser.ts
│   │   ├── symbolTable.ts
│   │   ├── intermediateCodeGenerator.ts
│   │   └── virtualMachine.ts
│   ├── 📁 components/
│   └── App.tsx
├── 📁 public/
├── 📄 package.json
├── 📄 vite.config.ts
├── 📄 README.md
├── 📄 PROYECTO_README.md
├── 📄 TESTING_GUIDE.md
└── 📄 CLEANUP_REPORT.md

❌ NO deberías ver:
├── 📁 node_modules/  ← Ignorado
├── 📁 dist/          ← Ignorado
└── 📁 build/         ← Ignorado
```

---

## 📦 Tamaño del Repositorio

| Carpeta | Tamaño | Estado |
|---------|--------|--------|
| `src/` | ~500 KB | ✅ Se sube |
| `public/` | ~50 KB | ✅ Se sube |
| Configuración | ~100 KB | ✅ Se sube |
| Documentación | ~150 KB | ✅ Se sube |
| **node_modules/** | **~200 MB** | ❌ NO se sube |
| **dist/** | **~1 MB** | ❌ NO se sube |
| **TOTAL EN GITHUB** | **~800 KB** | ✅ Óptimo |

---

## 🎓 Para que otros usen tu proyecto

Cuando alguien clone tu repositorio:

```bash
# Clonar
git clone https://github.com/TU-USUARIO/minilang-compiler-simulator.git

# Entrar al directorio
cd minilang-compiler-simulator

# Instalar dependencias (esto descarga node_modules)
npm install

# Ejecutar en desarrollo
npm run dev

# Compilar para producción
npm run build
```

---

## 🔧 Comandos Útiles

```bash
# Ver archivos que se van a subir
git ls-files

# Ver archivos ignorados
git status --ignored

# Verificar conexión con GitHub
git remote -v

# Ver historial de commits
git log --oneline

# Actualizar cambios futuros
git add .
git commit -m "Descripción del cambio"
git push
```

---

## ⚠️ Solución de Problemas Comunes

### Error: "node_modules está en el repositorio"

```bash
# Si accidentalmente agregaste node_modules antes:
git rm -r --cached node_modules
git commit -m "Remove node_modules from repository"
git push
```

### Error: "The requested URL returned error: 403"

- Verifica que tu token de acceso sea válido
- Asegúrate de tener permisos de escritura en el repo

### Error: "Authentication failed"

- Si usas HTTPS, usa un token personal, no tu contraseña
- Si usas SSH, verifica que tu clave esté agregada en GitHub

---

## ✅ Checklist Final

Antes de subir, verifica:

- [ ] `.gitignore` existe y está configurado
- [ ] `.gitattributes` existe y está configurado
- [ ] `node_modules/` NO está en staging (`git status`)
- [ ] `dist/` NO está en staging
- [ ] Documentación README está actualizada
- [ ] `package.json` tiene nombre y descripción correctos
- [ ] El proyecto compila correctamente (`npm run build`)

---

## 🎉 ¡Listo!

Una vez subido, comparte el enlace:
```
https://github.com/TU-USUARIO/minilang-compiler-simulator
```

Tu proyecto estará disponible públicamente y otros podrán verlo, clonarlo y usarlo. 🚀
