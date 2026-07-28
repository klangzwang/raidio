use std::fs::File;
use std::path::PathBuf;
use std::thread;
use std::time::Duration;
use tauri::{command, Emitter};
use uesave::Save;

use serde::{Deserialize, Serialize};
use std::sync::{Arc, Mutex};
use windows::Win32::Foundation::POINT;
use windows::Win32::UI::Input::KeyboardAndMouse::{
    mouse_event, GetAsyncKeyState, MOUSEEVENTF_LEFTDOWN, MOUSEEVENTF_LEFTUP, MOUSEEVENTF_MOVE,
};
use windows::Win32::UI::WindowsAndMessaging::GetCursorPos;

// 1. Enum für den Arbeitsmodus
#[derive(Serialize, Deserialize, Clone, PartialEq)]
pub enum WorkingMode {
    None,
    MoveToLocation,
    MoveToAABB,
    MoveToLocations,
}

// 2. Struct für die AABB-Werte
#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct AABB {
    pub min_x: i32,
    pub max_x: i32,
    pub min_y: i32,
    pub max_y: i32,
}

// NEU: x und y durch aabb ersetzt!
#[derive(Serialize, Deserialize, Clone, Debug)]
pub struct MoveStation {
    pub aabb: AABB,
    pub click_press: bool,
    pub click_release: bool,
}

// 3. Payload (target_x und target_y komplett gelöscht!)
#[derive(Serialize, Deserialize, Clone)]
pub struct MouseCommand {
    pub mode: WorkingMode,
    pub aabb: Option<AABB>,
    pub stations: Option<Vec<MoveStation>>,
}

// Globaler State für Tauri
pub struct AppState {
    pub mouse_cmd: Arc<Mutex<MouseCommand>>,
}

impl Default for MouseCommand {
    fn default() -> Self {
        Self {
            mode: WorkingMode::None,
            aabb: None,
            stations: None,
        }
    }
}

#[tauri::command]
pub fn set_mouse_command(cmd: MouseCommand, state: tauri::State<AppState>) {
    let mut lock = state.mouse_cmd.lock().unwrap();
    *lock = cmd;
    println!("Neuer WorkingMode gesetzt!");
}

// pub fn start_keyboard_and_mouse_hook(app_state: Arc<Mutex<MouseCommand>>) {
//     thread::spawn(move || {
//         let manual_speed = 5; // Pixel pro Schritt für manuelle Steuerung
//         let auto_speed = 50; // Pixel pro Schritt für automatische AABB-Bewegung
//         let is_manual_allowed = 0;

//         loop {
//             // Entspricht pyautogui.PAUSE = 0, aber wir brauchen einen kleinen Sleep,
//             // um die CPU nicht zu 100% auszulasten.
//             thread::sleep(Duration::from_millis(10));

//             // Wir holen uns den aktuellen Modus und AABB-Werte, ohne den Lock zu lange zu halten
//             // let (mode, aabb_opt) = {
//             //     let lock = app_state.lock().unwrap();
//             //     (lock.mode.clone(), lock.aabb.clone())
//             // };

//             let mode = { app_state.lock().unwrap().mode.clone() };

//             unsafe {
//                 match mode {
//                     WorkingMode::MoveToAABB => {
//                         if let Some(aabb) = aabb_opt {
//                             let mut pt = POINT { x: 0, y: 0 };
//                             let _ = GetCursorPos(&mut pt);

//                             // Prüfe, ob sich der Mauszeiger innerhalb der AABB befindet
//                             if pt.x >= aabb.min_x
//                                 && pt.x <= aabb.max_x
//                                 && pt.y >= aabb.min_y
//                                 && pt.y <= aabb.max_y
//                             {
//                                 println!("Ziel-Bereich (AABB) erreicht! (Return: True)");

//                                 // Zustand wieder auf None setzen, um Modus zu beenden
//                                 let mut lock = app_state.lock().unwrap();
//                                 lock.mode = WorkingMode::None;
//                             } else {
//                                 // Berechne den Mittelpunkt der Box als grobes Ziel
//                                 let target_x = (aabb.min_x + aabb.max_x) / 2;
//                                 let target_y = (aabb.min_y + aabb.max_y) / 2;

//                                 let mut dx = 0;
//                                 let mut dy = 0;

//                                 // Simuliere Bewegung basierend auf den relativen Richtungen
//                                 if pt.y > target_y {
//                                     dy -= auto_speed;
//                                 } else if pt.y < target_y {
//                                     dy += auto_speed;
//                                 }

//                                 if pt.x > target_x {
//                                     dx -= auto_speed;
//                                 } else if pt.x < target_x {
//                                     dx += auto_speed;
//                                 }

//                                 // Maus bewegen
//                                 mouse_event(MOUSEEVENTF_MOVE, dx, dy, 0, 0);
//                             }
//                         }
//                     }
//                     WorkingMode::None => {
//                         if is_manual_allowed == 1 {
//                             // --- Manuelle 8-Wege-Steuerung per Numpad ---
//                             let np1 = (GetAsyncKeyState(0x61) as u16 & 0x8000) != 0;
//                             let np2 = (GetAsyncKeyState(0x62) as u16 & 0x8000) != 0;
//                             let np3 = (GetAsyncKeyState(0x63) as u16 & 0x8000) != 0;
//                             let np4 = (GetAsyncKeyState(0x64) as u16 & 0x8000) != 0;
//                             let np5 = (GetAsyncKeyState(0x65) as u16 & 0x8000) != 0;
//                             let np6 = (GetAsyncKeyState(0x66) as u16 & 0x8000) != 0;
//                             let np7 = (GetAsyncKeyState(0x67) as u16 & 0x8000) != 0;
//                             let np8 = (GetAsyncKeyState(0x68) as u16 & 0x8000) != 0;
//                             let np9 = (GetAsyncKeyState(0x69) as u16 & 0x8000) != 0;

//                             // Linksklick auf Numpad 5
//                             if np5 {
//                                 mouse_event(MOUSEEVENTF_LEFTDOWN | MOUSEEVENTF_LEFTUP, 0, 0, 0, 0);
//                                 thread::sleep(Duration::from_millis(100)); // Debounce
//                                 continue;
//                             }

//                             let mut dx = 0;
//                             let mut dy = 0;

//                             if np8 || np7 || np9 {
//                                 dy -= manual_speed;
//                             } // Hoch
//                             if np2 || np1 || np3 {
//                                 dy += manual_speed;
//                             } // Runter
//                             if np4 || np7 || np1 {
//                                 dx -= manual_speed;
//                             } // Links
//                             if np6 || np9 || np3 {
//                                 dx += manual_speed;
//                             } // Rechts

//                             // Nur bewegen, wenn Tasten gedrückt werden
//                             if dx != 0 || dy != 0 {
//                                 mouse_event(MOUSEEVENTF_MOVE, dx, dy, 0, 0);
//                             }
//                         }
//                     }
//                     _ => {
//                         // Platzhalter für WorkingMode::MoveToLocation etc.
//                     }
//                 }
//             }
//         }
//     });
// }

pub fn start_keyboard_and_mouse_hook(app_state: Arc<Mutex<MouseCommand>>) {
    thread::spawn(move || {
        let manual_speed = 5;
        let auto_speed = 50;
        let is_manual_allowed = 0;

        loop {
            thread::sleep(Duration::from_millis(10));

            // Wir holen uns den gesamten Command-State
            // WICHTIG: Im MoveToLocations-Modus müssen wir den State verändern (Stationen löschen),
            // daher machen wir das Locking direkt in den jeweiligen Match-Arms!
            let mode = { app_state.lock().unwrap().mode.clone() };

            unsafe {
                match mode {
                    WorkingMode::MoveToAABB => {
                        let aabb_opt = { app_state.lock().unwrap().aabb.clone() };
                        if let Some(aabb) = aabb_opt {
                            let mut pt = POINT { x: 0, y: 0 };
                            let _ = GetCursorPos(&mut pt);

                            // ERFOLG: Maus ist irgendwo INNERHALB der Box
                            if pt.x >= aabb.min_x
                                && pt.x <= aabb.max_x
                                && pt.y >= aabb.min_y
                                && pt.y <= aabb.max_y
                            {
                                println!("Ziel-Bereich (AABB) erreicht!");
                                app_state.lock().unwrap().mode = WorkingMode::None;
                            } else {
                                let target_x = (aabb.min_x + aabb.max_x) / 2;
                                let target_y = (aabb.min_y + aabb.max_y) / 2;
                                let mut dx = 0;
                                let mut dy = 0;
                                if pt.y > target_y {
                                    dy -= auto_speed;
                                } else if pt.y < target_y {
                                    dy += auto_speed;
                                }
                                if pt.x > target_x {
                                    dx -= auto_speed;
                                } else if pt.x < target_x {
                                    dx += auto_speed;
                                }
                                mouse_event(MOUSEEVENTF_MOVE, dx, dy, 0, 0);
                            }
                        }
                    }
                    WorkingMode::MoveToLocation => {
                        let mut pt = POINT { x: 0, y: 0 };
                        let _ = GetCursorPos(&mut pt);

                        let mut lock = app_state.lock().unwrap();
                        let mut finished = false;

                        // Wir nutzen das generelle `aabb` Feld des Commands für den Single-Move
                        if let Some(aabb) = &lock.aabb {
                            // Berechne exakten Mittelpunkt
                            let tx = (aabb.min_x + aabb.max_x) / 2;
                            let ty = (aabb.min_y + aabb.max_y) / 2;

                            let diff_x = tx - pt.x;
                            let diff_y = ty - pt.y;

                            // ERFOLG: Maus ist EXAKT auf dem Mittelpunkt
                            if diff_x == 0 && diff_y == 0 {
                                println!("Mittelpunkt der AABB (X:{} Y:{}) erreicht!", tx, ty);
                                finished = true;
                            } else {
                                let move_x = diff_x.clamp(-auto_speed, auto_speed);
                                let move_y = diff_y.clamp(-auto_speed, auto_speed);
                                mouse_event(MOUSEEVENTF_MOVE, move_x, move_y, 0, 0);
                            }
                        } else {
                            finished = true; // Keine AABB übergeben, abbrechen
                        }

                        if finished {
                            lock.mode = WorkingMode::None;
                        }
                    }
                    WorkingMode::MoveToLocations => {
                        let mut pt = POINT { x: 0, y: 0 };
                        let _ = GetCursorPos(&mut pt);

                        let mut lock = app_state.lock().unwrap();
                        let mut finished = false;

                        if let Some(ref mut stations) = lock.stations {
                            if stations.is_empty() {
                                finished = true;
                            } else {
                                let current = &stations[0];

                                // Ziel ist der Mittelpunkt der Stations-AABB
                                let tx = (current.aabb.min_x + current.aabb.max_x) / 2;
                                let ty = (current.aabb.min_y + current.aabb.max_y) / 2;

                                let diff_x = tx - pt.x;
                                let diff_y = ty - pt.y;

                                // ERFOLG: Exakter Mittelpunkt der aktuellen Station erreicht
                                if diff_x == 0 && diff_y == 0 {
                                    if current.click_press && current.click_release {
                                        mouse_event(
                                            MOUSEEVENTF_LEFTDOWN | MOUSEEVENTF_LEFTUP,
                                            0,
                                            0,
                                            0,
                                            0,
                                        );
                                        println!("Klick auf Station-Mitte (X:{}, Y:{})", tx, ty);
                                    } else if current.click_press {
                                        mouse_event(MOUSEEVENTF_LEFTDOWN, 0, 0, 0, 0);
                                        println!("Press auf Station-Mitte (X:{}, Y:{})", tx, ty);
                                    } else if current.click_release {
                                        mouse_event(MOUSEEVENTF_LEFTUP, 0, 0, 0, 0);
                                        println!("Release auf Station-Mitte (X:{}, Y:{})", tx, ty);
                                    }

                                    stations.remove(0);
                                    thread::sleep(Duration::from_millis(50));
                                } else {
                                    let move_x = diff_x.clamp(-auto_speed, auto_speed);
                                    let move_y = diff_y.clamp(-auto_speed, auto_speed);
                                    mouse_event(MOUSEEVENTF_MOVE, move_x, move_y, 0, 0);
                                }
                            }
                        } else {
                            finished = true;
                        }

                        if finished {
                            println!("Alle MoveStations (AABBs) erfolgreich abgearbeitet!");
                            lock.mode = WorkingMode::None;
                        }
                    }
                    WorkingMode::None => {
                        if is_manual_allowed == 1 {
                            // --- Manuelle 8-Wege-Steuerung per Numpad ---
                            let np1 = (GetAsyncKeyState(0x61) as u16 & 0x8000) != 0;
                            let np2 = (GetAsyncKeyState(0x62) as u16 & 0x8000) != 0;
                            let np3 = (GetAsyncKeyState(0x63) as u16 & 0x8000) != 0;
                            let np4 = (GetAsyncKeyState(0x64) as u16 & 0x8000) != 0;
                            let np5 = (GetAsyncKeyState(0x65) as u16 & 0x8000) != 0;
                            let np6 = (GetAsyncKeyState(0x66) as u16 & 0x8000) != 0;
                            let np7 = (GetAsyncKeyState(0x67) as u16 & 0x8000) != 0;
                            let np8 = (GetAsyncKeyState(0x68) as u16 & 0x8000) != 0;
                            let np9 = (GetAsyncKeyState(0x69) as u16 & 0x8000) != 0;

                            // Linksklick auf Numpad 5
                            if np5 {
                                mouse_event(MOUSEEVENTF_LEFTDOWN | MOUSEEVENTF_LEFTUP, 0, 0, 0, 0);
                                thread::sleep(Duration::from_millis(100)); // Debounce
                                continue;
                            }

                            let mut dx = 0;
                            let mut dy = 0;

                            if np8 || np7 || np9 {
                                dy -= manual_speed;
                            } // Hoch
                            if np2 || np1 || np3 {
                                dy += manual_speed;
                            } // Runter
                            if np4 || np7 || np1 {
                                dx -= manual_speed;
                            } // Links
                            if np6 || np9 || np3 {
                                dx += manual_speed;
                            } // Rechts

                            // Nur bewegen, wenn Tasten gedrückt werden
                            if dx != 0 || dy != 0 {
                                mouse_event(MOUSEEVENTF_MOVE, dx, dy, 0, 0);
                            }
                        }
                    }
                }
            }
        }
    });
}

//
//
//
#[command]
pub fn get_key_for_action(action_name: String) -> Result<String, String> {
    let file_path = get_keyboard_sav_path()?;
    if !file_path.exists() {
        return Err("SAV Datei nicht gefunden.".into());
    }
    let mut file = File::open(&file_path).map_err(|e| format!("{}", e))?;
    let save = Save::read(&mut file).map_err(|e| format!("{}", e))?;
    let json_value = serde_json::to_value(&save).map_err(|e| format!("{}", e))?;
    let ue_key = find_ue_key(&json_value, &action_name)
        .ok_or_else(|| "Aktion nicht gefunden".to_string())?;
    let raidio_key = map_ue_key_to_raidio(&ue_key).ok_or_else(|| "Mapping-Fehler".to_string())?;
    Ok(raidio_key.to_string())
}

fn find_ue_key(value: &serde_json::Value, action_name: &str) -> Option<String> {
    match value {
        serde_json::Value::Object(map) => {
            let map_str = serde_json::to_string(map).unwrap_or_default();
            if map_str.contains(action_name) {
                if let Some(key_node) = map.get("Key").or_else(|| map.get("KeyName")) {
                    if let Some(key_str) = extract_string_property(key_node) {
                        return Some(key_str);
                    }
                }
            }
            for (_, v) in map {
                if let Some(res) = find_ue_key(v, action_name) {
                    return Some(res);
                }
            }
        }
        serde_json::Value::Array(arr) => {
            for v in arr {
                if let Some(res) = find_ue_key(v, action_name) {
                    return Some(res);
                }
            }
        }
        _ => {}
    }
    None
}

fn extract_string_property(value: &serde_json::Value) -> Option<String> {
    match value {
        serde_json::Value::String(s) => Some(s.clone()),
        serde_json::Value::Object(map) => {
            if let Some(serde_json::Value::String(s)) = map.get("NameProperty") {
                return Some(s.clone());
            }
            if let Some(serde_json::Value::String(s)) = map.get("KeyName") {
                return Some(s.clone());
            }
            for (_, v) in map {
                if let Some(s) = extract_string_property(v) {
                    return Some(s);
                }
            }
            None
        }
        _ => None,
    }
}

fn map_ue_key_to_raidio(ue_key: &str) -> Option<&'static str> {
    let clean_key = ue_key.replace("\"", "");
    match clean_key.as_str() {
        "A" => Some("KeyA"),
        "B" => Some("KeyB"),
        "C" => Some("KeyC"),
        "D" => Some("KeyD"),
        "E" => Some("KeyE"),
        "F" => Some("KeyF"),
        "G" => Some("KeyG"),
        "H" => Some("KeyH"),
        "I" => Some("KeyI"),
        "J" => Some("KeyJ"),
        "K" => Some("KeyK"),
        "L" => Some("KeyL"),
        "M" => Some("KeyM"),
        "N" => Some("KeyN"),
        "O" => Some("KeyO"),
        "P" => Some("KeyP"),
        "Q" => Some("KeyQ"),
        "R" => Some("KeyR"),
        "S" => Some("KeyS"),
        "T" => Some("KeyT"),
        "U" => Some("KeyU"),
        "V" => Some("KeyV"),
        "W" => Some("KeyW"),
        "X" => Some("KeyX"),
        "Y" => Some("KeyY"),
        "Z" => Some("KeyZ"),
        "Zero" | "0" => Some("Digit0"),
        "One" | "1" => Some("Digit1"),
        "Two" | "2" => Some("Digit2"),
        "Three" | "3" => Some("Digit3"),
        "Four" | "4" => Some("Digit4"),
        "Five" | "5" => Some("Digit5"),
        "Six" | "6" => Some("Digit6"),
        "Seven" | "7" => Some("Digit7"),
        "Eight" | "8" => Some("Digit8"),
        "Nine" | "9" => Some("Digit9"),
        "SpaceBar" => Some("Space"),
        "LeftShift" => Some("ShiftLeft"),
        "RightShift" => Some("ShiftRight"),
        "LeftControl" => Some("ControlLeft"),
        "RightControl" => Some("ControlRight"),
        "LeftAlt" => Some("AltLeft"),
        "RightAlt" => Some("AltRight"),
        "Enter" => Some("Enter"),
        "Escape" => Some("Escape"),
        "Tab" => Some("Tab"),
        "BackSpace" | "Backspace" => Some("Backspace"),
        _ => None,
    }
}

const KEY_MAP: &[(i32, &str)] = &[
    (0x08, "Backspace"),
    (0x09, "Tab"),
    (0x0D, "Enter"),
    (0x1B, "Escape"),
    (0x20, "Space"),
    (0x21, "PageUp"),
    (0x22, "PageDown"),
    (0x23, "End"),
    (0x24, "Home"),
    (0x25, "ArrowLeft"),
    (0x26, "ArrowUp"),
    (0x27, "ArrowRight"),
    (0x28, "ArrowDown"),
    (0x2D, "Insert"),
    (0x2E, "Delete"),
    (0x30, "Digit0"),
    (0x31, "Digit1"),
    (0x32, "Digit2"),
    (0x33, "Digit3"),
    (0x34, "Digit4"),
    (0x35, "Digit5"),
    (0x36, "Digit6"),
    (0x37, "Digit7"),
    (0x38, "Digit8"),
    (0x39, "Digit9"),
    (0x41, "KeyA"),
    (0x42, "KeyB"),
    (0x43, "KeyC"),
    (0x44, "KeyD"),
    (0x45, "KeyE"),
    (0x46, "KeyF"),
    (0x47, "KeyG"),
    (0x48, "KeyH"),
    (0x49, "KeyI"),
    (0x4A, "KeyJ"),
    (0x4B, "KeyK"),
    (0x4C, "KeyL"),
    (0x4D, "KeyM"),
    (0x4E, "KeyN"),
    (0x4F, "KeyO"),
    (0x50, "KeyP"),
    (0x51, "KeyQ"),
    (0x52, "KeyR"),
    (0x53, "KeyS"),
    (0x54, "KeyT"),
    (0x55, "KeyU"),
    (0x56, "KeyV"),
    (0x57, "KeyW"),
    (0x58, "KeyX"),
    (0x59, "KeyY"),
    (0x5A, "KeyZ"),
    (0x60, "Numpad0"),
    (0x61, "Numpad1"),
    (0x62, "Numpad2"),
    (0x63, "Numpad3"),
    (0x64, "Numpad4"),
    (0x65, "Numpad5"),
    (0x66, "Numpad6"),
    (0x67, "Numpad7"),
    (0x68, "Numpad8"),
    (0x69, "Numpad9"),
    (0x6A, "NumpadMultiply"),
    (0x6B, "NumpadAdd"),
    (0x6D, "NumpadSubtract"),
    (0x6E, "NumpadDecimal"),
    (0x6F, "NumpadDivide"),
    (0x70, "F1"),
    (0x71, "F2"),
    (0x72, "F3"),
    (0x73, "F4"),
    (0x74, "F5"),
    (0x75, "F6"),
    (0x76, "F7"),
    (0x77, "F8"),
    (0x78, "F9"),
    (0x79, "F10"),
    (0x7A, "F11"),
    (0x7B, "F12"),
    (0x7C, "F13"),
    (0x7D, "F14"),
    (0x7E, "F15"),
    (0x7F, "F16"),
    (0x80, "F17"),
    (0x81, "F18"),
    (0x82, "F19"),
    (0x83, "F20"),
    (0x84, "F21"),
    (0x85, "F22"),
    (0x86, "F23"),
    (0x87, "F24"),
    (0xA0, "ShiftLeft"),
    (0xA1, "ShiftRight"),
    (0xA2, "ControlLeft"),
    (0xA3, "ControlRight"),
    (0xA4, "AltLeft"),
    (0xA5, "AltRight"),
    (0xBA, "Semicolon"),
    (0xBB, "Equal"),
    (0xBC, "Comma"),
    (0xBD, "Minus"),
    (0xBE, "Period"),
    (0xBF, "Slash"),
    (0xC0, "Backquote"),
    (0xDB, "BracketLeft"),
    (0xDC, "Backslash"),
    (0xDD, "BracketRight"),
    (0xDE, "Quote"),
];

fn start_keyboard_hook(app_handle: tauri::AppHandle) {
    thread::spawn(move || {
        let mut pressed_states = vec![false; KEY_MAP.len()];

        loop {
            thread::sleep(Duration::from_millis(25));

            unsafe {
                for (idx, &(vk, key_name)) in KEY_MAP.iter().enumerate() {
                    let key_state = GetAsyncKeyState(vk);
                    let is_pressed = (key_state as u16 & 0x8000) != 0;
                    let was_pressed = pressed_states[idx];
                    if is_pressed && !was_pressed {
                        pressed_states[idx] = true;
                        let _ = app_handle.emit("global-key-press", key_name);
                    } else if !is_pressed && was_pressed {
                        pressed_states[idx] = false;
                        let _ = app_handle.emit("global-key-release", key_name);
                    }
                }
            }
        }
    });
}

pub fn start_hooks(app_handle: &tauri::AppHandle, app_state: Arc<Mutex<MouseCommand>>) {
    start_keyboard_hook(app_handle.clone());
    start_keyboard_and_mouse_hook(app_state);
}

fn get_keyboard_sav_path() -> Result<PathBuf, String> {
    let local_app_data = std::env::var("LOCALAPPDATA")
        .map_err(|_| "LOCALAPPDATA-Umgebungsvariable konnte nicht gelesen werden.".to_string())?;

    Ok(PathBuf::from(local_app_data)
        .join("PioneerGame")
        .join("Saved")
        .join("SaveGames")
        .join("EmbarkSaveGameClientKeyBindings.sav"))
}

#[command]
pub fn convert_keyboard_sav() -> Result<String, String> {
    let file_path = get_keyboard_sav_path()?;
    if !file_path.exists() {
        return Err(format!("Datei nicht gefunden: {:?}", file_path));
    }
    let mut file = File::open(&file_path).map_err(|e| format!("Fehler beim Öffnen: {}", e))?;
    let save = Save::read(&mut file).map_err(|e| format!("Fehler beim Parsen: {}", e))?;
    serde_json::to_string_pretty(&save).map_err(|e| format!("Fehler bei JSON-Generierung: {}", e))
}

#[command]
pub fn convert_sav_to_json(file_path: String) -> Result<String, String> {
    let path = std::path::PathBuf::from(&file_path);

    if !path.exists() {
        return Err(format!("Datei nicht gefunden: {}", file_path));
    }

    if !path.extension().map_or(false, |ext| ext == "sav") {
        return Err("Nur .sav-Dateien werden unterstützt.".to_string());
    }

    let mut file = File::open(&path).map_err(|e| format!("Fehler beim Öffnen der Datei: {}", e))?;

    let save = Save::read(&mut file)
        .map_err(|e| format!("Fehler beim Parsen der SAV-Datei (uesave): {}", e))?;

    serde_json::to_string_pretty(&save).map_err(|e| format!("Fehler bei JSON-Generierung: {}", e))
}
