@echo off
chcp 65001 >nul
title Prompt Optimizer Pro MCP - Inicialização

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║              🚀 PROMPT OPTIMIZER PRO MCP                     ║
echo ║              Sistema de Otimização com IA + MCP              ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
echo 🔧 Verificando pré-requisitos...
echo.

:: Verificar se Node.js está instalado
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ ERRO: Node.js não está instalado!
    echo 📥 Baixe em: https://nodejs.org/
    pause
    exit /b 1
) else (
    for /f "tokens=*" %%i in ('node --version') do echo ✅ Node.js: %%i
)

:: Verificar se Docker está instalado e rodando
docker --version >nul 2>&1
if errorlevel 1 (
    echo ❌ ERRO: Docker não está instalado!
    echo 📥 Baixe Docker Desktop em: https://www.docker.com/products/docker-desktop
    pause
    exit /b 1
) else (
    for /f "tokens=*" %%i in ('docker --version') do echo ✅ Docker: %%i
)

:: Verificar se Docker MCP plugin está instalado
docker mcp --help >nul 2>&1
if errorlevel 1 (
    echo ❌ ERRO: Docker MCP plugin não está instalado!
    echo 📚 Instale seguindo: https://github.com/docker/mcp-gateway#installation
    pause
    exit /b 1
) else (
    echo ✅ Docker MCP Plugin: Instalado
)

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                    🚀 INICIANDO SISTEMA                      ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

:: Iniciar servidor HTTP Node.js em background
echo 🌐 Iniciando servidor web (porta 3000)...
start /B cmd /C "node server.js"
timeout /t 2 /nobreak >nul

:: Verificar se servidor web iniciou
curl -s http://localhost:3000 >nul 2>&1
if errorlevel 1 (
    echo ❌ ERRO: Servidor web não iniciou corretamente!
    echo 🔍 Verifique se a porta 3000 está livre
    pause
    exit /b 1
) else (
    echo ✅ Servidor web: http://localhost:3000
)

:: Iniciar MCP Gateway Docker
echo 🐳 Iniciando MCP Gateway Docker (porta 8080)...
start /B cmd /C "docker mcp gateway run --port 8080 --transport streaming"
timeout /t 3 /nobreak >nul

:: Aguardar MCP Gateway iniciar completamente
echo ⏳ Aguardando MCP Gateway inicializar...
timeout /t 10 /nobreak >nul

:: Verificar se MCP Gateway está respondendo
curl -s http://localhost:8080/health >nul 2>&1
if errorlevel 1 (
    echo ⚠️ AVISO: MCP Gateway pode ainda estar inicializando...
    echo 📊 Verifique status em: http://localhost:8080
) else (
    echo ✅ MCP Gateway: http://localhost:8080
)

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                   🎯 SISTEMA PRONTO!                         ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
echo 🌐 Frontend: http://localhost:3000
echo 🐳 Backend MCP: http://localhost:8080
echo 📊 Dashboard: Abra http://localhost:3000 no navegador
echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                     📋 FUNCIONALIDADES                       ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
echo 🎯 Otimizador Decisivo - Escolhe tecnologia DEFINITIVA
echo ✅ Tasklist Interativa - Player de desenvolvimento
echo 📚 Histórico Automático - Salva tudo automaticamente
echo 🧠 MCP Context7 - Zero alucinações
echo 🤖 8 Servidores MCP - 63+ ferramentas disponíveis
echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                     🎮 COMO USAR                             ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
echo 1️⃣ Abra: http://localhost:3000
echo 2️⃣ Configure LLMs na aba "🤖 Agent Configuration"
echo 3️⃣ Cole PRD na aba "📝 PRD Input" → Analisar
echo 4️⃣ Use "🎯 Prompt Optimizer" para otimizar prompts
echo 5️⃣ Acesse "✅ Interactive Tasklist" para acompanhar desenvolvimento
echo 6️⃣ Veja histórico em "📚 Project History"
echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                    🛑 PARA PARAR SISTEMA                     ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
echo ❗ Feche esta janela para parar todos os serviços
echo 💡 Ou pressione Ctrl+C para cancelar
echo.
echo Pressione qualquer tecla para abrir o navegador...
pause >nul

:: Abrir navegador automaticamente
start http://localhost:3000

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                🎯 SISTEMA RODANDO EM BACKGROUND              ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
echo 📊 Acesse: http://localhost:3000
echo 🛑 Para parar: Feche esta janela do CMD
echo.
echo Aguardando... (pressione Ctrl+C para sair)

:: Manter script rodando para não fechar serviços
:loop
timeout /t 30 /nobreak >nul
goto loop