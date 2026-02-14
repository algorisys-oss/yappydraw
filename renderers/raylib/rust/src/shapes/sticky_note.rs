use crate::color::parse_css_color;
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

    // Sticky notes have a solid colored background
    let bg = el.background_color.as_deref().unwrap_or("#fff9c4");
    let bg_color = parse_css_color(bg);

    // Fill
    renderer.set_fill_color(bg_color);
    renderer.fill_rect(x, y, w, h);

    // Subtle bottom shadow
    let shadow_color = Color::new(0, 0, 0, 30);
    renderer.set_fill_color(shadow_color);
    renderer.fill_rect(x + 2.0, y + h, w, 3.0);

    // Stroke
    apply_stroke_style(renderer, el);
    renderer.stroke_rect(x, y, w, h);

    // Text
    let text = el.container_text.as_deref().or(el.text.as_deref());
    if let Some(text) = text {
        if !text.is_empty() {
            let font_size = get_font_size(el);
            let text_color = get_text_color(el);
            let line_height = font_size * 1.2;
            let padding = 12.0;
            let available_width = w - padding * 2.0;

            let lines = text_utils::wrap_text(font, text, font_size, available_width);
            let total_height = lines.len() as f32 * line_height;
            let start_y = y + (h - total_height) * 0.5;

            renderer.set_fill_color(text_color);
            renderer.set_font_size(font_size);
            renderer.set_text_align(crate::renderer::TextAlign::Center);

            for (i, line) in lines.iter().enumerate() {
                let ly = start_y + i as f32 * line_height;
                renderer.fill_text(line, x + w * 0.5, ly);
            }
        }
    }
}
