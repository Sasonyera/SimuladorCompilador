# 🚀 Comandos Rápidos para GitHub

## Copiar y pegar estos comandos en orden:

### 1. Inicializar Git
```bash
git init
```

### 2. Configurar tu información (cambiar con tus datos)
```bash
git config user.name "Tu Nombre"
git config user.email "tu-email@ejemplo.com"
```

### 3. Agregar todos los archivos
```bash
git add .
```

### 4. Verificar qué se va a subir
```bash
git status
```

### 5. Hacer el primer commit
```bash
git commit -m "🎉 Initial commit: MiniLang Compiler Simulator

- Lexer: Tokenización de código fuente
- Parser: Generación de AST
- Symbol Table: Seguimiento de variables
- Intermediate Code Generator: Generación de cuádruplos
- Virtual Machine: Ejecución de código intermedio
- UI: Interfaz interactiva con React + TypeScript + Vite"
```

### 6. Conectar con GitHub (cambiar TU-USUARIO y NOMBRE-REPO)
```bash
git remote add origin https://github.com/TU-USUARIO/NOMBRE-REPO.git
git branch -M main
```

### 7. Subir el código
```bash
git push -u origin main
```

---

## 📝 Comandos para actualizaciones futuras

Después de hacer cambios en el código:

```bash
# Ver qué cambió
git status

# Agregar cambios
git add .

# Commit con mensaje descriptivo
git commit -m "Descripción del cambio"

# Subir a GitHub
git push
```

---

## 🔧 Comandos útiles

```bash
# Ver historial de commits
git log --oneline --graph

# Ver archivos rastreados
git ls-files

# Ver archivos ignorados
git status --ignored

# Ver diferencias antes de commit
git diff

# Ver conexión remota
git remote -v
```

---

## ⚠️ Si algo sale mal

### Deshacer último commit (sin perder cambios)
```bash
git reset --soft HEAD~1
```

### Deshacer cambios en un archivo
```bash
git checkout -- nombre-archivo.ts
```

### Limpiar archivos no rastreados
```bash
git clean -fd
```

### Remover node_modules si se agregó por error
```bash
git rm -r --cached node_modules
git commit -m "Remove node_modules from repository"
git push
```

---

## 📊 Verificar antes de push

```bash
# Ejecutar script de validación
./validate-github-ready.sh
```

Debe mostrar:
- ✅ Todo listo para subir a GitHub
- Tamaño a subir: ~536K (sin node_modules ni dist)
