use tauri::{Emitter, Manager, WindowEvent};
use tauri_plugin_dialog::DialogExt;
use tauri_plugin_fs::FsExt;

#[tauri::command]
async fn renew_project_access(app: tauri::AppHandle, window: tauri::WebviewWindow, expected_path: String) -> Result<bool, String> {
    if window.label() != "main" { return Err("Access renewal is only available in the main window".into()); }
    tauri::async_runtime::spawn_blocking(move || {
        let expected = std::fs::canonicalize(&expected_path).map_err(|e| e.to_string())?;
        let selected = app.dialog().file().set_directory(&expected).set_title("Choose the project folder").blocking_pick_folder();
        let Some(selected) = selected else { return Ok(false); };
        let selected = selected.into_path().map_err(|e| e.to_string())?;
        let selected = std::fs::canonicalize(selected).map_err(|e| e.to_string())?;
        if selected != expected { return Err("Choose the original project folder to continue. No access was granted to the selected folder.".into()); }
        app.fs_scope().allow_directory(&expected, true).map_err(|e| e.to_string())?;
        app.asset_protocol_scope().allow_directory(&expected, true).map_err(|e| e.to_string())?;
        Ok(true)
    }).await.map_err(|e| e.to_string())?
}

fn app_navigation(url: &tauri::Url) -> bool {
    let app_origin = (url.scheme() == "tauri" && url.host_str() == Some("localhost"))
        || (url.scheme() == "http" && url.host_str() == Some("tauri.localhost"));
    let dev_origin = cfg!(debug_assertions) && url.scheme() == "http"
        && url.host_str() == Some("localhost") && url.port() == Some(1420);
    (app_origin || dev_origin) && matches!(url.path(), "/" | "/index.html")
}

#[tauri::command]
fn create_workspace(app: tauri::AppHandle, window: tauri::WebviewWindow, label: String, workspace: String, title: String) -> Result<(), String> {
    if window.label() != "main" || !matches!(workspace.as_str(), "lorebook" | "mindmap" | "atlas")
        || !label.starts_with(&format!("workspace-{}-", workspace))
        || !label.chars().all(|c| c.is_ascii_alphanumeric() || c == '-') {
        return Err("Invalid workspace".into());
    }
    tauri::WebviewWindowBuilder::new(&app, &label,
        tauri::WebviewUrl::App(format!("index.html?workspace={}&session={}", workspace, label).into()))
        .title(title).inner_size(1050., 720.).min_inner_size(640., 400.)
        .disable_drag_drop_handler()
        .on_navigation(app_navigation)
        .on_new_window(|_, _| tauri::webview::NewWindowResponse::Deny)
        .build().map_err(|e| e.to_string())?;
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![create_workspace, renew_project_access])
        .setup(|app| {
            tauri::WebviewWindowBuilder::from_config(app, &app.config().app.windows[0])?
                .on_navigation(app_navigation)
                .on_new_window(|_, _| tauri::webview::NewWindowResponse::Deny)
                .build()?;
            Ok(())
        })
        .plugin(tauri_plugin_opener::Builder::new().open_js_links_on_click(false).build())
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


#[cfg(test)]
mod security_tests {
    use super::app_navigation;
    #[test]
    fn rejects_external_navigation_and_alternate_app_paths() {
        for value in ["https://example.org/", "file:///etc/passwd", "javascript:alert(1)", "data:text/html,test", "http://tauri.localhost/other.html", "http://tauri.localhost.evil/index.html"] {
            assert!(!app_navigation(&value.parse().unwrap()), "{}", value);
        }
    }
    #[test]
    fn permits_app_entrypoints_and_floating_queries() {
        for value in ["tauri://localhost/index.html", "http://tauri.localhost/", "http://tauri.localhost/index.html?workspace=lorebook&session=workspace-lorebook-test"] {
            assert!(app_navigation(&value.parse().unwrap()), "{}", value);
        }
    }
}
