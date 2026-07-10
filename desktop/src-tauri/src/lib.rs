// Yappy desktop wrapper.
//
// The whole app lives in the SolidJS web frontend (`frontend/`), loaded in the system
// webview. This Rust shell adds the native desktop shell: a menu bar and native file
// Open/Save of `.yappy`/`.json` documents (the frontend does the (de)serialization; Rust
// just picks files and reads/writes bytes). Menu clicks are emitted to the webview as a
// `menu-action` event, which the frontend's desktop-bridge maps to store actions.

use tauri::menu::{Menu, MenuItem, PredefinedMenuItem, Submenu};
use tauri::{AppHandle, Emitter, Runtime};
use tauri_plugin_dialog::DialogExt;

/// Write `data` to disk. With `existing_path` (a prior Save) it writes there directly;
/// otherwise it shows a native Save dialog. Returns the saved path, or None if cancelled.
#[tauri::command]
fn save_file(
    app: AppHandle,
    default_name: String,
    data: Vec<u8>,
    existing_path: Option<String>,
) -> Result<Option<String>, String> {
    let path = match existing_path {
        Some(p) if !p.is_empty() => Some(std::path::PathBuf::from(p)),
        _ => app
            .dialog()
            .file()
            .set_file_name(&default_name)
            .add_filter("Yappy", &["yappy"])
            .add_filter("JSON", &["json"])
            .blocking_save_file()
            .and_then(|fp| fp.into_path().ok()),
    };
    match path {
        Some(p) => {
            std::fs::write(&p, &data).map_err(|e| e.to_string())?;
            Ok(Some(p.to_string_lossy().to_string()))
        }
        None => Ok(None),
    }
}

/// Show a native Open dialog and return `(path, bytes)` for the chosen file, or None.
#[tauri::command]
fn open_file(app: AppHandle) -> Result<Option<(String, Vec<u8>)>, String> {
    let path = app
        .dialog()
        .file()
        .add_filter("Yappy", &["yappy", "json"])
        .blocking_pick_file()
        .and_then(|fp| fp.into_path().ok());
    match path {
        Some(p) => {
            let data = std::fs::read(&p).map_err(|e| e.to_string())?;
            Ok(Some((p.to_string_lossy().to_string(), data)))
        }
        None => Ok(None),
    }
}

/// Native menu bar. File ops carry accelerators (the webview has no equivalents); Edit/View
/// items are accelerator-free so they don't double-fire with the webview's own keyboard shortcuts.
fn build_menu<R: Runtime>(handle: &AppHandle<R>) -> tauri::Result<Menu<R>> {
    let file = Submenu::with_items(
        handle,
        "File",
        true,
        &[
            &MenuItem::with_id(handle, "new", "New", true, Some("CmdOrCtrl+N"))?,
            &MenuItem::with_id(handle, "open", "Open…", true, Some("CmdOrCtrl+O"))?,
            &PredefinedMenuItem::separator(handle)?,
            &MenuItem::with_id(handle, "save", "Save", true, Some("CmdOrCtrl+S"))?,
            &MenuItem::with_id(handle, "saveAs", "Save As…", true, Some("CmdOrCtrl+Shift+S"))?,
            &PredefinedMenuItem::separator(handle)?,
            &MenuItem::with_id(handle, "exportPng", "Export PNG", true, Some("CmdOrCtrl+E"))?,
            &MenuItem::with_id(handle, "exportSvg", "Export SVG", true, None::<&str>)?,
            &PredefinedMenuItem::separator(handle)?,
            &PredefinedMenuItem::quit(handle, None)?,
        ],
    )?;
    let edit = Submenu::with_items(
        handle,
        "Edit",
        true,
        &[
            &MenuItem::with_id(handle, "undo", "Undo", true, None::<&str>)?,
            &MenuItem::with_id(handle, "redo", "Redo", true, None::<&str>)?,
        ],
    )?;
    let view = Submenu::with_items(
        handle,
        "View",
        true,
        &[
            &MenuItem::with_id(handle, "resetView", "Reset View / Fit", true, None::<&str>)?,
            &MenuItem::with_id(handle, "togglePanel", "Toggle Properties Panel", true, None::<&str>)?,
        ],
    )?;
    Menu::with_items(handle, &[&file, &edit, &view])
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .menu(|handle| build_menu(handle))
        .on_menu_event(|app, event| {
            let _ = app.emit("menu-action", event.id().0.as_str());
        })
        .invoke_handler(tauri::generate_handler![save_file, open_file])
        .run(tauri::generate_context!())
        .expect("error while running Yappy");
}
