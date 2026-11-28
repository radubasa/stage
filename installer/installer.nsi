; Stage for Windows: per-user installer (no admin rights needed)
Unicode true
!include "MUI2.nsh"
Name "Stage"
OutFile "out/Stage-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\Stage"
RequestExecutionLevel user
SetCompressor /SOLID lzma
BrandingText "Stage 2.0"
VIProductVersion "2.0.0.0"
VIAddVersionKey "ProductName" "Stage"
VIAddVersionKey "FileDescription" "Stage installer"
VIAddVersionKey "FileVersion" "2.0.0"
VIAddVersionKey "ProductVersion" "2.0.0"
VIAddVersionKey "LegalCopyright" "Stage"
!define MUI_ICON "../assets/icons/stage.ico"
!define MUI_UNICON "../assets/icons/stage.ico"
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\Stage.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Open Stage now"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Section "Stage"
  ; close a running copy so its files can be replaced
  nsExec::Exec 'taskkill /IM Stage.exe /F'
  Sleep 600
  SetOutPath "$INSTDIR"
  File /r "out/Stage-win32-x64/*"
  WriteUninstaller "$INSTDIR\Uninstall Stage.exe"
  CreateShortcut "$SMPROGRAMS\Stage.lnk" "$INSTDIR\Stage.exe" "" "$INSTDIR\Stage.exe" 0
  CreateShortcut "$DESKTOP\Stage.lnk" "$INSTDIR\Stage.exe" "" "$INSTDIR\Stage.exe" 0
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Stage" "DisplayName" "Stage"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Stage" "DisplayVersion" "2.0.0"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Stage" "Publisher" "Stage"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Stage" "DisplayIcon" "$INSTDIR\Stage.exe"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Stage" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Stage" "UninstallString" '"$INSTDIR\Uninstall Stage.exe"'
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Stage" "NoModify" 1
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Stage" "NoRepair" 1
SectionEnd

Section "Uninstall"
  nsExec::Exec 'taskkill /IM Stage.exe /F'
  Sleep 600
  Delete "$SMPROGRAMS\Stage.lnk"
  Delete "$DESKTOP\Stage.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Stage"
SectionEnd
