use crate::handler;
use crate::keys;
use crate::window;

use keys::AppState;
use std::sync::Mutex;

use tauri::menu::{Menu, MenuItem};
use tauri::tray::{TrayIconBuilder, TrayIconEvent};
use tauri::{Builder, Manager, WebviewUrl, WebviewWindowBuilder, Wry};

use serde::{Deserialize, Serialize};
use tauri::State;
use voicemeeter::{types::ParameterName, VoicemeeterRemote};

// ─── Shared State ───────────────────────────────────────────────────────────

struct VmState(Mutex<Option<VoicemeeterRemote>>);

// ─── Serialisable DTOs ───────────────────────────────────────────────────────

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct VoiceMeeterTypeInfo {
    pub id: i32,
    pub name: String,
}

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct StripInfo {
    pub index: usize,
    pub label: String,
    pub gain: f32,
    pub mute: bool,
    pub solo: bool,
    pub mono: bool,
    pub a1: bool,
    pub a2: bool,
    pub a3: bool,
    pub b1: bool,
    pub b2: bool,
}

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct BusInfo {
    pub index: usize,
    pub label: String,
    pub gain: f32,
    pub mute: bool,
    pub mono: bool,
    pub eq: bool,
}

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct VoiceMeeterState {
    pub connected: bool,
    pub voicemeeter_type: VoiceMeeterTypeInfo,
    pub version: String,
    pub strips: Vec<StripInfo>,
    pub buses: Vec<BusInfo>,
    pub is_dirty: bool,
}

// ─── Helper: read a float parameter with fallback ──────────────────────────

fn get_float(vm: &VoicemeeterRemote, name: &str) -> f32 {
    let param = ParameterName::from(name);
    vm.get_parameter_float(param.as_ref()).unwrap_or(0.0)
}

fn get_bool(vm: &VoicemeeterRemote, name: &str) -> bool {
    get_float(vm, name) != 0.0
}

fn get_string(vm: &VoicemeeterRemote, name: &str) -> String {
    let param = ParameterName::from(name);
    vm.get_parameter_string(param.as_ref())
        .unwrap_or_default()
        .trim_matches('"')
        .to_string()
}

// Number of strips and buses per VoiceMeeter type
fn strip_bus_count(type_id: i32) -> (usize, usize) {
    match type_id {
        1 => (3, 2), // VoiceMeeter
        2 => (5, 5), // VoiceMeeter Banana
        3 => (8, 8), // VoiceMeeter Potato
        _ => (3, 2),
    }
}

// ─── Tauri Commands ──────────────────────────────────────────────────────────

/// Login and open the VoiceMeeter Remote session.
#[tauri::command]
fn login_voicemeeter(state: State<'_, VmState>) -> Result<(), String> {
    let mut guard = state.0.lock().map_err(|e| e.to_string())?;
    if guard.is_some() {
        return Ok(()); // already connected
    }
    // VoicemeeterRemote::new() automatically logs in
    let vm = VoicemeeterRemote::new().map_err(|e| format!("Login failed: {e}"))?;
    *guard = Some(vm);
    Ok(())
}

/// Logout and release the VoiceMeeter Remote session.
#[tauri::command]
fn logout_voicemeeter(state: State<'_, VmState>) -> Result<(), String> {
    let mut guard = state.0.lock().map_err(|e| e.to_string())?;
    if let Some(vm) = guard.take() {
        vm.logout().map_err(|e| format!("Logout failed: {e}"))?;
    }
    Ok(())
}

/// Read and return the full VoiceMeeter state.
#[tauri::command]
fn get_voicemeeter_state(state: State<'_, VmState>) -> Result<VoiceMeeterState, String> {
    let guard = state.0.lock().map_err(|e| e.to_string())?;
    let vm = guard.as_ref().ok_or("Not connected to VoiceMeeter")?;

    // Type & version
    let vm_type = vm.get_voicemeeter_type().map_err(|e| e.to_string())?;
    let type_id: i32 = vm_type as i32;

    let version = vm
        .get_voicemeeter_version()
        .map(|v| v.to_string())
        .unwrap_or_else(|_| "?.?.?.?".into());

    let type_name = match type_id {
        1 => "VoiceMeeter",
        2 => "VoiceMeeter Banana",
        3 => "VoiceMeeter Potato",
        _ => "Unknown",
    }
    .to_string();

    // Check for parameter changes
    let is_dirty = vm.is_parameters_dirty().unwrap_or(false);

    let (n_strips, n_buses) = strip_bus_count(type_id);

    // Strips
    let strips = (0..n_strips)
        .map(|i| StripInfo {
            index: i,
            label: get_string(vm, &format!("Strip[{i}].Label")),
            gain: get_float(vm, &format!("Strip[{i}].Gain")),
            mute: get_bool(vm, &format!("Strip[{i}].Mute")),
            solo: get_bool(vm, &format!("Strip[{i}].Solo")),
            mono: get_bool(vm, &format!("Strip[{i}].Mono")),
            a1: get_bool(vm, &format!("Strip[{i}].A1")),
            a2: get_bool(vm, &format!("Strip[{i}].A2")),
            a3: get_bool(vm, &format!("Strip[{i}].A3")),
            b1: get_bool(vm, &format!("Strip[{i}].B1")),
            b2: get_bool(vm, &format!("Strip[{i}].B2")),
        })
        .collect();

    // Buses
    let buses = (0..n_buses)
        .map(|i| BusInfo {
            index: i,
            label: get_string(vm, &format!("Bus[{i}].Label")),
            gain: get_float(vm, &format!("Bus[{i}].Gain")),
            mute: get_bool(vm, &format!("Bus[{i}].Mute")),
            mono: get_bool(vm, &format!("Bus[{i}].Mono")),
            eq: get_bool(vm, &format!("Bus[{i}].EQ.on")),
        })
        .collect();

    Ok(VoiceMeeterState {
        connected: true,
        voicemeeter_type: VoiceMeeterTypeInfo {
            id: type_id,
            name: type_name,
        },
        version,
        strips,
        buses,
        is_dirty,
    })
}

/// Set the gain of an input strip (in dB, range –60 to +12).
#[tauri::command]
fn set_strip_gain(index: usize, gain: f32, state: State<'_, VmState>) -> Result<(), String> {
    let guard = state.0.lock().map_err(|e| e.to_string())?;
    let vm = guard.as_ref().ok_or("Not connected")?;
    let param = ParameterName::from(format!("Strip[{index}].Gain").as_str());
    vm.set_parameter_float(param.as_ref(), gain)
        .map_err(|e| e.to_string())
}

/// Mute / unmute an input strip.
#[tauri::command]
fn set_strip_mute(index: usize, mute: bool, state: State<'_, VmState>) -> Result<(), String> {
    let guard = state.0.lock().map_err(|e| e.to_string())?;
    let vm = guard.as_ref().ok_or("Not connected")?;
    let param = ParameterName::from(format!("Strip[{index}].Mute").as_str());
    vm.set_parameter_float(param.as_ref(), if mute { 1.0 } else { 0.0 })
        .map_err(|e| e.to_string())
}

/// Set the gain of an output bus.
#[tauri::command]
fn set_bus_gain(index: usize, gain: f32, state: State<'_, VmState>) -> Result<(), String> {
    let guard = state.0.lock().map_err(|e| e.to_string())?;
    let vm = guard.as_ref().ok_or("Not connected")?;
    let param = ParameterName::from(format!("Bus[{index}].Gain").as_str());
    vm.set_parameter_float(param.as_ref(), gain)
        .map_err(|e| e.to_string())
}

/// Mute / unmute an output bus.
#[tauri::command]
fn set_bus_mute(index: usize, mute: bool, state: State<'_, VmState>) -> Result<(), String> {
    let guard = state.0.lock().map_err(|e| e.to_string())?;
    let vm = guard.as_ref().ok_or("Not connected")?;
    let param = ParameterName::from(format!("Bus[{index}].Mute").as_str());
    vm.set_parameter_float(param.as_ref(), if mute { 1.0 } else { 0.0 })
        .map_err(|e| e.to_string())
}

/// Restart the VoiceMeeter audio engine.
#[tauri::command]
fn restart_audio_engine(state: State<'_, VmState>) -> Result<(), String> {
    let guard = state.0.lock().map_err(|e| e.to_string())?;
    let vm = guard.as_ref().ok_or("Not connected")?;
    let param = ParameterName::from_static("Command.Restart");
    vm.set_parameter_float(param.as_ref(), 1.0)
        .map_err(|e| e.to_string())
}

pub fn open_tray_icon(app: &tauri::AppHandle) {
    let show_raidio =
        MenuItem::with_id(app, "show_raidio", "Show Raidio", true, None::<&str>).unwrap();
    let quit = MenuItem::with_id(app, "quit", "Beenden", true, None::<&str>).unwrap();
    let menu = Menu::with_items(app, &[&show_raidio, &quit]).unwrap();

    TrayIconBuilder::with_id("raidio-tray")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .tooltip("Raidio")
        .icon(app.default_window_icon().unwrap().clone())
        .on_menu_event(|app, event| {
            if event.id == "show_raidio" {
                if let Some(window) = app.get_webview_window("raidio") {
                    let _ = window.show();
                    let _ = window.unminimize();
                    let _ = window.set_focus();
                }
            } else if event.id == "quit" {
                app.exit(0);
            }
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: tauri::tray::MouseButton::Left,
                ..
            } = event
            {
                let app = tray.app_handle();
                if let Some(window) = app.get_webview_window("raidio") {
                    let _ = window.show();
                    let _ = window.unminimize();
                    let _ = window.set_focus();
                }
            }
        })
        .build(app)
        .expect("Failed to build tray icon");
}

pub fn open_raidio_window(app: &tauri::AppHandle) {
    let raidio_builder =
        WebviewWindowBuilder::new(app, "raidio", WebviewUrl::App("raidio.html".into()))
            .title("Raidio")
            .inner_size(400.0, 720.0)
            .min_inner_size(400.0, 720.0)
            .visible(true)
            .skip_taskbar(false)
            .decorations(false)
            .transparent(true)
            .resizable(false)
            .always_on_top(false)
            .shadow(false);

    raidio_builder
        .build()
        .expect("Failed to build raidio window");
}

pub fn open_overlay_window(app: &tauri::AppHandle) {
    let overlay_builder =
        WebviewWindowBuilder::new(app, "overlay", WebviewUrl::App("overlay.html".into()))
            .title("Overlay")
            .inner_size(0.0, 0.0)
            .center()
            .resizable(false)
            .visible(false)
            .skip_taskbar(true)
            .decorations(false)
            .transparent(true)
            .always_on_top(true)
            .focusable(true)
            .focused(false)
            .shadow(false);

    overlay_builder
        .build()
        .expect("Failed to build overlay window");

    // if let Some(win) = app.get_webview_window("overlay") {
    //     let _ = win.set_ignore_cursor_events(true);
    // }
}

// pub fn open_game_window(app: &tauri::AppHandle) {
//     let game_builder =
//         WebviewWindowBuilder::new(app, "game", WebviewUrl::App("game.html".into()))
//             .title("ARC Raiders")
//             .inner_size(1280.0, 720.0)
//             .center()
//             .resizable(true)
//             .visible(false);

//     game_builder
//         .build()
//         .expect("Failed to build overlay window");
// }

// use std::process::Command;

// pub fn launch_voicemeeter() -> Result<String, String> {
//     let path = r"C:\Program Files (x86)\VB\Voicemeeter\voicemeeter_x64.exe";
//     match Command::new(path).spawn() {
//         Ok(_) => Ok("Voicemeeter erfolgreich gestartet!".to_string()),
//         Err(e) => Err(format!("Fehler beim Starten von Voicemeeter: {}", e)),
//     }
// }

pub fn start_up(builder: Builder<Wry>) -> Builder<Wry> {
    builder
        .manage(VmState(Mutex::new(None)))
        .invoke_handler(tauri::generate_handler![
            handler::open_voicemeeterpage,
            handler::open_buymeacoffee,
            handler::close_raidio_app,
            handler::install_voicemeeter,
            keys::convert_keyboard_sav,
            keys::convert_sav_to_json,
            keys::get_key_for_action,
            keys::set_mouse_command,
            window::get_tracked_window_metrics,
            window::focus_game_window,
            login_voicemeeter,
            logout_voicemeeter,
            get_voicemeeter_state,
            set_strip_gain,
            set_strip_mute,
            set_bus_gain,
            set_bus_mute,
            restart_audio_engine,
        ])
        .setup(|app| {
            let app_handle = app.handle().clone();

            open_tray_icon(&app_handle);
            open_raidio_window(&app_handle);
            open_overlay_window(&app_handle);
            // open_game_window(&app_handle);

            window::start_tracking(&app_handle);

            let app_state = app.state::<AppState>().mouse_cmd.clone();
            keys::start_hooks(&app_handle, app_state);

            // if let Err(e) = launch_voicemeeter() {
            //     eprintln!("Voicemeeter Auto-Start fehlgeschlagen: {}", e);
            // }

            Ok(())
        })
}
