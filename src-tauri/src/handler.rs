use tauri_plugin_opener::OpenerExt;

const BUYMEACOFFEE_URL: &str = "https://www.buymeacoffee.com/valeart";
const VOICEMEETER_URL: &str = "https://vb-audio.com/Voicemeeter";

#[tauri::command]
pub fn open_buymeacoffee(app: tauri::AppHandle) -> Result<(), String> {
    app.opener()
        .open_url(BUYMEACOFFEE_URL, None::<&str>)
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub fn open_voicemeeterpage(app: tauri::AppHandle) -> Result<(), String> {
    app.opener()
        .open_url(VOICEMEETER_URL, None::<&str>)
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub fn close_raidio_app() {
    std::process::exit(0);
}

#[tauri::command]
pub fn install_voicemeeter() -> Result<(), String> {
    Err("install_voicemeeter ist noch nicht implementiert.".to_string())
}
