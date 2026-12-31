; Foureyes was called Stet, and Tauri's installer finds an earlier copy only by
; its product name, so without this the .exe would leave Stet beside Foureyes.
; Both names install the same stet.exe, so Foureyes goes into Stet's own folder
; and takes over its shortcuts: taskbar pins keep working, and an in-app
; update, which creates no shortcuts, still leaves the ones there were.

!define STETUNINSTKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\Stet"

; The folder offered (and used by updates) is Stet's while Stet is installed.
InstallDirRegKey HKCU "${STETUNINSTKEY}" "InstallLocation"

Var StetDir

!macro TakeStetShortcut folder
  !insertmacro IsShortcutTarget "${folder}\Stet.lnk" "$StetDir\${MAINBINARYNAME}.exe"
  Pop $0
  ${If} $0 = 1
    Delete "${folder}\${PRODUCTNAME}.lnk"
    Rename "${folder}\Stet.lnk" "${folder}\${PRODUCTNAME}.lnk"
    !insertmacro SetShortcutTarget "${folder}\${PRODUCTNAME}.lnk" "$INSTDIR\${MAINBINARYNAME}.exe"
  ${EndIf}
!macroend

!macro NSIS_HOOK_PREINSTALL
  ReadRegStr $StetDir HKCU "${STETUNINSTKEY}" "InstallLocation"
  ${If} $StetDir != ""
    ; InstallLocation is written in quotes.
    StrCpy $StetDir $StetDir -1 1
    !insertmacro CheckIfAppIsRunning "$StetDir\${MAINBINARYNAME}.exe" "Stet"
    !insertmacro TakeStetShortcut "$SMPROGRAMS"
    !insertmacro TakeStetShortcut "$DESKTOP"
    ; Before Foureyes's files are copied, since they may go to the same place.
    Delete "$StetDir\${MAINBINARYNAME}.exe"
    Delete "$StetDir\uninstall.exe"
  ${EndIf}
!macroend

!macro NSIS_HOOK_POSTINSTALL
  ${If} $StetDir != ""
    ; Removes only an empty folder, which it is when Foureyes went elsewhere.
    RMDir "$StetDir"
    DeleteRegKey HKCU "${STETUNINSTKEY}"
    DeleteRegKey HKCU "${MANUKEY}\Stet"
    ; Windows takes a moment to notice the renamed Start menu shortcut, and an
    ; app opened before then has a blank taskbar icon until it is reopened.
    Sleep 3000
  ${EndIf}

  ; A Stet that came from the .msi is found by the upgrade code in
  ; tauri.conf.json. Windows asks for permission, since it was installed for
  ; every user.
  System::Call 'msi::MsiEnumRelatedProductsW(w "{9D8DE49F-2F3C-54D8-830E-B49680B6334D}", i 0, i 0, w .r1) i .r0'
  ${If} $0 = 0
    ExecWait '"$SYSDIR\msiexec.exe" /x $1 /passive /norestart'
  ${EndIf}
!macroend
