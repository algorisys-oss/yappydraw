use crate::render_pipeline::*;
use crate::renderer::RaylibRenderer;
use crate::text as text_utils;
use crate::types::DrawingElement;
use raylib::prelude::*;

pub fn render(renderer: &mut RaylibRenderer, el: &DrawingElement, font: &WeakFont) {
    let x = el.x as f32;
    let y = el.y as f32;
    let w = el.width as f32;
    let h = el.height as f32;

    let fill_color = get_fill_color(el);
    let radius = calculate_radius(el);

    // Fill
    renderer.set_fill_color(fill_color);
    renderer.fill_rounded_rect(x, y, w, h, radius);

    // Stroke
    apply_stroke_style(renderer, el);
    renderer.stroke_rounded_rect(x, y, w, h, radius);

    // Container text
    render_container_text(renderer, el, font);
}

/// Render a fallback rectangle for unknown shape types.
pub fn render_fallback(renderer: &mut RaylibRenderer, el: &DrawingElement) {
    let x = el.x as f32;
    let y = el.y as f32;
    let w = el.width as f32;
    let h = el.height as f32;

    let fill_color = get_fill_color(el);
    renderer.set_fill_color(fill_color);
    renderer.fill_rect(x, y, w, h);

    apply_stroke_style(renderer, el);
    renderer.stroke_rect(x, y, w, h);
}

fn calculate_radius(el: &DrawingElement) -> f32 {
    let border_radius = el.border_radius.unwrap_or(0.0) as f32;
    if border_radius <= 0.0 {
        return 0.0;
    }
    let min_dim = (el.width as f32).min(el.height as f32);
    // borderRadius is a percentage (0-50) of min dimension
    (border_radius / 100.0) * min_dim
}

/// Render text centered in the container (for shapes with containerText).
pub fn render_container_text(renderer: &mut RaylibRenderer, el: &DrawingElement, font: &WeakFont) {
    let text = el.container_text.as_deref().or(el.text.as_deref());
    let text = match text {
        Some(t) if !t.is_empty() => t,
        _ => return,
    };

    let x = el.x as f32;
    let y = el.y as f32;
    let w = el.width as f32;
    let h = el.height as f32;
    let font_size = get_font_size(el);
    let text_color = get_text_color(el);
    let line_height = font_size * 1.2;

    let padding = 8.0;
    let available_width = w - padding * 2.0;

    let lines = text_utils::wrap_text(font, text, font_size, available_width);
    let total_text_height = lines.len() as f32 * line_height;

    // Vertical alignment
    let v_align = el.vertical_align.as_deref().unwrap_or("middle");
    let start_y = match v_align {
        "top" => y + padding,
        "bottom" => y + h - total_text_height - padding,
        _ => y + (h - total_text_height) * 0.5, // middle
    };

    // Horizontal alignment
    let h_align = el.text_align.as_deref().unwrap_or("center");

    renderer.set_fill_color(text_color);
    renderer.set_font_size(font_size);

    let align = match h_align {
        "left" => crate::renderer::TextAlign::Left,
        "right" => crate::renderer::TextAlign::Right,
        _ => crate::renderer::TextAlign::Center,
    };
    renderer.set_text_align(align);

    for (i, line) in lines.iter().enumerate() {
        let line_y = start_y + i as f32 * line_height;
        let line_x = match h_align {
            "left" => x + padding,
            "right" => x + w - padding,
            _ => x + w * 0.5, // center
        };
        renderer.fill_text(line, line_x, line_y);
    }
}
