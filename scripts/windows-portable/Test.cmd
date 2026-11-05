@echo off
chcp 65001 >nul
pushd "%~dp0project"
"%~dp0runtime\node.exe" --test --test-timeout=30000 tests/*.test.mjs
set "TEST_RESULT=%ERRORLEVEL%"
if not "%TEST_RESULT%"=="0" goto done
"%~dp0runtime\node.exe" scripts/release-check.mjs
set "TEST_RESULT=%ERRORLEVEL%"
:done
popd
echo.
echo Test exit code: %TEST_RESULT%
if /i not "%~1"=="--no-pause" pause
exit /b %TEST_RESULT%
