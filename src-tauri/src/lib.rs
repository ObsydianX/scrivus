use tauri::{Emitter, Manager, WindowEvent};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_persisted_scope::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_process::init())
        .on_window_event(|window, event| {
            if let WindowEvent::Destroyed = event {
                let label = window.label();
                if label == "main" {
                    for (label, child) in window.app_handle().webview_windows() {
                        if label.starts_with("workspace-") {
                            let _ = child.destroy();
                        }
                    }
                } else if label.starts_with("workspace-") {
                    let _ = window
                        .app_handle()
                        .emit_to("main", "workspace-closed", label);
                }
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
