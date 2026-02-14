use crate::render_pipeline::*;
use crate::renderer::{RaylibRenderer, TextAlign};
use crate::text as text_utils;
use crate::types::DrawingElement;
use raylib::prelude::*;

pub fn render(renderer: &mut RaylibRenderer, el: &DrawingElement, font: &WeakFont) {
    let raw_text = el.text.as_deref().unwrap_or("");
    if raw_text.is_empty() {
        return;
    }

    let x = el.x as f32;
    let y = el.y as f32;
    let w = el.width as f32;
    let h = el.height as f32;
    let font_size = get_font_size(el);
    let text_color = get_text_color(el);
    let line_height = font_size * 1.2;

    let padding = 4.0;
    let available_width = w - padding * 2.0;

    let lines = text_utils::wrap_text(font, raw_text, font_size, available_width);
    let total_text_height = lines.len() as f32 * line_height;

    // Vertical alignment
    let v_align = el.vertical_align.as_deref().unwrap_or("top");
    let start_y = match v_align {
        "middle" => y + (h - total_text_height) * 0.5,
        "bottom" => y + h - total_text_height - padding,
        _ => y + padding, // top
    };

    // Horizontal alignment
    let h_align = el.text_align.as_deref().unwrap_or("left");
    let align = match h_align {
        "center" => TextAlign::Center,
        "right" => TextAlign::Right,
        _ => TextAlign::Left,
    };

    renderer.set_fill_color(text_color);
    renderer.set_font_size(font_size);
    renderer.set_text_align(align);

    for (i, line) in lines.iter().enumerate() {
        let line_y = start_y + i as f32 * line_height;
        let line_x = match h_align {
            "center" => x + w * 0.5,
            "right" => x + w - padding,
            _ => x + padding,
        };
        renderer.fill_text(line, line_x, line_y);
    }
}
