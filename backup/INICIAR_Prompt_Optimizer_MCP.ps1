# PowerShell script para iniciar o Prompt Optimizer Pro MCP
# Execute: .\INICIAR_Prompt_Optimizer_MCP.ps1

Write-Host ""
Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║              🚀 PROMPT OPTIMIZER PRO MCP                     ║" -ForegroundColor Cyan
Write-Host "║              Sistema de Otimização com IA + MCP              ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

Write-Host "🔧 Verificando pré-requisitos..." -ForegroundColor Yellow
Write-Host ""

# Verificar se Node.js está instalado
try {
    $nodeVersion = & node --version 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Node.js: $nodeVersion" -ForegroundColor Green
    } else {
        Write-Host "❌ ERRO: Node.js não está instalado!" -ForegroundColor Red
        Write-Host "📥 Baixe em: https://nodejs.org/" -ForegroundColor Yellow
        Read-Host "Pressione Enter para sair"
        exit 1
    }
} catch {
    Write-Host "❌ ERRO: Node.js não encontrado!" -ForegroundColor Red
    Write-Host "📥 Baixe em: https://nodejs.org/" -ForegroundColor Yellow
    Read-Host "Pressione Enter para sair"
    exit 1
}

# Verificar se Docker está instalado e rodando
try {
    $dockerVersion = & docker --version 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Docker: $($dockerVersion -replace 'Docker version ', '')" -ForegroundColor Green
    } else {
        Write-Host "❌ ERRO: Docker não está instalado!" -ForegroundColor Red
        Write-Host "📥 Baixe Docker Desktop em: https://www.docker.com/products/docker-desktop" -ForegroundColor Yellow
        Read-Host "Pressione Enter para sair"
        exit 1
    }
} catch {
    Write-Host "❌ ERRO: Docker não encontrado!" -ForegroundColor Red
    Write-Host "📥 Baixe Docker Desktop em: https://www.docker.com/products/docker-desktop" -ForegroundColor Yellow
    Read-Host "Pressione Enter para sair"
    exit 1
}

# Verificar se Docker MCP plugin está instalado
try {
    $mcpHelp = & docker mcp --help 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Docker MCP Plugin: Instalado" -ForegroundColor Green
    } else {
        Write-Host "❌ ERRO: Docker MCP plugin não está instalado!" -ForegroundColor Red
        Write-Host "📚 Instale seguindo: https://github.com/docker/mcp-gateway#installation" -ForegroundColor Yellow
        Read-Host "Pressione Enter para sair"
        exit 1
    }
} catch {
    Write-Host "❌ ERRO: Docker MCP plugin não encontrado!" -ForegroundColor Red
    Write-Host "📚 Instale seguindo: https://github.com/docker/mcp-gateway#installation" -ForegroundColor Yellow
    Read-Host "Pressione Enter para sair"
    exit 1
}

Write-Host ""
Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                    🚀 INICIANDO SISTEMA                      ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# Iniciar servidor HTTP Node.js em background
Write-Host "🌐 Iniciando servidor web (porta 3000)..." -ForegroundColor Yellow
$nodeJob = Start-Job -ScriptBlock {
    Set-Location $using:PWD
    & node server.js
}

Start-Sleep -Seconds 2

# Verificar se servidor web iniciou
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000" -TimeoutSec 5 -ErrorAction Stop
    Write-Host "✅ Servidor web: http://localhost:3000" -ForegroundColor Green
} catch {
    Write-Host "❌ ERRO: Servidor web não iniciou corretamente!" -ForegroundColor Red
    Write-Host "🔍 Verifique se a porta 3000 está livre" -ForegroundColor Yellow
    Read-Host "Pressione Enter para sair"
    exit 1
}

# Iniciar MCP Gateway Docker
Write-Host "🐳 Iniciando MCP Gateway Docker (porta 8080)..." -ForegroundColor Yellow
$dockerJob = Start-Job -ScriptBlock {
    & docker mcp gateway run --port 8080 --transport streaming
}

Start-Sleep -Seconds 3

# Aguardar MCP Gateway iniciar completamente
Write-Host "⏳ Aguardando MCP Gateway inicializar..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

Write-Host ""
Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║                   🎯 SISTEMA PRONTO!                         ║" -ForegroundColor Green
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Green
Write-Host ""
Write-Host "🌐 Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host "🐳 Backend MCP: http://localhost:8080" -ForegroundColor Cyan
Write-Host "📊 Dashboard: Abra http://localhost:3000 no navegador" -ForegroundColor Cyan
Write-Host ""
Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Magenta
Write-Host "║                     📋 FUNCIONALIDADES                       ║" -ForegroundColor Magenta
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Magenta
Write-Host ""
Write-Host "🎯 Otimizador Decisivo - Escolhe tecnologia DEFINITIVA" -ForegroundColor White
Write-Host "✅ Tasklist Interativa - Player de desenvolvimento" -ForegroundColor White
Write-Host "📚 Histórico Automático - Salva tudo automaticamente" -ForegroundColor White
Write-Host "🧠 MCP Context7 - Zero alucinações" -ForegroundColor White
Write-Host "🤖 8 Servidores MCP - 63+ ferramentas disponíveis" -ForegroundColor White
Write-Host ""
Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Yellow
Write-Host "║                     🎮 COMO USAR                             ║" -ForegroundColor Yellow
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Yellow
Write-Host ""
Write-Host "1️⃣ Abra: http://localhost:3000" -ForegroundColor White
Write-Host "2️⃣ Configure LLMs na aba '🤖 Agent Configuration'" -ForegroundColor White
Write-Host "3️⃣ Cole PRD na aba '📝 PRD Input' → Analisar" -ForegroundColor White
Write-Host "4️⃣ Use '🎯 Prompt Optimizer' para otimizar prompts" -ForegroundColor White
Write-Host "5️⃣ Acesse '✅ Interactive Tasklist' para acompanhar desenvolvimento" -ForegroundColor White
Write-Host "6️⃣ Veja histórico em '📚 Project History'" -ForegroundColor White
Write-Host ""
Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Red
Write-Host "║                    🛑 PARA PARAR SISTEMA                     ║" -ForegroundColor Red
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Red
Write-Host ""
Write-Host "❗ Feche esta janela do PowerShell para parar todos os serviços" -ForegroundColor Red
Write-Host "💡 Ou pressione Ctrl+C para cancelar" -ForegroundColor Red
Write-Host ""
Read-Host "Pressione Enter para abrir o navegador"

# Abrir navegador automaticamente
Start-Process "http://localhost:3000"

Write-Host ""
Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║                🎯 SISTEMA RODANDO EM BACKGROUND              ║" -ForegroundColor Green
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Green
Write-Host ""
Write-Host "📊 Acesse: http://localhost:3000" -ForegroundColor Cyan
Write-Host "🛑 Para parar: Feche esta janela do PowerShell" -ForegroundColor Red
Write-Host ""

# Aguardar indefinidamente para manter serviços rodando
try {
    while ($true) {
        Start-Sleep -Seconds 30
    }
} finally {
    # Cleanup quando o script for interrompido
    Write-Host "🛑 Parando serviços..." -ForegroundColor Yellow

    # Parar jobs do PowerShell
    Get-Job | Stop-Job
    Get-Job | Remove-Job

    # Parar processos Node.js
    Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force

    # Parar containers Docker MCP
    & docker stop $(& docker ps -q --filter "label=docker-mcp") 2>$null

    Write-Host "✅ Serviços parados com sucesso!" -ForegroundColor Green
}