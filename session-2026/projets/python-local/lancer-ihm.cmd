@echo off
setlocal EnableExtensions DisableDelayedExpansion
pushd "%~dp0" || goto :directory_error

if not exist "IHM_evacuation.py" goto :files_error
if not exist "simulation_evacuation.py" goto :files_error

set "ATELIER_PYTHON="
set "ATELIER_FOUND="
set "PYLAUNCHER_ALLOW_INSTALL="
set "PYTHON_MANAGER_AUTOMATIC_INSTALL=false"
set "ATELIER_TRY_MODE=-3"
for /f "delims=" %%I in ('"%SystemRoot%\System32\where.exe" $PATH:py.exe 2^>nul') do (
    set "ATELIER_TRY=%%I"
    call :probe
)
set "ATELIER_TRY_MODE="
for /f "delims=" %%I in ('"%SystemRoot%\System32\where.exe" $PATH:python.exe 2^>nul') do (
    set "ATELIER_TRY=%%I"
    call :probe
)
for /f "delims=" %%I in ('"%SystemRoot%\System32\where.exe" $PATH:python3.exe 2^>nul') do (
    set "ATELIER_TRY=%%I"
    call :probe
)
if defined LOCALAPPDATA (
    set "ATELIER_TRY=%LOCALAPPDATA%\Programs\Thonny\python.exe"
    call :probe
    set "ATELIER_TRY=%LOCALAPPDATA%\Thonny\python.exe"
    call :probe
)
if defined ProgramFiles (
    set "ATELIER_TRY=%ProgramFiles%\Thonny\python.exe"
    call :probe
)
if not defined ATELIER_PYTHON goto :environment_error

echo Execution locale de IHM_evacuation.py
"%ATELIER_PYTHON%" %ATELIER_MODE% "IHM_evacuation.py"
set "ATELIER_EXIT=%ERRORLEVEL%"
if not "%ATELIER_EXIT%"=="0" (
    echo Le programme Python a signale une erreur. Consultez le detail ci-dessus.
    pause
)
popd
exit /b %ATELIER_EXIT%

:probe
if defined ATELIER_PYTHON exit /b 0
if not exist "%ATELIER_TRY%" exit /b 0
if /i not "%ATELIER_TRY:\WindowsApps\=%"=="%ATELIER_TRY%" exit /b 0
"%ATELIER_TRY%" %ATELIER_TRY_MODE% -I -c "import sys; sys.exit(sys.implementation.name != 'cpython')" >nul 2>nul
if errorlevel 1 exit /b 0
set "ATELIER_FOUND=1"
"%ATELIER_TRY%" %ATELIER_TRY_MODE% -I -c "import tkinter as tk; root=tk.Tk(); root.withdraw(); root.destroy()" >nul 2>nul
if errorlevel 1 exit /b 0
set "ATELIER_PYTHON=%ATELIER_TRY%"
set "ATELIER_MODE=%ATELIER_TRY_MODE%"
exit /b 0

:environment_error
if defined ATELIER_FOUND (
    echo CPython a ete trouve, mais Tkinter ou l'affichage graphique est indisponible.
    echo Verifiez avec python -m tkinter ou py -3 -m tkinter.
    popd
    pause
    exit /b 11
)
echo Aucun CPython accessible n'a ete trouve.
echo Ouvrez Thonny et verifiez le Python local dans Outils, Options, Interpreteur.
popd
pause
exit /b 10

:files_error
echo Placez le lanceur dans le dossier extrait contenant IHM_evacuation.py et simulation_evacuation.py.
popd
pause
exit /b 12

:directory_error
echo Impossible d'ouvrir le dossier du projet.
pause
exit /b 13
