; The Windows setup program (made by installers.mjs). Installs for the person signed in, so it doesn't ask for an administrator.
; Installing again updates the program and keeps the data. Uninstalling keeps the data folder too.
Unicode true
SetCompressor lzma
Name "${TITLE}"
OutFile "${OUT}"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\${DIR}"   ; (Big Blind keeps the folder it had when it was called Player Tracker Demo, so its data stays)
!include MUI2.nsh
!define MUI_ICON "${ICO}"
!define MUI_UNICON "${ICO}"
!define MUI_WELCOMEPAGE_TEXT "This puts ${TITLE} on this computer, with an icon on the desktop.$\r$\n$\r$\nIf Player Tracker is running, close it first.$\r$\n$\r$\nWhen it starts, Windows may ask about the network. Pick Private networks and Allow, so tablets can connect."
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_TEXT "Start ${TITLE}"
!define MUI_FINISHPAGE_RUN_FUNCTION start
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
Function start
  ExecShell "" "$DESKTOP\${TITLE}.lnk"
FunctionEnd
Section
  SetOverwrite ifdiff
  SetOutPath "$INSTDIR\runtime\windows"
  File "${FROM}/runtime/windows/node.exe"
  SetOverwrite on
  RMDir /r "$INSTDIR\app"
  SetOutPath "$INSTDIR\app"
  File /r "${FROM}/app/*"
  SetOutPath "$INSTDIR"
  File "${FROM}/Start Player Tracker.bat"
  File "/oname=icon.ico" "${ICO}"
  Delete "$DESKTOP\${DIR}.lnk"
  Delete "$SMPROGRAMS\${DIR}.lnk"
  CreateShortcut "$DESKTOP\${TITLE}.lnk" "$INSTDIR\Start Player Tracker.bat" "" "$INSTDIR\icon.ico"
  CreateShortcut "$SMPROGRAMS\${TITLE}.lnk" "$INSTDIR\Start Player Tracker.bat" "" "$INSTDIR\icon.ico"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  !define K "Software\Microsoft\Windows\CurrentVersion\Uninstall\${ID}"
  WriteRegStr HKCU "${K}" "DisplayName" "${TITLE}"
  WriteRegStr HKCU "${K}" "DisplayVersion" "${VER}"
  WriteRegStr HKCU "${K}" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "${K}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
SectionEnd
Section Uninstall
  RMDir /r "$INSTDIR\app"
  RMDir /r "$INSTDIR\runtime"
  Delete "$INSTDIR\Start Player Tracker.bat"
  Delete "$INSTDIR\icon.ico"
  Delete "$INSTDIR\Uninstall.exe"
  Delete "$DESKTOP\${TITLE}.lnk"
  Delete "$SMPROGRAMS\${TITLE}.lnk"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\${ID}"
SectionEnd
