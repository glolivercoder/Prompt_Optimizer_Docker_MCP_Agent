@echo off
chcp 65001 >nul
title Parando Serviços - Prompt Optimizer Pro MCP

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                🛑 PARANDO SERVIÇOS                          ║
echo ║                Prompt Optimizer Pro MCP                     ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

echo 🔍 Procurando processos Node.js...
for /f "tokens=*" %%i in ('tasklist /fi "imagename eq node.exe" /nh') do (
    echo ✅ Encontrado: %%i
)

echo.
echo 🔍 Procurando containers Docker MCP...
docker ps --filter "label=docker-mcp" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}" 2>nul
if errorlevel 1 (
    echo ℹ️ Nenhum container MCP encontrado
)

echo.
echo 🛑 Parando servidor Node.js...
taskkill /f /im node.exe >nul 2>&1
if errorlevel 1 (
    echo ℹ️ Nenhum processo Node.js encontrado
) else (
    echo ✅ Servidor Node.js parado
)

echo.
echo 🐳 Parando containers MCP...
docker stop $(docker ps -q --filter "label=docker-mcp") >nul 2>&1
if errorlevel 1 (
    echo ℹ️ Nenhum container MCP para parar
) else (
    echo ✅ Containers MCP parados
)

echo.
echo 🧹 Limpando containers parados...
docker container prune -f >nul 2>&1

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                ✅ SERVIÇOS PARADOS                          ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.
echo 🎯 Sistema parado com sucesso!
echo 🔄 Para reiniciar: Execute INICIAR_Prompt_Optimizer_MCP.bat
echo.
pause