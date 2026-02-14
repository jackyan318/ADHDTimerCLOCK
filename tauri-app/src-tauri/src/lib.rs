use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use tauri::Manager;

// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Task {
    pub id: String,
    pub name: String,
    pub icon: String,
    pub focus_duration: i32,
    pub streak: i32,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub last_completed_at: Option<String>,
    pub created_at: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub category: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub completed: Option<bool>,
}

// Application state
pub struct AppState {
    tasks: Vec<Task>,
    completed_tasks: Vec<Task>,
}

impl AppState {
    fn new() -> Self {
        Self {
            tasks: Vec::new(),
            completed_tasks: Vec::new(),
        }
    }
}

// Get the data directory for storing tasks
fn get_data_dir() -> Result<PathBuf, String> {
    let data_dir = dirs::data_local_dir()
        .ok_or("Could not find local data directory")?
        .join("adhd-timer-clock");

    // Create directory if it doesn't exist
    if !data_dir.exists() {
        fs::create_dir_all(&data_dir)
            .map_err(|e| format!("Failed to create data directory: {}", e))?;
    }

    Ok(data_dir)
}

// Get tasks file path
fn get_tasks_path() -> Result<PathBuf, String> {
    Ok(get_data_dir()?.join("tasks.json"))
}

// Get completed tasks file path
fn get_completed_tasks_path() -> Result<PathBuf, String> {
    Ok(get_data_dir()?.join("completed_tasks.json"))
}

// Load tasks from file
fn load_tasks_from_file() -> Result<Vec<Task>, String> {
    let tasks_path = get_tasks_path()?;

    if !tasks_path.exists() {
        return Ok(Vec::new());
    }

    let content = fs::read_to_string(&tasks_path)
        .map_err(|e| format!("Failed to read tasks file: {}", e))?;

    serde_json::from_str(&content)
        .map_err(|e| format!("Failed to parse tasks: {}", e))
}

// Load completed tasks from file
fn load_completed_tasks_from_file() -> Result<Vec<Task>, String> {
    let tasks_path = get_completed_tasks_path()?;

    if !tasks_path.exists() {
        return Ok(Vec::new());
    }

    let content = fs::read_to_string(&tasks_path)
        .map_err(|e| format!("Failed to read completed tasks file: {}", e))?;

    serde_json::from_str(&content)
        .map_err(|e| format!("Failed to parse completed tasks: {}", e))
}

// Save tasks to file
fn save_tasks_to_file(tasks: &[Task]) -> Result<(), String> {
    let tasks_path = get_tasks_path()?;

    let content = serde_json::to_string_pretty(tasks)
        .map_err(|e| format!("Failed to serialize tasks: {}", e))?;

    fs::write(&tasks_path, content)
        .map_err(|e| format!("Failed to write tasks file: {}", e))
}

// Save completed tasks to file
fn save_completed_tasks_to_file(tasks: &[Task]) -> Result<(), String> {
    let tasks_path = get_completed_tasks_path()?;

    let content = serde_json::to_string_pretty(tasks)
        .map_err(|e| format!("Failed to serialize completed tasks: {}", e))?;

    fs::write(&tasks_path, content)
        .map_err(|e| format!("Failed to write completed tasks file: {}", e))
}

// Tauri commands
#[tauri::command]
fn get_tasks() -> Result<Vec<Task>, String> {
    load_tasks_from_file()
}

#[tauri::command]
fn get_completed_tasks() -> Result<Vec<Task>, String> {
    load_completed_tasks_from_file()
}

#[tauri::command]
fn save_tasks(tasks: Vec<Task>) -> Result<(), String> {
    save_tasks_to_file(&tasks)
}

#[tauri::command]
fn save_completed_tasks(tasks: Vec<Task>) -> Result<(), String> {
    save_completed_tasks_to_file(&tasks)
}

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            // Initialize app state
            app.manage(AppState::new());

            // Load initial tasks into state
            let tasks = load_tasks_from_file().unwrap_or_default();
            let completed_tasks = load_completed_tasks_from_file().unwrap_or_default();

            let state: State<AppState> = app.state();
            // Note: We can't modify state directly in setup without interior mutability
            // For now, we'll rely on file operations

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            greet,
            get_tasks,
            get_completed_tasks,
            save_tasks,
            save_completed_tasks,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
