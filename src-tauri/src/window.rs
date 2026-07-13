use std::ffi::OsString;
use std::os::windows::ffi::OsStringExt;
use std::sync::{Arc, Mutex};
use tauri::{Builder, Emitter, Manager, Wry};
use windows::Win32::Foundation::{BOOL, HWND, LPARAM, RECT};
use windows::Win32::UI::WindowsAndMessaging::{
    AdjustWindowRectEx, EnumWindows, GetForegroundWindow, GetWindow, GetWindowLongPtrW,
    GetWindowRect, GetWindowTextW, IsHungAppWindow, IsIconic, IsWindow, IsWindowVisible,
    SetForegroundWindow, GWL_EXSTYLE, GWL_STYLE, GW_OWNER, WINDOW_EX_STYLE, WINDOW_STYLE,
    WS_EX_APPWINDOW, WS_EX_TOOLWINDOW,
};

/// Wrapper um HWND, damit er über thread-Grenzen (Send) transportiert werden kann.
/// HWND ist intern ein *mut c_void, was Rust als nicht-Send einstuft.
struct SendableHwnd(usize);
unsafe impl Send for SendableHwnd {}

impl SendableHwnd {
    fn hwnd(&self) -> HWND {
        HWND(self.0 as *mut core::ffi::c_void)
    }
}

#[derive(Clone, serde::Serialize, PartialEq)]
pub struct GameWindowMetrics {
    pub x: i32,
    pub y: i32,
    pub width: u32,
    pub height: u32,
    pub is_visible: bool,
    pub is_focused: bool,
    pub is_minimized: bool,
    pub is_rendering: bool,
    pub is_windowed: bool,
}

pub type SharedWindowMetrics = Arc<Mutex<Option<GameWindowMetrics>>>;

fn get_window_metrics(hwnd: HWND) -> Option<GameWindowMetrics> {
    unsafe {
        // Fenster existiert nicht mehr → frühzeitig None zurückgeben
        if !IsWindow(hwnd).as_bool() {
            return None;
        }

        let mut rect = RECT::default();
        if GetWindowRect(hwnd, &mut rect).is_err() {
            return None;
        }

        // Fensterstile abfragen, um die exakten Rahmenbedingungen zu bestimmen
        let style = GetWindowLongPtrW(hwnd, GWL_STYLE) as u32;
        let ex_style = GetWindowLongPtrW(hwnd, GWL_EXSTYLE) as u32;

        // Der "Inception-Trick": Wir füttern AdjustWindowRectEx ein leeres Rect (0,0,0,0).
        // Windows rechnet uns dann die negativen Offsets für die Ränder und die Titlebar aus.
        let mut border_rect = RECT::default();
        let _ = AdjustWindowRectEx(
            &mut border_rect,
            WINDOW_STYLE(style),
            false, // Spiele haben in 99.9% der Fälle kein klassisches Win32-Menü
            WINDOW_EX_STYLE(ex_style),
        );

        // Jetzt ziehen wir die berechneten Rahmen-Deltas vom originalen WindowRect ab.
        // Da border_rect.left/top negativ sind (z.B. -8, -31), verschiebt sich der Punkt nach innen.
        let client_left = rect.left - border_rect.left;
        let client_top = rect.top - border_rect.top;
        let client_right = rect.right - border_rect.right;
        let client_bottom = rect.bottom - border_rect.bottom;

        let width = (client_right - client_left).max(0) as u32;
        let height = (client_bottom - client_top).max(0) as u32;

        let is_visible = IsWindowVisible(hwnd).as_bool();
        let is_minimized = IsIconic(hwnd).as_bool();

        let foreground = GetForegroundWindow();
        let is_focused = foreground == hwnd;

        let is_hung = IsHungAppWindow(hwnd).as_bool();
        let is_rendering = is_visible && width > 100 && height > 100 && !is_hung;

        let is_windowed = height < 1080;

        return Some(GameWindowMetrics {
            x: client_left,
            y: client_top,
            width,
            height,
            is_visible,
            is_focused,
            is_minimized,
            is_rendering,
            is_windowed,
        });
    }
}

// fn force_focus_window(hwnd: HWND) {
//     unsafe {
//         let _ = BringWindowToTop(hwnd);
//         let _ = SetForegroundWindow(hwnd);
//     }
// }

fn start_window_tracking(window: tauri::WebviewWindow, shared_metrics: SharedWindowMetrics) {
    tauri::async_runtime::spawn(async move {
        let mut target_hwnd: Option<SendableHwnd> = None;
        let mut last_metrics: Option<GameWindowMetrics> = None;
        let mut rendering_event_fired = false;

        const IDLE_DELAY: u64 = 250; // Wenn das Spiel unberührt im Hintergrund liegt
        const ACTIVE_DELAY: u64 = 100; // Normales Tracking-Intervall
        const HIGH_PERF_DELAY: u64 = 16; // 60Hz-Modus für butterweiches Tracking bei Bewegung/Resize

        let mut current_delay = ACTIVE_DELAY;
        let mut high_perf_cooldown = 0u8; // Hält den High-Perf-Modus für ein paar Ticks aktiv

        // let _ = window.show();
        // let _ = window.set_focus();
        // let _ = window.hide();

        loop {
            tokio::time::sleep(tokio::time::Duration::from_millis(current_delay)).await;

            // println!("[Raidio-Tracker] Info -> current_delay:{}", current_delay);

            if target_hwnd.is_none() {
                target_hwnd =
                    get_window_from_taskbar("ARC Raiders").map(|h| SendableHwnd(h.0 as usize));

                if target_hwnd.is_none() {
                    {
                        let mut lock = shared_metrics.lock().unwrap();
                        *lock = None;
                    }
                    current_delay = IDLE_DELAY;
                    continue;
                }
            }

            if let Some(ref hwnd_wrapper) = target_hwnd {
                let hwnd = hwnd_wrapper.hwnd();

                // Explizite Prüfung: Fenster noch gültig?
                let still_alive = unsafe { IsWindow(hwnd).as_bool() };
                if !still_alive {
                    println!(
                        "[Raidio-Tracker] HWND ungültig (Fenster geschlossen). Suche wird neu gestartet..."
                    );
                    target_hwnd = None;
                    last_metrics = None;
                    rendering_event_fired = false;
                    {
                        let mut lock = shared_metrics.lock().unwrap();
                        *lock = None;
                    }
                    let _ = window.hide();
                    current_delay = IDLE_DELAY;
                    continue;
                }

                if let Some(metrics) = get_window_metrics(hwnd) {
                    {
                        let mut lock = shared_metrics.lock().unwrap();
                        *lock = Some(metrics.clone());
                    }

                    if metrics.is_rendering && !rendering_event_fired {
                        rendering_event_fired = true;
                        println!("[Raidio-Tracker] MATCH! Spiel rendert vollständig. Schieße Event 'game-rendering-started'.");
                        let _ = window.emit("game-rendering-started", &metrics);
                    }

                    // --- DYNAMISCHE TICK-RATE BERECHNUNG ---
                    if let Some(ref last) = last_metrics {
                        // Haben sich Position oder Dimensionen verändert?
                        let geometry_changed = last.x != metrics.x
                            || last.y != metrics.y
                            || last.width != metrics.width
                            || last.height != metrics.height;

                        if geometry_changed {
                            // Fenster bewegt sich! Setze Cooldown zurück und gib Kette.
                            high_perf_cooldown = 10; // Bleibe mindestens 10 Ticks im High-Perf-Modus
                            current_delay = HIGH_PERF_DELAY;
                        } else if high_perf_cooldown > 0 {
                            // Bewegung vorbei, aber wir warten den Cooldown ab
                            high_perf_cooldown -= 1;
                            current_delay = HIGH_PERF_DELAY;
                        } else if !metrics.is_focused || metrics.is_minimized {
                            // Spiel tabbed out oder minimiert -> Maximale Entspannung für die CPU
                            current_delay = IDLE_DELAY;
                        } else {
                            // Spiel läuft im Fokus, bewegt sich aber nicht
                            current_delay = ACTIVE_DELAY;
                        }
                    } else {
                        current_delay = ACTIVE_DELAY;
                    }
                    // ----------------------------------------

                    if last_metrics.as_ref() != Some(&metrics) {
                        if metrics.width > 0 {
                            // let _ = window.emit("window-opened", true);

                            println!(
                                "[Raidio-Tracker] Info -> x:{}, y:{}, w:{}, h:{}, is_focused:{}, is_minimized:{}, is_visible:{}, is_rendering:{}, is_windowed:{}",
                                metrics.x,
                                metrics.y,
                                metrics.width,
                                metrics.height,
                                metrics.is_focused,
                                metrics.is_minimized,
                                metrics.is_visible,
                                metrics.is_rendering,
                                metrics.is_windowed
                            );

                            // if !window.is_focused().expect("REASON") {
                            //     if !metrics.is_focused {
                            //         println!("[Raidio-Tracker] Overlay not focused nor GameWindow focused. Verstecke alle Overlays.");
                            //         if window.is_visible().expect("REASON") {
                            //             let _ = window.hide();
                            //         }
                            //     } else {
                            //         let _ = window.show();
                            //         let _ = window.set_focus();
                            //     }
                            // }

                            // if metrics.is_minimized {
                            //     println!("[Raidio-Tracker] Fenster minimiert/unsichtbar. Verstecke alle Overlays.");
                            //     let _ = window.hide();
                            // }

                            // let _ = window.set_ignore_cursor_events(true);

                            if metrics.is_focused {
                                let _ =
                                    window.set_size(tauri::Size::Physical(tauri::PhysicalSize {
                                        width: metrics.width as u32,
                                        height: metrics.height as u32,
                                    }));

                                let _ = window.set_position(tauri::Position::Physical(
                                    tauri::PhysicalPosition {
                                        x: metrics.x,
                                        y: metrics.y,
                                    },
                                ));
                            } else {
                                if !window.is_focused().expect("REASON") {
                                    unsafe {
                                        let _ = SetForegroundWindow(hwnd);
                                    }
                                }
                            }
                        }

                        last_metrics = Some(metrics);
                    }
                } else {
                    println!(
                        "[Raidio-Tracker] Fenster wurde geschlossen. Suche beginnt von vorn..."
                    );
                    target_hwnd = None; // SendableHwnd wird gedroppt
                    last_metrics = None;
                    rendering_event_fired = false;
                    {
                        let mut lock = shared_metrics.lock().unwrap();
                        *lock = None;
                    }

                    let _ = window.hide();

                    current_delay = IDLE_DELAY;
                }
            }
        }
    });
}

//
//
//
#[tauri::command]
pub fn get_tracked_window_metrics(
    state: tauri::State<'_, SharedWindowMetrics>,
) -> Option<GameWindowMetrics> {
    state.lock().unwrap().clone()
}

pub fn init_state(builder: Builder<Wry>) -> Builder<Wry> {
    let shared_metrics: SharedWindowMetrics = Arc::new(Mutex::new(None));
    builder.manage(shared_metrics)
}

pub fn start_tracking(app_handle: &tauri::AppHandle) {
    if let Some(win) = app_handle.get_webview_window("overlay") {
        let shared_metrics = app_handle.state::<SharedWindowMetrics>().inner().clone();
        start_window_tracking(win, shared_metrics);
    } else {
        println!(
            "[Raidio-Tracker] FEHLER: Kein gültiges Overlay-Fenster für das Tracking gefunden!"
        );
    }
}

//
//
//
fn get_window_from_taskbar(win_name: &str) -> Option<HWND> {
    let windows = collect_taskbar_windows();
    let cleaned_target = clean_string(win_name);

    for (hwnd, title) in windows {
        let cleaned_title = clean_string(&title);

        if cleaned_title.contains("Minecraft") || title.contains("Minecraft") {
            // println!(
            //     "[Taskleiste] Match-Versuch: Original='{}' -> Bereinigt='{}'",
            //     title, cleaned_title
            // );
            // unsafe {
            //     let _ = SetForegroundWindow(hwnd);
            // }
            return Some(hwnd);
        }

        if cleaned_title == cleaned_target {
            // unsafe {
            //     let _ = SetForegroundWindow(hwnd);
            // }
            return Some(hwnd);
        }
    }
    None
}

fn clean_string(input: &str) -> String {
    let mut result = String::new();

    for c in input.chars() {
        if c.is_whitespace() {
            result.push(' ');
        } else if c.is_ascii_alphanumeric() || c.is_ascii_punctuation() {
            result.push(c);
        }
    }
    result.split_whitespace().collect::<Vec<&str>>().join(" ")
}

fn collect_taskbar_windows() -> Vec<(HWND, String)> {
    let windows_list: Arc<Mutex<Vec<(HWND, String)>>> = Arc::new(Mutex::new(Vec::new()));
    let windows_ptr = Arc::into_raw(Arc::clone(&windows_list));

    unsafe {
        let _ = EnumWindows(Some(enum_taskbar_callback), LPARAM(windows_ptr as isize));
        let _ = Arc::from_raw(windows_ptr);
    }
    Arc::try_unwrap(windows_list)
        .unwrap_or_else(|_| panic!("Borrow Checker Macarena fehlgeschlagen!"))
        .into_inner()
        .unwrap()
}

unsafe extern "system" fn enum_taskbar_callback(hwnd: HWND, lparam: LPARAM) -> BOOL {
    if !IsWindowVisible(hwnd).as_bool() {
        return BOOL(1);
    }

    let ex_style = GetWindowLongPtrW(hwnd, GWL_EXSTYLE) as u32;
    let has_appwindow = ex_style & WS_EX_APPWINDOW.0 != 0;
    let has_toolwindow = ex_style & WS_EX_TOOLWINDOW.0 != 0;
    let has_owner = GetWindow(hwnd, GW_OWNER)
        .ok()
        .map_or(false, |owner| owner.0 != std::ptr::null_mut());

    let show_in_taskbar = has_appwindow || (!has_owner && !has_toolwindow);
    if !show_in_taskbar {
        return BOOL(1);
    }

    let mut buffer = [0u16; 512];
    let length = GetWindowTextW(hwnd, &mut buffer);
    if length <= 0 {
        return BOOL(1);
    }

    let title = OsString::from_wide(&buffer[..length as usize])
        .to_string_lossy()
        .into_owned();

    // println!(
    //     "[Taskleiste] Gefundenes Fenster -> HWND: {:?}, Titel: '{}'",
    //     hwnd, title
    // );

    let windows = &*(lparam.0 as *const Mutex<Vec<(HWND, String)>>);

    if let Ok(mut lock) = windows.lock() {
        lock.push((hwnd, title));
    }

    BOOL(1)
}
