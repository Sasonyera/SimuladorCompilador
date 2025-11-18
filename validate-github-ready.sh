#!/bin/bash

echo "🔍 Validando archivos antes de subir a GitHub..."
echo ""

# Colores
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Contador
CHECKS_PASSED=0
CHECKS_FAILED=0

# Verificar que exista .gitignore
if [ -f ".gitignore" ]; then
    echo -e "${GREEN}✓${NC} .gitignore existe"
    ((CHECKS_PASSED++))
else
    echo -e "${RED}✗${NC} .gitignore NO existe"
    ((CHECKS_FAILED++))
fi

# Verificar que exista .gitattributes
if [ -f ".gitattributes" ]; then
    echo -e "${GREEN}✓${NC} .gitattributes existe"
    ((CHECKS_PASSED++))
else
    echo -e "${RED}✗${NC} .gitattributes NO existe"
    ((CHECKS_FAILED++))
fi

# Verificar que node_modules exista localmente pero no esté en git
if [ -d "node_modules" ]; then
    echo -e "${GREEN}✓${NC} node_modules existe localmente"
    ((CHECKS_PASSED++))
else
    echo -e "${YELLOW}⚠${NC} node_modules NO existe (ejecuta 'npm install')"
fi

# Verificar que package.json exista
if [ -f "package.json" ]; then
    echo -e "${GREEN}✓${NC} package.json existe"
    ((CHECKS_PASSED++))
else
    echo -e "${RED}✗${NC} package.json NO existe"
    ((CHECKS_FAILED++))
fi

# Verificar que el proyecto compile
echo ""
echo "🔨 Verificando que el proyecto compile..."
npm run build > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓${NC} npm run build exitoso"
    ((CHECKS_PASSED++))
else
    echo -e "${RED}✗${NC} npm run build falló"
    ((CHECKS_FAILED++))
fi

# Verificar tamaño del directorio (excluyendo node_modules y dist)
echo ""
echo "📊 Estimando tamaño del repositorio..."
REPO_SIZE=$(du -sh --exclude=node_modules --exclude=dist --exclude=build . 2>/dev/null | cut -f1)
echo "   Tamaño a subir: ${REPO_SIZE}"

# Mostrar archivos que se subirían
echo ""
echo "📁 Archivos principales que se subirán:"
echo "   src/ → Código fuente"
echo "   public/ → Assets públicos"
echo "   *.json → Configuraciones"
echo "   *.md → Documentación"
echo "   vite.config.ts → Config de Vite"
echo ""
echo "📁 Archivos que NO se subirán (ignorados):"
echo "   node_modules/ → Dependencias (~200 MB)"
echo "   dist/ → Build compilado"
echo "   *.log → Logs"
echo "   .env → Variables de entorno"

# Resumen
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
if [ $CHECKS_FAILED -eq 0 ]; then
    echo -e "${GREEN}✅ Todo listo para subir a GitHub${NC}"
    echo ""
    echo "Próximos pasos:"
    echo "  1. git init"
    echo "  2. git add ."
    echo "  3. git commit -m '🎉 Initial commit'"
    echo "  4. git remote add origin <URL-de-tu-repo>"
    echo "  5. git push -u origin main"
else
    echo -e "${RED}❌ Hay ${CHECKS_FAILED} problema(s) que resolver${NC}"
fi
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Checks pasados: $CHECKS_PASSED"
echo "Checks fallidos: $CHECKS_FAILED"
