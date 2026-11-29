@echo off
cd /d "%~dp0"

net start MySQL80 >nul 2>&1
set SPRING_PROFILES_ACTIVE=local

start "LyricaJP-Backend" cmd /k "cd /d "%~dp0backend" && mvnw.cmd spring-boot:run"
start "LyricaJP-Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

timeout /t 8 /nobreak >nul
start http://localhost:3000