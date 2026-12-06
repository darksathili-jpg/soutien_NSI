@echo off
setlocal
py -3 -c "import sys; sys.exit(sys.version_info < (3, 8))" >nul 2>nul
if not errorlevel 1 (
  py -3 "%~dp0servir.py" --ouvrir
  exit /b
)
python -c "import sys; sys.exit(sys.version_info < (3, 8))" >nul 2>nul
if not errorlevel 1 (
  python "%~dp0servir.py" --ouvrir
  exit /b
)
echo Python 3.8 ou plus recent est necessaire. Consultez le fichier LISEZ-MOI.
pause
